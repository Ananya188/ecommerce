// src/utils/sendMail.js
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { transporter } from "../config/emailTransport.js";

/**
 * Get __dirname equivalent in ES modules
 */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Replace placeholders in an HTML template with dynamic values.
 * Example placeholder: {{name}}
 */
const fillTemplate = (templatePath, replacements) => {
  let template = fs.readFileSync(templatePath, "utf-8");
  for (const key in replacements) {
    const regex = new RegExp(`{{${key}}}`, "g");
    template = template.replace(regex, replacements[key]);
  }
  return template;
};

/**
 * Send email using a template
 * @param {Object} options - { to, subject, templateName, replacements }
 */
export const sendTemplateEmail = async ({ to, subject, templateName, replacements = {} }) => {
  try {
    // Correct path based on your folder structure (src/templates/)
    const templatePath = path.join(__dirname, "..", "templates", templateName);
    console.log("📂 Loading email template from:", templatePath);  // For debugging

    const html = fillTemplate(templatePath, replacements);

    await transporter.sendMail({
      from: `"NitiNuton App" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });

    console.log(`📧 Template email sent to ${to} (${templateName})`);
  } catch (err) {
    console.error("❌ Failed to send template email:", err.message);
  }
};

/**
 * Send critical error alert to admin
 * @param {string} subject - Email subject
 * @param {string} message - Email body (can be JSON or string)
 */
export const sendErrorEmail = async (subject, message) => {
  try {
    const to = process.env.ADMIN_ALERT_EMAIL || "admin@example.com";

    await transporter.sendMail({
      from: `"NitiNuton App" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text: message,
      html: `<pre>${message}</pre>`,
    });

    console.log(`🚨 Error alert email sent to ${to}`);
  } catch (err) {
    console.error("❌ Failed to send error email:", err.message);
  }
};

/**
 * Generic email sender (optional)
 * @param {Object} options - { to, subject, text, html }
 */
export const sendMail = async ({ to, subject, text = "", html = "" }) => {
  try {
    await transporter.sendMail({
      from: `"NitiNuton App" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      text,
      html,
    });

    console.log(`📧 Email sent to ${to}`);
  } catch (err) {
    console.error("❌ Failed to send email:", err.message);
  }
};
