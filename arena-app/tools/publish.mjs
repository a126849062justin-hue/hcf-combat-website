import { cp, mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
const root = resolve(process.cwd(), "..");
await mkdir(resolve(root, "arena-runtime"), { recursive: true });
await cp("out/_next", resolve(root, "arena-runtime/_next"), {
  recursive: true,
});
// Keep the sitewide seasonal script when replacing the exported page.
const home = await readFile(resolve(root, "index.html"), "utf8");
const seasonal = home.match(/<script id="hcf-christmas-loader"[^>]*><\/script>/)?.[0];
let page = await readFile("out/fighters.html", "utf8");
if (seasonal && !page.includes('id="hcf-christmas-loader"')) {
  page = page.replace("</head>", seasonal + "\n</head>");
}
await writeFile(resolve(root, "fighters.html"), page);
for (const file of await readdir("out"))
  if (file.startsWith("fighters") && file !== "fighters.html")
    await cp(resolve("out", file), resolve(root, file), { recursive: true });
console.log(
  "Published statically rendered fighters page and isolated Next runtime",
);
