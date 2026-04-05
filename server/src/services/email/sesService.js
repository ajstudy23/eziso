const { SESClient, SendEmailCommand } = require('@aws-sdk/client-ses');
const logger = require('../../config/logger');

const IS_DEV = process.env.NODE_ENV !== 'production';

const FROM_EMAIL = process.env.SES_FROM_EMAIL || 'noreply@eziso.app';
const APP_URL = process.env.APP_URL || 'http://localhost:5173';
const AWS_REGION = process.env.AWS_SES_REGION || process.env.AWS_REGION || 'eu-west-1';

let sesClient;
if (!IS_DEV) {
  sesClient = new SESClient({ region: AWS_REGION });
}

/**
 * Send an email.
 * In development: logs to console instead of sending.
 */
async function sendEmail({ to, subject, html, text }) {
  if (IS_DEV) {
    logger.info(
      { to, subject, preview: text?.slice(0, 200) },
      '[DEV] SES email (not sent) — logged below'
    );
    console.log('\n============================================================');
    console.log(`📧  EMAIL (dev mode — not sent via SES)`);
    console.log(`To:      ${to}`);
    console.log(`Subject: ${subject}`);
    console.log('------------------------------------------------------------');
    console.log(text || html);
    console.log('============================================================\n');
    return;
  }

  const command = new SendEmailCommand({
    Source: FROM_EMAIL,
    Destination: { ToAddresses: [to] },
    Message: {
      Subject: { Data: subject, Charset: 'UTF-8' },
      Body: {
        Html: { Data: html, Charset: 'UTF-8' },
        Text: { Data: text || '', Charset: 'UTF-8' },
      },
    },
  });

  try {
    await sesClient.send(command);
    logger.info({ to, subject }, 'SES email sent successfully');
  } catch (error) {
    logger.error({ error, to, subject }, 'Failed to send SES email');
    throw error;
  }
}

/**
 * Send invite email to a new user.
 */
async function sendInviteEmail(to, firstName, token) {
  const link = `${APP_URL}/accept-invite?token=${token}`;

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#374151;">
  <div style="background:#2563eb;padding:24px 32px;border-radius:8px 8px 0 0;">
    <h1 style="color:white;margin:0;font-size:22px;">You've been invited to EZISO</h1>
  </div>
  <div style="background:#f9fafb;border:1px solid #e5e7eb;border-top:none;padding:32px;border-radius:0 0 8px 8px;">
    <p style="margin-top:0;">Hi ${firstName},</p>
    <p>You've been invited to join your company's EZISO quality management system.</p>
    <p>Click the button below to set your password and activate your account. This link expires in <strong>7 days</strong>.</p>
    <div style="text-align:center;margin:32px 0;">
      <a href="${link}" style="background:#2563eb;color:white;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:600;font-size:15px;display:inline-block;">
        Accept Invitation
      </a>
    </div>
    <p style="color:#6b7280;font-size:13px;">Or copy this link into your browser:<br><a href="${link}" style="color:#2563eb;">${link}</a></p>
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;">
    <p style="color:#9ca3af;font-size:12px;margin:0;">This invitation was sent by EZISO. If you weren't expecting this, you can safely ignore this email.</p>
  </div>
</body>
</html>`;

  const text = `Hi ${firstName},\n\nYou've been invited to join your company's EZISO quality management system.\n\nAccept your invitation and set your password here:\n${link}\n\nThis link expires in 7 days.\n\nIf you weren't expecting this, you can safely ignore this email.`;

  await sendEmail({ to, subject: "You've been invited to EZISO", html, text });
}

/**
 * Send password reset email.
 */
async function sendPasswordResetEmail(to, firstName, token) {
  const link = `${APP_URL}/reset-password?token=${token}`;

  const html = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;padding:20px;color:#374151;">
  <div style="background:#2563eb;padding:24px 32px;border-radius:8px 8px 0 0;">
    <h1 style="color:white;margin:0;font-size:22px;">Reset your EZISO password</h1>
  </div>
  <div style="background:#f9fafb;border:1px solid #e5e7eb;border-top:none;padding:32px;border-radius:0 0 8px 8px;">
    <p style="margin-top:0;">Hi ${firstName},</p>
    <p>We received a request to reset your EZISO password. Click the button below to set a new password. This link expires in <strong>1 hour</strong>.</p>
    <div style="text-align:center;margin:32px 0;">
      <a href="${link}" style="background:#2563eb;color:white;text-decoration:none;padding:14px 28px;border-radius:8px;font-weight:600;font-size:15px;display:inline-block;">
        Reset Password
      </a>
    </div>
    <p style="color:#6b7280;font-size:13px;">Or copy this link into your browser:<br><a href="${link}" style="color:#2563eb;">${link}</a></p>
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:24px 0;">
    <p style="color:#9ca3af;font-size:12px;margin:0;">If you didn't request a password reset, you can safely ignore this email. Your password won't change.</p>
  </div>
</body>
</html>`;

  const text = `Hi ${firstName},\n\nWe received a request to reset your EZISO password.\n\nReset your password here:\n${link}\n\nThis link expires in 1 hour.\n\nIf you didn't request this, you can safely ignore this email.`;

  await sendEmail({ to, subject: 'Reset your EZISO password', html, text });
}

module.exports = { sendInviteEmail, sendPasswordResetEmail };
