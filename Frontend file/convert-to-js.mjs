import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = __dirname;

function walk(dir, files = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === "node_modules" || entry.name === ".git") continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith(".mjs")) files.push(full);
  }
  return files;
}

function stripTypeScript(code) {
  let result = code;

  // Remove type-only imports
  result = result.replace(/import\s+\{\s*type\s+[^}]+\}\s+from\s+[^;]+;\n?/g, "");
  result = result.replace(/,\s*type\s+\w+/g, "");
  result = result.replace(/import\s+type\s+\{[^}]+\}\s+from\s+[^;]+;\n?/g, "");

  // Remove export type / type aliases / interfaces (multiline)
  result = result.replace(/^export\s+type\s+[\s\S]*?;\n?/gm, "");
  result = result.replace(/^type\s+\w+[\s\S]*?;\n?/gm, "");

  // Remove non-null assertions
  result = result.replace(/\)!/g, ")");
  result = result.replace(/getElementById\("root"\)!/g, 'getElementById("root")');

  // Remove `as Type` casts (common patterns)
  result = result.replace(/\s+as\s+React\.CSSProperties/g, "");
  result = result.replace(/\s+as\s+const/g, "");
  result = result.replace(/\s+as\s+ToasterProps\[[^\]]+\]/g, "");

  // Remove generic type params on hooks
  result = result.replace(/useState<[^>]+>/g, "useState");
  result = result.replace(/useRef<[^>]+>/g, "useRef");
  result = result.replace(/useMemo<[^>]+>/g, "useMemo");
  result = result.replace(/useCallback<[^>]+>/g, "useCallback");
  result = result.replace(/createContext<[^>]+>/g, "createContext");

  // Remove function param type annotations `: Type` after destructuring closing
  result = result.replace(
    /(\}\))\s*:\s*[\s\S]*?(?=\)\s*\{)/g,
    "$1",
  );

  // Remove inline param types like `(text: string)`
  result = result.replace(/\((\w+):\s*[^)]+\)/g, "($1)");
  result = result.replace(/\((\w+),\s*(\w+):\s*[^)]+\)/g, "($1, $2)");

  // Remove variable type annotations
  result = result.replace(/:\s*Record<[^>]+>/g, "");
  result = result.replace(/:\s*React\.ComponentProps<[^>]+>/g, "");
  result = result.replace(/:\s*VariantProps<[^>]+>/g, "");
  result = result.replace(/:\s*boolean\s*\|\s*undefined/g, "");
  result = result.replace(/:\s*string\b/g, "");
  result = result.replace(/:\s*number\b/g, "");
  result = result.replace(/:\s*any\b(\[\])?/g, "$1");
  result = result.replace(/:\s*React\.ImgHTMLAttributes<[^>]+>/g, "");

  // Fix imports
  result = result.replace(/from\s+(['"])([^'"]+)\.tsx\1/g, 'from $1$2.jsx$1');
  result = result.replace(/from\s+(['"])([^'"]+)\.ts\1/g, 'from $1$2.js$1');
  result = result.replace(/from\s+"\.\/utils"/g, 'from "./utils.js"');

  return result;
}

const files = walk(root).filter((f) => !f.includes("convert-to-js"));

for (const file of files) {
  const code = fs.readFileSync(file, "utf8");
  const js = stripTypeScript(code);
  const out = file.replace(/\.tsx$/, ".jsx").replace(/\.ts$/, ".js");
  fs.writeFileSync(out, js, "utf8");
  if (out !== file) fs.unlinkSync(file);
  console.log(`${path.relative(root, file)} -> ${path.relative(root, out)}`);
}

const indexHtml = path.join(root, "index.html");
if (fs.existsSync(indexHtml)) {
  let html = fs.readFileSync(indexHtml, "utf8");
  html = html.replace(/main\.tsx/g, "main.jsx");
  fs.writeFileSync(indexHtml, html, "utf8");
}

console.log(`Done: ${files.length} files`);
