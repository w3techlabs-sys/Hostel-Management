const nodemailer = require("nodemailer");

// =====================================================
// RESEND SMTP CONFIGURATION
// =====================================================

const createTransporter = () => {
  if (!process.env.RESEND_API_KEY) {
    console.warn(
      "RESEND_API_KEY is missing. Notification emails are disabled.",
    );

    return null;
  }

  return nodemailer.createTransport({
    host: "smtp.resend.com",
    port: 465,
    secure: true,
    auth: {
      user: "resend",
      pass: process.env.RESEND_API_KEY,
    },
  });
};

// =====================================================
// SEND EMAIL
// =====================================================

const sendEmail = async ({ to, subject, text, html }) => {
  if (!to) {
    console.warn("Notification email skipped: recipient email is missing.");
    return false;
  }

  const transporter = createTransporter();

  if (!transporter) {
    return false;
  }

  try {
    const info = await transporter.sendMail({
      from: "Hostel Hub <onboarding@resend.dev>",
      to,
      subject,
      text,
      html,
    });

    console.log("Notification email sent successfully:", info.messageId);

    return true;
  } catch (error) {
    console.error("Notification email error:", error.message);

    return false;
  }
};

// =====================================================
// SEND NOTIFICATION EMAIL
// =====================================================

const sendNotificationEmail = async ({ recipient, title, message }) => {
  if (!recipient?.email) {
    console.warn("Notification email skipped: recipient email is missing.");

    return false;
  }

  return sendEmail({
    to: recipient.email,

    subject: title,

    text: message,

    html: `
      <div
        style="
          font-family: Arial, sans-serif;
          max-width: 600px;
          margin: 0 auto;
          padding: 20px;
          line-height: 1.6;
          color: #222;
        "
      >
        <h2>${title}</h2>

        <p>${message}</p>

        <hr
          style="
            border: none;
            border-top: 1px solid #ddd;
            margin: 20px 0;
          "
        />

        <p
          style="
            color: #666;
            font-size: 12px;
          "
        >
          Hostel Hub Management System
        </p>
      </div>
    `,
  });
};

module.exports = {
  sendEmail,
  sendNotificationEmail,
};
