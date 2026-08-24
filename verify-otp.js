const crypto = require('crypto');

function hmac(payload) {
  return crypto
    .createHmac('sha256', process.env.OTP_SECRET)
    .update(payload)
    .digest('hex');
}

function safeEqual(a, b) {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

exports.handler = async function (event) {
  if (event.httpMethod !== 'POST') {
    return { statusCode: 405, body: 'Method Not Allowed' };
  }

  try {
    const { code, token } = JSON.parse(event.body || '{}');

    if (!code || !token) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Missing code or token' }) };
    }

    // Decode the token issued by send-otp
    const decoded = Buffer.from(token, 'base64').toString('utf8');
    const [expiryStr, signature] = decoded.split('.');
    const expiry = Number(expiryStr);

    if (!expiry || !signature) {
      return { statusCode: 400, body: JSON.stringify({ error: 'Invalid token' }) };
    }

    if (Date.now() > expiry) {
      return { statusCode: 401, body: JSON.stringify({ error: 'Code expired. Request a new one.' }) };
    }

    // Recompute the expected signature using the code the user typed
    const expectedSignature = hmac(`${code}.${expiry}`);

    if (!safeEqual(signature, expectedSignature)) {
      return { statusCode: 401, body: JSON.stringify({ error: 'Incorrect code' }) };
    }

    // Success — issue a short session token the frontend keeps in memory
    // (it naturally disappears when the tab closes, which is what was asked for).
    const sessionExpiry = Date.now() + 60 * 60 * 1000; // 1 hour safety cap
    const sessionSig = hmac(`session.${sessionExpiry}`);
    const sessionToken = Buffer.from(`${sessionExpiry}.${sessionSig}`).toString('base64');

    return {
      statusCode: 200,
      body: JSON.stringify({ sessionToken }),
    };
  } catch (err) {
    console.error(err);
    return { statusCode: 500, body: JSON.stringify({ error: 'Server error' }) };
  }
};
