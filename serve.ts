// Dev-only static server for app/ (Node 22, standard library only).
// Serves app/ at http://127.0.0.1:8080 by default (--port for another port).
// Refuses any path that escapes app/. Not part of the graded entry.
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const here = fileURLToPath(new URL(".", import.meta.url));
const appDir = resolve(join(here, "app"));

const args = process.argv.slice(2);
const portFlag = args.indexOf("--port");
const port = portFlag >= 0 ? Number(args[portFlag + 1]) : 8080;

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
};

const server = createServer((request, response) => {
  const rawPath = decodeURIComponent(new URL(request.url || "/", "http://127.0.0.1").pathname);
  const relPath = rawPath === "/" ? "index.html" : rawPath.replace(/^\//, "");
  const filePath = resolve(join(appDir, relPath));
  if (!filePath.startsWith(appDir + sep) && filePath !== appDir) {
    response.writeHead(403);
    response.end("Forbidden");
    return;
  }
  if (!existsSync(filePath) || !statSync(filePath).isFile()) {
    response.writeHead(404);
    response.end("Not found");
    return;
  }
  response.writeHead(200, { "Content-Type": TYPES[extname(filePath)] || "application/octet-stream" });
  response.end(readFileSync(filePath));
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Serving app/ at http://127.0.0.1:${port}/`);
});
