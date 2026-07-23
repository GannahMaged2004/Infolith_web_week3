# A Signup Form That Doesn't Suck

This project is a polished multi-step signup form built with plain Node.js, vanilla JavaScript, HTML5 validation rules, and `localStorage` draft persistence.

## Features

- Three-step signup flow with next and back navigation
- Blur validation with field-specific accessible error messages
- Error summary that links users to the field that needs fixing
- Draft persistence in `localStorage`, including the current step
- Disabled submit button while the request is in flight
- Server-side revalidation on every submission
- Friendly success state after a valid signup

## Tech Stack

- HTML5
- CSS
- JavaScript
- Node.js built-in HTTP server
- localStorage

## Run Locally

```bash
node app.js
```

Then open [http://localhost:3000](http://localhost:3000).

## Validation Decisions

- Every required field has a clear validation rule and a custom message that names the field and suggests the fix.
- Blur validation is used so users get feedback early without waiting until submit.
- HTML5 constraints such as `required`, `minlength`, `type="email"`, and `pattern` are still present on the inputs, but custom JavaScript messages are shown so the experience is more specific and accessible.
- Password validation requires at least 8 characters, one uppercase letter, one lowercase letter, and one number.
- Confirm password must exactly match the password field.
- The server repeats all important checks because client-side validation can be bypassed, even without any external packages.
- Submission errors do not wipe any values. The form stays filled, the current step is preserved, and the draft remains saved locally.

## Accessibility Notes

- Each input is linked to its hint text and error text with `aria-describedby`.
- Invalid fields receive `aria-invalid="true"`.
- The error summary is announced with `role="alert"` and focuses when a step fails validation.
- Status updates such as draft saved, submission in progress, and success are announced through a live region.

## Project Structure

```text
assignment1/
  public/
    app.js
    index.html
    styles.css
  package.json
  README.md
  server.js
```
