// config/emailTransport.js
import nodemailer from "nodemailer";

// ✅ Create a reusable transporter
export const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: process.env.EMAIL_PORT ? Number(process.env.EMAIL_PORT) : 587,
  secure: process.env.EMAIL_SECURE === "true", // true for port 465
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ✅ Verify connection on startup (optional but recommended)
transporter.verify((error, success) => {
  if (error) {
    console.error("❌ Email transporter setup failed:", error.message);
  } else {
    console.log("✅ Email transporter is ready to send messages");
  }
});

