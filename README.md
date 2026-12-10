# Building your first Node.js application

Hands-on exercises with the three kinds of Node.js modules:

| Task | Module type | Files |
|------|-------------|-------|
| 1. Read a file | Built-in (`fs`) | `message.txt`, `readFile.js` |
| 2. Format a student report | Local (`./reportGenerator`) | `reportGenerator.js`, `main.js` |
| 3. Send an email | Third-party (`nodemailer`) | `emailSender.js` |

GOMYCODE checkpoint: Backend Development, Building your first Node.js Application.

## Requirements

- Node.js **20.12 or later** (for the built-in `.env` loader `process.loadEnvFile`)

```bash
git clone https://github.com/hakimathamnia/Building-your-first-Node.js-application.git
cd Building-your-first-Node.js-application
npm install
```

## Task 1: Built-in module (fs)

```bash
node readFile.js
```

```
Hello from the file system module!
```

- `fs.readFileSync()` reads `message.txt` with the `"utf8"` encoding, so it returns a string and not a `Buffer`
- The path is built with `path.join(__dirname, "message.txt")`: the script works from any folder, not only from the project root
- A missing file (`ENOENT`) or any read error is caught and reported with an exit code of 1

## Task 2: Local module

```bash
node main.js
```

```
----------------------------------
Student report: Hakim Athamnia
----------------------------------
Scores  : 14, 16.5, 12, 18
Average : 15.13 / 20
Best    : 18   Lowest: 12
Status  : PASS (pass mark: 10)
----------------------------------
```

`reportGenerator.js` exports `generateReport(name, scores)`, imported in `main.js` with `require('./reportGenerator')`.

- The student passes when the average is **10 or more**
- The average is rounded to 2 decimals
- The calculation (`computeResult`) is separate from the text formatting (`generateReport`), so the numbers can be reused without parsing the text
- Invalid data is rejected with a clear error instead of producing a wrong report: empty name, empty array, a score that is not a number or not between 0 and 20

## Task 3: Third-party module (nodemailer)

### Option A: send a real email with Gmail

1. Turn on **2-Step Verification** on your Google account.
2. Create an **App Password**: Google Account > Security > 2-Step Verification > App passwords. Google gives a 16-character password.
3. Copy the example config and fill it in:

   ```bash
   cp .env.example .env
   ```

   ```
   SMTP_USER=your.address@gmail.com
   SMTP_PASS=your16charapppassword
   MAIL_TO=your.address@gmail.com
   ```

4. Send the email:

   ```bash
   node emailSender.js
   ```

   ```
   Email sent successfully.
     Message ID : <...@gmail.com>
     Accepted   : your.address@gmail.com
   ```

### Option B: test without a Gmail account

Without `SMTP_USER` and `SMTP_PASS`, the script creates a free [Ethereal](https://ethereal.email/) test inbox. The email is not delivered to anyone, but the script prints a **Preview** link to see it in the browser.

### How it works

- `nodemailer.createTransport()` creates an SMTP transporter (Gmail, port 465, SSL/TLS)
- `transporter.verify()` checks the connection and the login before sending
- `transporter.sendMail()` sends the mail options (`from`, `to`, `subject`, `text`) and the result is logged
- Errors are translated into actionable messages: wrong password (`EAUTH`) with a hint about App Passwords, unreachable server, refused recipient

### Security

The password is **never written in the code**. It is read from `.env`, which is listed in `.gitignore` and is never pushed to GitHub. Only `.env.example`, with fake values, is in the repository.

## Tests

15 tests with the built-in Node.js test runner (`node:test`), no test framework to install:

```bash
npm test
```

- `tests/reportGenerator.test.js`: average, rounding, pass mark limit, input validation
- `tests/scripts.test.js`: runs `readFile.js` and `main.js` like a user would and checks their output
- `tests/emailSender.test.js`: starts a **local SMTP server** (`smtp-server`) and really sends the email to it, checks the sender, recipient, subject and body, then checks the wrong password and unreachable server cases. Nothing goes over the internet and no password is needed.

## Scripts

| Command | Runs |
|---------|------|
| `npm run read` | Task 1 |
| `npm run report` | Task 2 |
| `npm run email` | Task 3 |
| `npm test` | All tests |

## Author

Hakim Athamnia, [github.com/hakimathamnia](https://github.com/hakimathamnia)
