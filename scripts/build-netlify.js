import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const output = path.join(root, "dist-netlify");
const sourcePublic = path.join(root, "src", "public");
const sourceIcons = path.join(root, "node_modules", "bootstrap-icons", "font");

const backendUrl = process.env.BACKEND_URL?.replace(/\/+$/, "");

if (!backendUrl || !/^https?:\/\//.test(backendUrl)) {
  throw new Error("BACKEND_URL must be set to an http:// or https:// backend origin");
}

const redirects = [
  `/api/*  ${backendUrl}/api/:splat  200`,
  `/auth/*  ${backendUrl}/auth/:splat  200`,
  `/upload/*  ${backendUrl}/upload/:splat  200`,
  `/socket.io/*  ${backendUrl}/socket.io/:splat  200`,
  `/*  ${backendUrl}/:splat  200`,
];

await rm(output, { recursive: true, force: true });
await mkdir(output, { recursive: true });

await cp(sourcePublic, path.join(output, "public"), { recursive: true });
await cp(sourceIcons, path.join(output, "bootstrap-icons", "font"), { recursive: true });
await writeFile(path.join(output, "_redirects"), `${redirects.join("\n")}\n`);

console.log("Netlify static bundle created at dist-netlify");
