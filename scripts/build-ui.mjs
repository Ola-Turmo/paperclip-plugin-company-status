import * as esbuild from "esbuild";
import fs from "node:fs";
import path from "node:path";

const outdir = "dist/ui";

if (!fs.existsSync(outdir)) {
  fs.mkdirSync(outdir, { recursive: true });
}

async function build() {
  const result = await esbuild.build({
    entryPoints: ["src/ui/index.tsx"],
    bundle: true,
    outfile: `${outdir}/index.js`,
    format: "esm",
    platform: "browser",
    target: "es2022",
    jsx: "automatic",
    external: ["react", "react-dom", "@paperclipai/plugin-sdk/ui"],
    sourcemap: true,
    metafile: true,
    splitting: false,
  });

  fs.writeFileSync(
    `${outdir}/meta.json`,
    JSON.stringify(result.metafile, null, 2)
  );

  console.log(`UI bundle written to ${outdir}/index.js`);
}

build().catch((err) => {
  console.error(err);
  process.exit(1);
});
