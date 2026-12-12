// The site is plain static files in public/. The build just copies them to dist/ for Vercel.
import { cpSync, rmSync } from "node:fs";
rmSync("dist", { recursive: true, force: true });
cpSync("public", "dist", { recursive: true });
console.log("Copied public/ to dist/");
