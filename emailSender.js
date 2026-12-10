// Task 3 - Third-party module: send an email with nodemailer
//
// Credentials are read from a .env file that is never committed (see .env.example).
// Without credentials, a free Ethereal test inbox is used so the script still
// works and gives a link to see the email.

const path = require("path");
const nodemailer = require("nodemailer");

// Built-in .env loader (Node 20.12+), no extra package needed
function loadEnv() {
  try {
    process.loadEnvFile(path.join(__dirname, ".env"));
  } catch (error) {
    if (error.code !== "ENOENT") throw error; // a missing .env is fine
  }
}

function getSmtpConfig(env = process.env) {
  const port = Number(env.SMTP_PORT || 465);

  return {
    host: env.SMTP_HOST || "smtp.gmail.com",
    port,
    // Port 465 uses TLS from the start, 587 upgrades with STARTTLS
    secure: env.SMTP_SECURE ? env.SMTP_SECURE === "true" : port === 465,
    auth: { user: env.SMTP_USER, pass: env.SMTP_PASS },
  };
}

async function createTransporter(env = process.env) {
  if (env.SMTP_USER && env.SMTP_PASS) {
    return { transporter: nodemailer.createTransport(getSmtpConfig(env)), isTest: false };
  }

  console.log("No SMTP credentials found in .env: using an Ethereal test account.");
  const account = await nodemailer.createTestAccount();
  const transporter = nodemailer.createTransport({
    host: account.smtp.host,
    port: account.smtp.port,
    secure: account.smtp.secure,
    auth: { user: account.user, pass: account.pass },
  });
  return { transporter, isTest: true };
}

function buildMailOptions(env = process.env) {
  const from = env.MAIL_FROM || env.SMTP_USER || "Node.js Checkpoint <no-reply@example.com>";

  return {
    from,
    to: env.MAIL_TO || env.SMTP_USER || "student@example.com",
    subject: "Hello from Node.js and nodemailer",
    text: [
      "Hello,",
      "",
      "This email was sent from a Node.js script using the nodemailer package.",
      `Sent on ${new Date().toUTCString()}.`,
      "",
      "Hakim Athamnia",
    ].join("\n"),
  };
}

// Translates the most common SMTP errors into an actionable message
function explainError(error) {
  // Some network errors only carry their code inside the message
  const code = error.code || (error.message.match(/\b(ENOTFOUND|EAI_AGAIN|ECONNREFUSED)\b/) || [])[1];

  switch (code) {
    case "EAUTH":
      return "Authentication failed. With Gmail, use an App Password (not your normal password) and check SMTP_USER.";
    case "ESOCKET":
    case "ECONNECTION":
    case "ETIMEDOUT":
    case "ENOTFOUND":
    case "EAI_AGAIN":
    case "ECONNREFUSED":
      return "Could not connect to the SMTP server. Check SMTP_HOST, SMTP_PORT and your internet connection.";
    case "EFETCH":
      return "Could not reach Ethereal to create a test account. Check your internet connection, or add your Gmail credentials to .env.";
    case "EENVELOPE":
      return "The recipient address was refused. Check MAIL_TO.";
    default:
      return error.message;
  }
}

async function sendEmail(env = process.env) {
  const { transporter, isTest } = await createTransporter(env);

  // Checks the connection and the login before sending
  await transporter.verify();

  const info = await transporter.sendMail(buildMailOptions(env));
  transporter.close();

  return { info, previewUrl: isTest ? nodemailer.getTestMessageUrl(info) : null };
}

async function main() {
  loadEnv();

  try {
    const { info, previewUrl } = await sendEmail();
    console.log("Email sent successfully.");
    console.log(`  Message ID : ${info.messageId}`);
    console.log(`  Accepted   : ${info.accepted.join(", ")}`);
    if (previewUrl) console.log(`  Preview    : ${previewUrl}`);
  } catch (error) {
    console.error(`Email not sent: ${explainError(error)}`);
    process.exitCode = 1;
  }
}

// Runs only with "node emailSender.js", not when the file is required by the tests
if (require.main === module) {
  main();
}

module.exports = { sendEmail, getSmtpConfig, buildMailOptions, explainError };
