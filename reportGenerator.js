// Task 2 - Local module: build a student report from a list of scores

const PASS_MARK = 10;
const MAX_SCORE = 20;

function validate(name, scores) {
  if (typeof name !== "string" || name.trim() === "") {
    throw new TypeError("name must be a non-empty string");
  }
  if (!Array.isArray(scores) || scores.length === 0) {
    throw new TypeError("scores must be a non-empty array of numbers");
  }

  const invalid = scores.filter(
    (score) => typeof score !== "number" || !Number.isFinite(score) || score < 0 || score > MAX_SCORE
  );
  if (invalid.length > 0) {
    throw new RangeError(`every score must be a number between 0 and ${MAX_SCORE} (got: ${invalid.join(", ")})`);
  }
}

/**
 * Computes the numbers of the report. Kept separate from the formatting
 * so the logic can be reused (JSON API, tests...) without parsing text.
 */
function computeResult(name, scores) {
  validate(name, scores);

  const total = scores.reduce((sum, score) => sum + score, 0);
  const average = Math.round((total / scores.length) * 100) / 100;

  return {
    name: name.trim(),
    scores: [...scores],
    average,
    best: Math.max(...scores),
    lowest: Math.min(...scores),
    passed: average >= PASS_MARK,
  };
}

/**
 * Returns a formatted report with the average and a pass/fail status
 * (pass if the average is 10 or more).
 */
function generateReport(name, scores) {
  const result = computeResult(name, scores);
  const status = result.passed ? "PASS" : "FAIL";
  const line = "-".repeat(34);

  return [
    line,
    `Student report: ${result.name}`,
    line,
    `Scores  : ${result.scores.join(", ")}`,
    `Average : ${result.average.toFixed(2)} / ${MAX_SCORE}`,
    `Best    : ${result.best}   Lowest: ${result.lowest}`,
    `Status  : ${status} (pass mark: ${PASS_MARK})`,
    line,
  ].join("\n");
}

module.exports = { generateReport, computeResult, PASS_MARK };
