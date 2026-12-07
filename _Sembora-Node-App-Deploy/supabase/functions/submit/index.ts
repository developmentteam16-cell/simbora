import { createClient } from "npm:@supabase/supabase-js@2";
import { enquirySchema } from "../../../src/lib/validation.ts";
const origin = Deno.env.get("ALLOWED_ORIGIN") || "";
const headers = {
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers":
    "authorization,x-client-info,apikey,content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  Vary: "Origin",
  "Cache-Control": "no-store",
};
const response = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { ...headers, "Content-Type": "application/json" },
  });
Deno.serve(async (req: Request) => {
  if (!origin) return response({ error: "Service is not configured" }, 503);
  if (req.headers.get("origin") !== origin)
    return response({ error: "Origin is not allowed" }, 403);
  if (req.method === "OPTIONS") return new Response(null, { headers });
  if (req.method !== "POST")
    return response({ error: "Method not allowed" }, 405);
  const db = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
    { auth: { persistSession: false } },
  );
  const uploaded: string[] = [];
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
    const digest = await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode(
        `${ip}:${Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")}`,
      ),
    );
    const key = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
    const rate = await db.rpc("allow_submission", { rate_key: key });
    if (rate.error) throw rate.error;
    if (!rate.data)
      return response(
        { error: "Too many submissions. Try again in 10 minutes." },
        429,
      );
    // Bound actual streamed bytes, not only the caller-supplied Content-Length.
    if (!req.body) return response({ error: "Missing form" }, 400);
    const reader = req.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > 42 * 1024 * 1024) {
        await reader.cancel();
        return response({ error: "Form is too large" }, 413);
      }
      chunks.push(value);
    }
    const body = new Uint8Array(size);
    let offset = 0;
    for (const chunk of chunks) {
      body.set(chunk, offset);
      offset += chunk.length;
    }
    const fd = await new Response(body, {
      headers: { "Content-Type": req.headers.get("content-type") || "" },
    }).formData();
    const parsed = enquirySchema.safeParse(Object.fromEntries(fd.entries()));
    if (!parsed.success)
      return response(
        {
          error: "Please check your form fields",
          fields: parsed.error.flatten().fieldErrors,
        },
        400,
      );
    const photos = fd.getAll("photos");
    if (
      photos.length > 8 ||
      photos.some(
        (p) =>
          !(p instanceof File) ||
          p.size > 5242880 ||
          p.size === 0 ||
          !["image/jpeg", "image/png", "image/webp"].includes(p.type),
      )
    )
      return response({ error: "Invalid photos" }, 400);
    if (parsed.data.kind !== "Sell" && photos.length)
      return response({ error: "Unexpected files" }, 400);
    const reference = `VP-${crypto.randomUUID().replaceAll("-", "").slice(0, 12).toUpperCase()}`;
    for (const file of photos as File[]) {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const jpeg = bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255;
      const png = [137, 80, 78, 71, 13, 10, 26, 10].every(
        (n, i) => bytes[i] === n,
      );
      const webp =
        new TextDecoder().decode(bytes.slice(0, 4)) === "RIFF" &&
        new TextDecoder().decode(bytes.slice(8, 12)) === "WEBP";
      if (!(
        (file.type === "image/jpeg" && jpeg) ||
        (file.type === "image/png" && png) ||
        (file.type === "image/webp" && webp)
      ))
        throw new Error("Invalid file signature");
      const path = `${reference}/${crypto.randomUUID()}.${jpeg ? "jpg" : png ? "png" : "webp"}`;
      const { error } = await db.storage
        .from("seller-private")
        .upload(path, bytes, { contentType: file.type, upsert: false });
      if (error) throw error;
      uploaded.push(path);
    }
    const { website: _website, ...payload } = parsed.data;
    const table = {
      Buy: "buyer_enquiries",
      Sell: "seller_submissions",
      General: "contact_enquiries",
      "Site Visit": "site_visit_requests",
    }[payload.kind];
    const { error } =
      payload.kind === "Sell"
        ? await db
            .from("seller_submissions")
            .insert({
              reference,
              payload,
              photos: uploaded,
              review_status: "Pending Review",
            })
        : await db.from(table).insert({ reference, payload });
    if (error) throw error;
    return response(
      {
        reference,
        message:
          payload.kind === "Sell"
            ? "Submitted for private review"
            : "Enquiry received",
      },
      201,
    );
  } catch {
    if (uploaded.length)
      await db.storage.from("seller-private").remove(uploaded);
    return response(
      {
        error:
          "Unable to save this submission. Please check the form and try again.",
      },
      500,
    );
  }
});
