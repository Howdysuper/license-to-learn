// design/missed-sign/build.mjs: makes 1.html, 2.html and 3.html. Run from the project folder: node design/missed-sign/build.mjs
import fs from "node:fs";
import path from "node:path";
import { build } from "vite";

const here = import.meta.dirname;
const root = path.join(here, "../..");
const made = await build({ root, configFile: false, logLevel: "error", resolve: { alias: { "@": root } }, build: { write: false, target: "esnext", lib: { entry: path.join(here, "page.ts"), formats: ["es"] } } });
const js = made[0].output[0].code.replaceAll("</script", "<\\/script");
const css = fs.readFileSync(path.join(root, "app/globals.css"), "utf8");
const colors = css.slice(css.indexOf(":root {"), css.indexOf("/* type */")) + "}";
["shape", "stars", "mirror"].forEach((miss, i) => {
  fs.writeFileSync(path.join(here, `${i + 1}.html`), `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Version ${i + 1}</title><style>${colors}
:root{--font-overpass:"Arial Narrow",Arial,sans-serif}*{box-sizing:border-box}body{margin:0;min-height:100vh;background:var(--asphalt);color:var(--on-dark);font:1.2rem/1.5 system-ui,sans-serif}
main{max-width:72rem;margin:auto;padding:1.5rem}canvas{display:block;width:100%;height:62vh}#caption{min-height:2em;font-weight:700;white-space:pre-wrap;color:var(--bus-yellow)}button{font:800 1.1rem system-ui;padding:.8rem 1.4rem;border:0;border-radius:.5rem;background:var(--bus-yellow);cursor:pointer}</style></head>
<body data-miss="${miss}"><main><h1>Version ${i + 1}</h1><canvas id="road"></canvas><p id="caption"></p><button id="play" disabled>Play it once</button><p id="ask" hidden>Write down what you think just happened. Don't talk about it yet, and don't replay it.</p></main><script type="module">${js}</script></body></html>`);
});
console.log("Made 1.html, 2.html and 3.html,", Math.round(js.length / 1024), "KB of code each");
