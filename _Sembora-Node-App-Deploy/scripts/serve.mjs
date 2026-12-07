import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { spawn } from "node:child_process";
const root = path.resolve("out");
const apiPort = Number(process.env.INTERNAL_API_PORT || 8001);
const appOrigin = process.env.APP_ORIGIN || `http://localhost:${process.env.PORT || 3000}`;
const api = spawn(process.execPath, [path.resolve("node-api.mjs")], {
  stdio: "inherit",
  env: {
    ...process.env,
    API_PORT: String(apiPort),
    APP_ORIGIN: appOrigin,
    PUBLIC_API_ORIGIN: process.env.PUBLIC_API_ORIGIN || appOrigin,
  },
});
api.on("error", (error) => process.stderr.write(`API failed to start: ${error.message}\n`));
function proxyApi(req, res, targetPath) {
  const upstream = http.request({
    hostname: "127.0.0.1",
    port: apiPort,
    path: targetPath,
    method: req.method,
    headers: { ...req.headers, host: `127.0.0.1:${apiPort}` },
  }, (response) => {
    res.writeHead(response.statusCode || 502, response.headers);
    response.pipe(res);
  });
  upstream.on("error", () => {
    if (!res.headersSent) res.writeHead(502, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "The property service is starting or unavailable." }));
  });
  req.pipe(upstream);
}
const types = {
  ".html": "text/html",
  ".css": "text/css",
  ".js": "application/javascript",
  ".json": "application/json",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".webp": "image/webp",
  ".png": "image/png",
  ".xml": "application/xml",
  ".txt": "text/plain",
};
http
  .createServer(async (req, res) => {
    try {
      const pathname = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
      if (pathname === "/api" || pathname.startsWith("/api/")) {
        proxyApi(req, res, req.url || "/api");
        return;
      }
      if (pathname.startsWith("/uploads/")) {
        proxyApi(req, res, `/api${req.url || pathname}`);
        return;
      }
      let target = path.resolve(root, "." + pathname);
      if (target !== root && !target.startsWith(root + path.sep)) {
        res.writeHead(403);
        res.end();
        return;
      }
      if ((await stat(target)).isDirectory())
        target = path.join(target, "index.html");
      const data = await readFile(target);
      res.writeHead(200, {
        "Content-Type":
          types[path.extname(target)] || "application/octet-stream",
      });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  })
  .listen(Number(process.env.PORT || 3000), process.env.HOST || "0.0.0.0", () =>
    process.stdout.write(
      `Local: http://127.0.0.1:${process.env.PORT || 3000}\n`,
    ),
  );
for (const signal of ["SIGINT", "SIGTERM"]) {
  process.on(signal, () => {
    api.kill(signal);
    process.exit(0);
  });
}
