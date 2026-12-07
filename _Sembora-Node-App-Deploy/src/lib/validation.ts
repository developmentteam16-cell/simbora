import { z } from "zod";
export const enquirySchema = z
  .object({
    kind: z.enum(["Buy", "Sell", "General", "Site Visit"]),
    name: z.string().trim().min(2, "Enter your full name").max(120),
    phone: z
      .string()
      .regex(
        /^(?:\+91[ -]?)?[6-9]\d{9}$/,
        "Enter a valid 10-digit Indian mobile number",
      ),
    email: z.union([z.string().max(254).email(), z.literal("")]).optional(),
    type: z.string().max(80).default(""),
    location: z.string().trim().min(2, "Enter a location").max(250),
    city: z.string().max(100).optional(),
    district: z.string().max(100).optional(),
    state: z.string().max(100).optional(),
    village: z.string().max(100).optional(),
    address: z.string().max(600).optional(),
    pin: z.string().max(6).optional(),
    title: z.string().max(150).optional(),
    area: z.string().max(20).optional(),
    unit: z.enum(["sq ft", "sq yd", "cents", "acres"]).optional(),
    price: z.string().max(20).optional(),
    budget: z.string().max(100).optional(),
    requirements: z.string().max(4000).optional(),
    amenities: z.string().max(1000).optional(),
    maps: z.union([z.string().url(), z.literal("")]).optional(),
    reference: z.string().max(80).optional(),
    date: z.union([z.iso.date(), z.literal("")]).optional(),
    preference: z.enum(["Phone", "WhatsApp", "Email"]).default("Phone"),
    consent: z.literal("on", {
      error: "Please consent to being contacted about your enquiry",
    }),
    website: z.string().max(0, "Submission not accepted").default(""),
  })
  .superRefine((v, ctx) => {
    const need = (key: keyof typeof v, msg: string) => {
      if (!v[key]) ctx.addIssue({ code: "custom", path: [key], message: msg });
    };
    if (v.kind === "Sell") {
      for (const key of [
        "address",
        "title",
        "city",
        "district",
        "state",
        "type",
        "unit",
      ] as const)
        need(key, "This field is required");
      if (!/^[1-9]\d{5}$/.test(v.pin || ""))
        ctx.addIssue({
          code: "custom",
          path: ["pin"],
          message: "Enter a valid 6-digit PIN",
        });
      for (const key of ["price", "area"] as const)
        if (!Number.isFinite(Number(v[key])) || Number(v[key]) <= 0)
          ctx.addIssue({
            code: "custom",
            path: [key],
            message: "Enter a positive number",
          });
    }
    if (v.kind === "Site Visit") {
      need("reference", "Enter the property reference");
      need("date", "Choose a preferred date");
      if (
        v.date &&
        v.date <
          new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" })
      )
        ctx.addIssue({
          code: "custom",
          path: ["date"],
          message: "Please choose today or a future date",
        });
    }
    if (v.preference === "Email" && !v.email)
      ctx.addIssue({
        code: "custom",
        path: ["email"],
        message: "Enter an email for this contact preference",
      });
  });
