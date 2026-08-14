import crypto from "crypto";
import QRCode from "qrcode";

const BASE32_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/**
 * Generate a random Base32 TOTP secret string (160 bits / 20 bytes)
 */
export function generateTotpSecret(length = 20): string {
  const bytes = crypto.randomBytes(length);
  let result = "";
  for (let i = 0; i < bytes.length; i++) {
    result += BASE32_CHARS[bytes[i] % 32];
  }
  return result;
}

/**
 * Decode Base32 string to Buffer
 */
function base32Decode(str: string): Buffer {
  const cleanStr = str.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = "";
  for (let i = 0; i < cleanStr.length; i++) {
    const val = BASE32_CHARS.indexOf(cleanStr[i]);
    if (val !== -1) {
      bits += val.toString(2).padStart(5, "0");
    }
  }

  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) {
    bytes.push(parseInt(bits.slice(i, i + 8), 2));
  }

  return Buffer.from(bytes);
}

/**
 * Compute RFC 6238 TOTP code for a specific timestamp
 */
export function computeTotpCode(secret: string, timestampMs = Date.now()): string {
  const timeStep = Math.floor(timestampMs / 1000 / 30);
  const timeBuffer = Buffer.alloc(8);
  timeBuffer.writeBigInt64BE(BigInt(timeStep));

  const keyBuffer = base32Decode(secret);
  const hmac = crypto.createHmac("sha1", keyBuffer).update(timeBuffer).digest();

  // Dynamic truncation
  const offset = hmac[hmac.length - 1] & 0xf;
  const binary =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  const otp = (binary % 1000000).toString().padStart(6, "0");
  return otp;
}

export interface GenerateTotpSetupResult {
  secret: string;
  otpauthUrl: string;
  qrCodeDataUrl: string;
}

/**
 * Generate a new TOTP secret and QR code for Google Authenticator / Authy setup
 */
export async function generateTotpSetup(
  userIdentifier: string
): Promise<GenerateTotpSetupResult> {
  const secret = generateTotpSecret(20);
  const serviceName = "AI Resume Analyzer";
  const encodedIssuer = encodeURIComponent(serviceName);
  const encodedUser = encodeURIComponent(userIdentifier);

  const otpauthUrl = `otpauth://totp/${encodedIssuer}:${encodedUser}?secret=${secret}&issuer=${encodedIssuer}&algorithm=SHA1&digits=6&period=30`;

  const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl, {
    margin: 2,
    width: 200,
    color: {
      dark: "#090d16",
      light: "#ffffff",
    },
  });

  return {
    secret,
    otpauthUrl,
    qrCodeDataUrl,
  };
}

/**
 * Verify a 6-digit TOTP code against the secret key (allows +/- 1 time step clock drift)
 */
export function verifyTotpCode(code: string, secret: string): boolean {
  const cleanCode = code.trim();
  if (cleanCode.length !== 6) return false;

  const now = Date.now();
  const timeSteps = [now - 30000, now, now + 30000];

  for (const t of timeSteps) {
    const validCode = computeTotpCode(secret, t);
    const bufA = Buffer.from(cleanCode);
    const bufB = Buffer.from(validCode);
    if (bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB)) {
      return true;
    }
  }

  return false;
}
