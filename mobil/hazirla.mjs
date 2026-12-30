/* Siteyi uygulama paketine (www) kopyalar ve telefon köprüsünü ekler. */
import { cpSync, rmSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { buildSync } from "esbuild";
rmSync("www", { recursive: true, force: true }); mkdirSync("www");
for (const d of ["q", "e", "p", "m", "o", "n", "gizlilik.html", "icon-180.png", "icon-192.png", "icon-512.png", "manifest.webmanifest"]) cpSync("../" + d, "www/" + d, { recursive: true });
buildSync({ entryPoints: ["yerel.js"], bundle: true, minify: true, target: ["es2020"], outfile: "www/yerel.js" });
const h = readFileSync("../index.html", "utf8"), yer = "<head>";
if (h.split(yer).length !== 2) throw new Error("index.html içinde <head> bulunamadı");
writeFileSync("www/index.html", h.replace(yer, yer + '<script src="yerel.js"></script>'));
console.log("www hazır");
