const express = require('express');
const nodemailer = require('nodemailer');
const router = express.Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/contact
router.post('/contact', async (req, res) => {
  const name = String(req.body?.name || '').trim();
  const email = String(req.body?.email || '').trim();
  const message = String(req.body?.message || '').trim();

  if (name.length < 2) {
    return res.status(400).json({ error: 'Enter your name (at least 2 characters) so Faith knows who to reply to.' });
  }
  if (!EMAIL_RE.test(email)) {
    return res.status(400).json({ error: 'Enter a valid email address such as name@company.com so we can reply.' });
  }
  if (message.length < 10) {
    return res.status(400).json({ error: 'Write at least 10 characters describing your role, timeline, or project brief.' });
  }

  if (!process.env.SMTP_HOST || !process.env.SMTP_PORT || !process.env.SMTP_USER || !process.env.SMTP_PASS || !process.env.EMAIL_TO) {
    console.error('SMTP configuration is missing. Please check your .env file.');
    return res.status(503).json({
      error: 'Direct form delivery is not configured yet on this preview server. Email faithinator.faithanic@gmail.com directly instead.'
    });
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });

    const mailOptions = {
      from: `"${name}" <${email}>`,
      to: process.env.EMAIL_TO,
      subject: `New Contact Form Submission from ${name}`,
      text: message,
      html: `<p>You have a new contact form submission from:</p>
             <ul>
               <li><strong>Name:</strong> ${name}</li>
               <li><strong>Email:</strong> ${email}</li>
             </ul>
             <p><strong>Message:</strong></p>
             <p>${message}</p>`
    };

    await transporter.sendMail(mailOptions);
    res.status(200).json({ message: 'Inquiry sent. Faith typically replies within 24 hours.' });
  } catch (error) {
    console.error('Contact form error:', error);
    res.status(500).json({
      error: 'The mail server rejected this delivery attempt. Retry in a moment or email faithinator.faithanic@gmail.com directly.'
    });
  }
});

module.exports = router;
