// Runs the scripts like a user would ("node readFile.js") and checks the output

const { test } = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const path = require("node:path");

const ROOT = path.join(__dirname, "..");

function run(file, cwd = ROOT) {
  return execFileSync(process.execPath, [path.join(ROOT, file)], {
    cwd,
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

test("readFile.js prints the content of message.txt", () => {
  assert.equal(run("readFile.js").trim(), "Hello from the file system module!");
});

test("readFile.js works when started from another folder", () => {
  assert.equal(run("readFile.js", path.join(ROOT, "tests")).trim(), "Hello from the file system module!");
});

test("main.js prints a report for each student", () => {
  const output = run("main.js");

  assert.equal((output.match(/Student report:/g) || []).length, 3);
  assert.match(output, /Status {2}: PASS/);
  assert.match(output, /Status {2}: FAIL/);
});
