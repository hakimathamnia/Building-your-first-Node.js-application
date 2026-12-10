// Task 2 - Uses the local module to print a few reports

const { generateReport } = require("./reportGenerator");

const students = [
  { name: "Hakim Athamnia", scores: [14, 16.5, 12, 18] },
  { name: "Sara Benali", scores: [9, 11, 8.5, 10] },
  { name: "Yacine Haddad", scores: [12, 7, 15] },
];

for (const { name, scores } of students) {
  console.log(generateReport(name, scores));
  console.log();
}

// Invalid data is rejected with a clear message instead of a wrong report
try {
  generateReport("Invalid Student", [12, "15", 25]);
} catch (error) {
  console.error(`Report not generated: ${error.message}`);
}
