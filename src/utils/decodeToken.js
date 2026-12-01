// A JWT has three parts separated by dots: header.payload.signature
// The payload is Base64URL-encoded JSON. Fixly's backend puts
// { userId, email, role, iat, exp } inside it (see verifyOtp.js).
//
// Decoding is NOT the same as verifying. Only the backend can verify a
// token because only the backend knows JWT_SECRET. The frontend decodes
// the payload simply to know who is logged in and what their role is.
export const decodeToken = (token) => {
  try {
    const payloadPart = token.split(".")[1];

    // Convert Base64URL to normal Base64, then add "=" padding if needed.
    const base64 = payloadPart.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "="
    );

    return JSON.parse(atob(padded));
  } catch {
    return null; // The token is missing or not a valid JWT.
  }
};

// exp is in SECONDS since 1970; Date.now() is in MILLISECONDS.
export const isTokenExpired = (payload) =>
  !payload?.exp || payload.exp * 1000 <= Date.now();
