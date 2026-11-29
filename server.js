// Minimaler statischer Webserver ohne Abhängigkeiten (für Railway u. a.).
// Start: npm start   – Port aus Umgebungsvariable PORT, sonst 3000.
import http from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL(".", import.meta.url));

// Nur diese Dateien bzw. Ordner werden ausgeliefert.
const ERLAUBT = ["index.html", `src${sep}`];

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
};

export function createServer() {
  return http.createServer(async (req, res) => {
    if (req.method !== "GET" && req.method !== "HEAD") {
      res.writeHead(405, { Allow: "GET, HEAD" }).end();
      return;
    }
    let pfad;
    try {
      pfad = decodeURIComponent(new URL(req.url, "http://x").pathname);
    } catch {
      res.writeHead(400).end();
      return;
    }
    if (pfad === "/" || pfad === "") pfad = "/index.html";
    const rel = normalize(pfad).replace(/^[/\\]+/, "");
    const erlaubt = !rel.includes("..") && ERLAUBT.some((e) => rel === e || (e.endsWith(sep) && rel.startsWith(e)));
    if (!erlaubt) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Nicht gefunden");
      return;
    }
    try {
      const daten = await readFile(join(ROOT, rel));
      res.writeHead(200, {
        "Content-Type": TYPES[extname(rel)] ?? "application/octet-stream",
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "no-cache",
      });
      res.end(req.method === "HEAD" ? undefined : daten);
    } catch {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" }).end("Nicht gefunden");
    }
  });
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const port = Number(process.env.PORT) || 3000;
  createServer().listen(port, "0.0.0.0", () => {
    console.log(`Antraghilfe läuft auf Port ${port}`);
  });
}
