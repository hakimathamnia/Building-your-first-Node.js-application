// Task 1 - Built-in module: read a file with fs and print it

const fs = require("fs");
const path = require("path");

// __dirname makes the path independent of the folder the command is run from
const FILE_PATH = path.join(__dirname, "message.txt");

try {
  // "utf8" returns a string instead of a Buffer
  const content = fs.readFileSync(FILE_PATH, "utf8");
  console.log(content.trim());
} catch (error) {
  if (error.code === "ENOENT") {
    console.error(`File not found: ${FILE_PATH}`);
  } else {
    console.error(`Could not read the file: ${error.message}`);
  }
  process.exitCode = 1;
}
