import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const root = resolve(process.cwd(), "..");
await mkdir(resolve(root, "arena-runtime"), { recursive: true });
await cp("out/_next", resolve(root, "arena-runtime/_next"), {
  recursive: true,
});
// Keep sitewide scripts and styles when replacing the exported page.
const home = await readFile(resolve(root, "index.html"), "utf8");
const shared = home.match(/<script id="hcf-(?:christmas|language)-loader"[^>]*><\/script>|<link id="hcf-(?:language-style|header-logo|arrival-style)"[^>]*>/g) || [];
let page = await readFile("out/fighters.html", "utf8");
for (const tag of shared) {
  if (!page.includes(tag)) page = page.replace("</head>", tag + "\n</head>");
}
await writeFile(resolve(root, "fighters.html"), page);
for (const file of await readdir("out"))
  if (file.startsWith("fighters") && file !== "fighters.html")
    await cp(resolve("out", file), resolve(root, file), { recursive: true });
console.log(
  "Published statically rendered fighters page and isolated Next runtime",
);
