const { test, describe } = require("node:test");
const assert = require("node:assert/strict");
const { generateReport, computeResult, PASS_MARK } = require("../reportGenerator");

describe("computeResult", () => {
  test("computes the average rounded to 2 decimals", () => {
    assert.equal(computeResult("A", [10, 11, 12]).average, 11);
    assert.equal(computeResult("A", [10, 10, 11]).average, 10.33);
  });

  test("passes when the average is exactly the pass mark", () => {
    assert.equal(PASS_MARK, 10);
    assert.equal(computeResult("A", [9, 11]).passed, true);
    assert.equal(computeResult("A", [9.99]).passed, false);
  });

  test("returns the best and lowest scores without changing the input", () => {
    const scores = [12, 7, 15];
    const result = computeResult("A", scores);

    assert.equal(result.best, 15);
    assert.equal(result.lowest, 7);
    assert.notEqual(result.scores, scores);
    assert.deepEqual(scores, [12, 7, 15]);
  });
});

describe("generateReport", () => {
  test("contains the name, the average and PASS", () => {
    const report = generateReport("  Hakim  ", [14, 16, 12]);

    assert.match(report, /Student report: Hakim\n/);
    assert.match(report, /Average : 14\.00 \/ 20/);
    assert.match(report, /Status  : PASS/);
  });

  test("shows FAIL when the average is below 10", () => {
    assert.match(generateReport("Sara", [8, 9]), /Status  : FAIL/);
  });

  test("rejects invalid input", () => {
    assert.throws(() => generateReport("", [10]), TypeError);
    assert.throws(() => generateReport("A", []), TypeError);
    assert.throws(() => generateReport("A", "12"), TypeError);
    assert.throws(() => generateReport("A", [12, "15"]), RangeError);
    assert.throws(() => generateReport("A", [21]), /between 0 and 20/);
    assert.throws(() => generateReport("A", [NaN]), RangeError);
  });
});
