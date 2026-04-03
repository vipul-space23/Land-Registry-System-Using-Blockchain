import nodemailer from "nodemailer";

export const sendEmail = async (to, subject, text) => {
  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true, // SSL
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS, // 16-char App Password
    },
  });

  // Verify connection (very important for debugging)
  await transporter.verify();
  console.log("SMTP connection successful");

  const info = await transporter.sendMail({
    from: `"Land Registry Platform" <${process.env.EMAIL_USER}>`,
    to,
    subject,
    text,
  });

  return info;
};
