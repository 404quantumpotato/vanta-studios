require("dotenv").config();

const express = require("express");
const path = require("path");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const app = express();
const PORT = process.env.PORT || 3000;

// ==========================================
// SECURITY HEADERS
// ==========================================

// CSP is temporarily disabled because the current
// website uses external Google Fonts and may use
// inline styles/scripts. We can configure CSP later.
app.use(
  helmet({
    contentSecurityPolicy: false,
  }),
);

// ==========================================
// REQUEST MIDDLEWARE
// ==========================================

app.use(express.json({ limit: "20kb" }));
app.use(
  express.urlencoded({
    extended: true,
    limit: "20kb",
  }),
);

app.use(express.static(path.join(__dirname, "public")));

// ==========================================
// CONTACT FORM RATE LIMITER
// ==========================================

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message:
      "Too many enquiries have been submitted. Please try again in 15 minutes.",
  },
});

// ==========================================
// HEALTH CHECK
// ==========================================

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Vanta Studios server is running.",
    timestamp: new Date().toISOString(),
  });
});

// ==========================================
// CONTACT FORM
// ==========================================

app.post("/api/contact", contactLimiter, async (req, res) => {
  try {
    const { name, email, phone, company, service, budget, timeline, message } =
      req.body;

    if (!name || !email || !service || !message) {
      return res.status(400).json({
        success: false,
        message: "Please complete all required fields.",
      });
    }

    const cleanName = String(name).trim();
    const cleanEmail = String(email).trim().toLowerCase();
    const cleanService = String(service).trim();
    const cleanMessage = String(message).trim();

    if (cleanName.length < 2 || cleanName.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid name.",
      });
    }

    if (cleanEmail.length > 254) {
      return res.status(400).json({
        success: false,
        message: "Email address is too long.",
      });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    if (cleanService.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Invalid service selection.",
      });
    }

    if (cleanMessage.length < 15 || cleanMessage.length > 5000) {
      return res.status(400).json({
        success: false,
        message:
          "Your project description must contain between 15 and 5000 characters.",
      });
    }

    // Email delivery is not yet configured.
    // Keep enquiries visible in the server terminal.

    console.log("-------------------------------------");
    console.log("NEW VANTA STUDIOS ENQUIRY");
    console.log("-------------------------------------");

    console.log({
      name: cleanName,
      email: cleanEmail,
      phone: String(phone || "").trim(),
      company: String(company || "").trim(),
      service: cleanService,
      budget: String(budget || "").trim(),
      timeline: String(timeline || "").trim(),
      message: cleanMessage,
    });

    console.log("-------------------------------------");

    return res.status(503).json({
      success: false,
      emailConfigured: false,
      message:
        "Our enquiry system is being configured. Please contact us directly by email or WhatsApp.",
    });
  } catch (error) {
    console.error("Contact form error:", error);

    return res.status(500).json({
      success: false,
      message: "An unexpected error occurred. Please try again later.",
    });
  }
});

// ==========================================
// 404 HANDLER
// ==========================================

app.use((req, res) => {
  res.status(404).send("404 - Page not found.");
});

// ==========================================
// GLOBAL ERROR HANDLER
// ==========================================

app.use((err, req, res, next) => {
  console.error("Server error:", err);

  res.status(500).json({
    success: false,
    message: "An internal server error occurred.",
  });
});

// ==========================================
// START SERVER
// ==========================================

app.listen(PORT, "0.0.0.0", () => {
  console.log("-------------------------------------");
  console.log("       VANTA STUDIOS SERVER");
  console.log("-------------------------------------");
  console.log(`Website: http://localhost:${PORT}`);
  console.log(`Health:  http://localhost:${PORT}/api/health`);
  console.log("-------------------------------------");
});
