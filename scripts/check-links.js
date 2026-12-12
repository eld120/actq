// Checks that every internal link, image and #fragment in the built site resolves.
// Usage: node scripts/check-links.js [outputDir=public]
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(process.argv[2] || "public");
const htmlFiles = fs.globSync("**/*.html", { cwd: root });
const idsByFile = new Map();
const problems = [];

const fileFor = (urlPath) => {
  const p = path.join(root, decodeURIComponent(urlPath));
  if (urlPath.endsWith("/")) return path.join(p, "index.html");
  return p;
};

const idsIn = (file) => {
  if (!idsByFile.has(file)) {
    const html = fs.readFileSync(file, "utf8");
    idsByFile.set(file, new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1])));
  }
  return idsByFile.get(file);
};

for (const rel of htmlFiles) {
  const file = path.join(root, rel);
  const html = fs.readFileSync(file, "utf8");
  const pageUrl = "/" + rel.replace(/index\.html$/, "");
  for (const [, attr, raw] of html.matchAll(/\s(href|src|srcset)="([^"]+)"/g)) {
    for (const ref of attr === "srcset" ? raw.split(",").map((s) => s.trim().split(/\s+/)[0]) : [raw]) {
      if (/^(https?:|mailto:|tel:|data:)/.test(ref)) continue;
      const [pathPart, hash] = ref.split("#");
      const target = pathPart ? fileFor(new URL(pathPart, "http://x" + pageUrl).pathname) : file;
      if (!fs.existsSync(target)) problems.push(`${rel}: missing ${ref}`);
      else if (hash && target.endsWith(".html") && !idsIn(target).has(hash)) problems.push(`${rel}: missing #${hash} in ${ref}`);
    }
  }
}

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`Checked ${htmlFiles.length} pages: all internal links resolve.`);
