const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const PORT = process.env.PORT || 3000;
const ROOT = __dirname;
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function normalizeValue(value) {
  return typeof value === "string" ? value.trim() : "";
}

function validateSignup(payload) {
  const cleaned = {
    firstName: normalizeValue(payload.firstName),
    lastName: normalizeValue(payload.lastName),
    email: normalizeValue(payload.email).toLowerCase(),
    password: typeof payload.password === "string" ? payload.password : "",
    confirmPassword:
      typeof payload.confirmPassword === "string" ? payload.confirmPassword : "",
    company: normalizeValue(payload.company),
    role: normalizeValue(payload.role),
    termsAccepted: payload.termsAccepted === true
  };

  const errors = {};

  if (!cleaned.firstName) {
    errors.firstName = "First name is required. Enter your first name to continue.";
  } else if (cleaned.firstName.length < 2) {
    errors.firstName = "First name is too short. Enter at least 2 characters.";
  }

  if (!cleaned.lastName) {
    errors.lastName = "Last name is required. Enter your last name to continue.";
  } else if (cleaned.lastName.length < 2) {
    errors.lastName = "Last name is too short. Enter at least 2 characters.";
  }

  if (!cleaned.email) {
    errors.email = "Email is required. Enter a valid email address.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned.email)) {
    errors.email = "Email is invalid. Use a format like name@example.com.";
  }

  if (!cleaned.password) {
    errors.password = "Password is required. Create a password with at least 8 characters.";
  } else {
    const passwordChecks = [
      { test: cleaned.password.length >= 8, message: "at least 8 characters" },
      { test: /[A-Z]/.test(cleaned.password), message: "one uppercase letter" },
      { test: /[a-z]/.test(cleaned.password), message: "one lowercase letter" },
      { test: /\d/.test(cleaned.password), message: "one number" }
    ];

    const missingRules = passwordChecks
      .filter((rule) => !rule.test)
      .map((rule) => rule.message);

    if (missingRules.length) {
      errors.password = `Password is too weak. Add ${missingRules.join(", ")}.`;
    }
  }

  if (!cleaned.confirmPassword) {
    errors.confirmPassword =
      "Confirm password is required. Re-enter the same password.";
  } else if (cleaned.password !== cleaned.confirmPassword) {
    errors.confirmPassword =
      "Confirm password does not match. Enter the same password in both fields.";
  }

  if (!cleaned.company) {
    errors.company = "Company is required. Enter your company or project name.";
  } else if (cleaned.company.length < 2) {
    errors.company = "Company is too short. Enter at least 2 characters.";
  }

  if (!cleaned.role) {
    errors.role = "Role is required. Select the role that fits you best.";
  }

  if (!cleaned.termsAccepted) {
    errors.termsAccepted =
      "Terms acceptance is required. Check the box to agree before submitting.";
  }

  return { cleaned, errors };
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { "Content-Type": "application/json; charset=utf-8" });
  res.end(JSON.stringify(payload));
}

function sendFile(res, filePath, contentType) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Internal server error");
      return;
    }

    res.writeHead(200, { "Content-Type": contentType });
    res.end(content);
  });
}

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";

    req.on("data", (chunk) => {
      raw += chunk;

      if (raw.length > 1e6) {
        reject(new Error("Request body too large"));
        req.destroy();
      }
    });

    req.on("end", () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch (error) {
        reject(error);
      }
    });

    req.on("error", reject);
  });
}

async function handleSignup(req, res) {
  try {
    const payload = await parseRequestBody(req);
    const { cleaned, errors } = validateSignup(payload);

    await wait(700);

    if (Object.keys(errors).length > 0) {
      sendJson(res, 422, {
        ok: false,
        message: "Please fix the highlighted fields and try again.",
        errors
      });
      return;
    }

    sendJson(res, 200, {
      ok: true,
      message: `Welcome, ${cleaned.firstName}. Your account setup is complete.`,
      data: {
        firstName: cleaned.firstName,
        lastName: cleaned.lastName,
        email: cleaned.email,
        company: cleaned.company,
        role: cleaned.role
      }
    });
  } catch (error) {
    sendJson(res, 400, {
      ok: false,
      message: "Request body is invalid. Send valid signup details and try again."
    });
  }
}

const server = http.createServer((req, res) => {
  const url = new URL(req.url, `http://${req.headers.host}`);

  if (req.method === "POST" && url.pathname === "/signup") {
    handleSignup(req, res);
    return;
  }

  if (req.method === "GET" && url.pathname === "/styles.css") {
    sendFile(res, path.join(ROOT, "styles.css"), "text/css; charset=utf-8");
    return;
  }

  if (req.method === "GET" && url.pathname === "/") {
    sendFile(res, path.join(ROOT, "index.html"), "text/html; charset=utf-8");
    return;
  }

  res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
  res.end("Not found");
});

server.listen(PORT, () => {
  console.log(`Signup form running at http://localhost:${PORT}`);
});
