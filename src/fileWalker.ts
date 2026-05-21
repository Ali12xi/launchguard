import fg from "fast-glob";
import { readFileSync } from "fs";
import { resolve } from "path";
import { ScannedFile } from "./types.js";

const SCANNABLE_EXTENSIONS = [
  "js", "jsx", "ts", "tsx", "mjs", "cjs",
  "vue", "svelte",
  "py", "go", "rb", "java", "php", "cs",
  "env", "json",
];

const IGNORED_DIRS = [
  "node_modules", "dist", "build", ".git", ".next",
  "out", "coverage", ".turbo", ".cache", "vendor",
];

export async function walkFiles(projectPath: string): Promise<ScannedFile[]> {
  const absPath = resolve(projectPath);
  const pattern = `**/*.{${SCANNABLE_EXTENSIONS.join(",")}}`;

  const filePaths = await fg(pattern, {
    cwd: absPath,
    absolute: true,
    ignore: IGNORED_DIRS.map((d) => `**/${d}/**`),
    followSymbolicLinks: false,
  });

  const results: ScannedFile[] = [];

  for (const filePath of filePaths) {
    try {
      const content = readFileSync(filePath, "utf-8");
      const lines = content.split("\n");
      results.push({ path: filePath, content, lines });
    } catch {
      // Skip unreadable files
    }
  }

  return results;
}
