// Sends real emails to a local SMTP server started for the tests,
// so nothing goes over the internet and no password is needed.

const { test, describe, before, after } = require("node:test");
const assert = require("node:assert/strict");
const { SMTPServer } = require("smtp-server");
const { sendEmail, getSmtpConfig, buildMailOptions, explainError } = require("../emailSender");

const USER = "tester@example.com";
const PASS = "secret-app-password";

let server;
let port;
const received = [];

before(async () => {
  server = new SMTPServer({
    secure: false,
    hideSTARTTLS: true, // no TLS on the local test server
    allowInsecureAuth: true,
    logger: false,
    onAuth(auth, session, callback) {
      if (auth.username === USER && auth.password === PASS) {
        return callback(null, { user: auth.username });
      }
      return callback(new Error("Invalid username or password"));
    },
    onData(stream, session, callback) {
      let raw = "";
      stream.on("data", (chunk) => (raw += chunk));
      stream.on("end", () => {
        received.push({ envelope: session.envelope, raw });
        callback();
      });
    },
  });

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  port = server.server.address().port;
});

after(() => new Promise((resolve) => server.close(resolve)));

function testEnv(overrides = {}) {
  return {
    SMTP_HOST: "127.0.0.1",
    SMTP_PORT: String(port),
    SMTP_SECURE: "false",
    SMTP_USER: USER,
    SMTP_PASS: PASS,
    MAIL_TO: "hakim@example.com",
    ...overrides,
  };
}

describe("sendEmail", () => {
  test("sends the email through the SMTP server", async () => {
    const { info, previewUrl } = await sendEmail(testEnv());

    assert.deepEqual(info.accepted, ["hakim@example.com"]);
    assert.equal(previewUrl, null);

    const mail = received.at(-1);
    assert.equal(mail.envelope.mailFrom.address, USER);
    assert.equal(mail.envelope.rcptTo[0].address, "hakim@example.com");
    assert.match(mail.raw, /Subject: Hello from Node.js and nodemailer/);
    assert.match(mail.raw, /sent from a Node.js script using the nodemailer package/);
  });

  test("fails with EAUTH and a helpful message when the password is wrong", async () => {
    await assert.rejects(sendEmail(testEnv({ SMTP_PASS: "wrong" })), (error) => {
      assert.equal(error.code, "EAUTH");
      assert.match(explainError(error), /App Password/);
      return true;
    });
  });

  test("fails with a connection error when the server is unreachable", async () => {
    await assert.rejects(sendEmail(testEnv({ SMTP_PORT: "1" })), (error) => {
      assert.match(explainError(error), /Could not connect/);
      return true;
    });
  });
});

describe("configuration", () => {
  test("defaults to Gmail over SSL on port 465", () => {
    const config = getSmtpConfig({ SMTP_USER: "a@gmail.com", SMTP_PASS: "x" });
    assert.equal(config.host, "smtp.gmail.com");
    assert.equal(config.port, 465);
    assert.equal(config.secure, true);
  });

  test("uses STARTTLS on port 587", () => {
    assert.equal(getSmtpConfig({ SMTP_PORT: "587" }).secure, false);
  });

  test("sends to yourself when MAIL_TO is not set", () => {
    const options = buildMailOptions({ SMTP_USER: "me@gmail.com" });
    assert.equal(options.to, "me@gmail.com");
    assert.equal(options.from, "me@gmail.com");
    assert.ok(options.subject && options.text);
  });
});
