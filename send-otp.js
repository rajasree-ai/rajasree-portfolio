const crypto = require('crypto');

// How long the OTP stays valid (5 minutes)
const OTP_TTL_MS = 5 * 60 * 1000;

function hmac(payload) {
  return crypto
    .createHmac('sha256', process.env.OTP_SECRET)
    .update(payload)
    .digest('hex');
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    // 1. Generate a random 6-digit OTP
    const otp = String(crypto.randomInt(100000, 999999));
    const expiry = Date.now() + OTP_TTL_MS;

    // 2. Sign it (server secret never leaves the server)
    const signature = hmac(`${otp}.${expiry}`);

    // 3. Token the browser will hold onto — it does NOT contain the OTP itself,
    //    so reading it in DevTools reveals nothing useful.
    const token = Buffer.from(`${expiry}.${signature}`).toString('base64');

    // 4. Email the OTP via Resend
    const emailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: process.env.SENDER_EMAIL || 'onboarding@resend.dev',
        to: process.env.ADMIN_EMAIL,
        subject: 'Your portfolio admin login code',
        html: `<p>Your admin login code is:</p>
               <h2 style="letter-spacing:4px">${otp}</h2>
               <p>This code expires in 5 minutes. If you didn't request this, ignore this email.</p>`,
      }),
    });

    if (!emailRes.ok) {
      const errText = await emailRes.text();
      console.error('Resend error:', errText);
      return { statusCode: 502, body: JSON.stringify({ error: 'Failed to send email' }) };
    }

    return {
      statusCode: 200,
      body: JSON.stringify({ token }),
    };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Server error' }) };
  }
};
