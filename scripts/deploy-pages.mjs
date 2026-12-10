// Build và đăng bản mới nhất lên nhánh gh-pages (GitHub Pages).
// Cách dùng: npm run deploy
import { execSync } from "node:child_process";
import { cpSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const run = (cmd, cwd) => execSync(cmd, { stdio: "inherit", cwd });
const read = (cmd) => execSync(cmd).toString().trim();

const remote = read("git remote get-url origin");
const name = read("git config user.name");
const email = read("git config user.email");

run("npm run typecheck");
run("npm run build");

const dir = mkdtempSync(join(tmpdir(), "careerid-pages-"));
try {
  cpSync("dist", dir, { recursive: true });
  writeFileSync(join(dir, ".nojekyll"), "");
  run("git init -q -b gh-pages", dir);
  run(`git config user.name "${name}"`, dir);
  run(`git config user.email "${email}"`, dir);
  run("git add -A", dir);
  run(`git commit -q -m "Triển khai bản build ${new Date().toISOString()}"`, dir);
  run(`git push -f "${remote}" gh-pages`, dir);
  console.log("\n✔ Đã đăng lên nhánh gh-pages. GitHub Pages sẽ cập nhật sau khoảng 1 phút.");
} finally {
  rmSync(dir, { recursive: true, force: true });
}
