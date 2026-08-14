# AI Resume Analyzer — Enterprise Authentication & Career Intelligence

Production-ready, multi-channel authentication system and AI Resume Analyzer built with Next.js 14, TypeScript, Tailwind CSS, and Prisma ORM.

---

## 🚀 Key Features

### 1. Real Multi-Channel Authentication
- **Google OAuth 2.0 Flow**: Real Google Sign-In with CSRF state validation, token exchange, and automatic multi-identity account linking.
- **Email OTP Engine (Resend API)**: Cryptographically secure 6-digit OTP codes (`crypto.randomInt`), SHA-256 HMAC hashed storage in database, 10-minute expiration, single-use consumption, and 60-second cooldown enforcement.
- **Mobile SMS OTP Engine (Twilio SMS API)**: Real SMS verification codes with international country code picker (E.164 phone formatting with `libphonenumber-js`), carrier toll-fraud protection, and 60-second cooldown enforcement.

### 2. Multi-Identity Account Linking & Duplicate Prevention
- Seamlessly connects Google, Email, and Phone number under a unified user record.
- Users can sign in with any of their verified channels interchangeably.
- Self-service identity linking & unlinking in **Account Settings** with safety checks preventing accidental lockout.

### 3. Enterprise Security & Session Management
- **HTTP-Only Cookies**: Signed, SameSite=Lax, Secure session tokens (256-bit cryptographically secure random bytes).
- **Anti-Brute Force Rate Limiting**: Sliding-window rate limiting on IP addresses and identifiers to protect against credential stuffing, toll fraud, and spam.
- **Active Multi-Device Sessions**: View all active logins with browser, OS, IP address, and last active timestamp with remote session revocation ("Revoke other sessions").
- **Account Enumeration Protection**: Timing-safe responses with constant-time equality checks (`crypto.timingSafeEqual`).
- **GDPR-Compliant Data Deletion**: Full cascade purging of user profile, resumes, ATS analyses, and sessions.

### 4. AI Resume Analyzer & Career Workspace
- **Instant ATS Screening**: Accurate ATS score calculation (0–100) based on readability, structure, metrics, and keyword density.
- **Competency & Skill Extraction**: Detects modern technical skills and categorizes them automatically.
- **Job Description Gap Matcher**: Compares your resume against any target job description to highlight missing critical keywords.
- **AI Bullet Point Impact Optimizer**: Transforms weak responsibilities into strong, metric-driven achievements using action verbs.

---

## 🛠️ Environment Configuration

Copy `.env.example` to `.env.local` or `.env` and fill in your credentials:

```bash
cp .env.example .env.local
```

### Required Configuration Variables

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `DATABASE_URL` | SQLite or PostgreSQL connection string | `file:./dev.db` |
| `NEXT_PUBLIC_APP_URL` | Base application URL for OAuth redirects | `http://localhost:3000` |
| `AUTH_SECRET` | 32+ character encryption secret for hashing & sessions | `openssl rand -base64 32` |
| `GOOGLE_CLIENT_ID` | Google Cloud Console OAuth 2.0 Client ID | `your-google-client-id.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET` | Google Cloud Console OAuth 2.0 Client Secret | `GOCSPX-your-secret` |
| `RESEND_API_KEY` | Resend API Key for live transactional email delivery | `re_123456789...` |
| `EMAIL_FROM` | Verified sender email address in Resend | `AI Resume Analyzer <auth@yourdomain.com>` |
| `TWILIO_ACCOUNT_SID` | Twilio Account SID for live SMS dispatch | `ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx` |
| `TWILIO_AUTH_TOKEN` | Twilio Auth Token | `your_auth_token` |
| `TWILIO_PHONE_NUMBER` | Twilio Phone Number in E.164 format | `+1234567890` |
| `NODE_ENV` | Environment mode (`development` or `production`) | `development` |

---

## 📦 Getting Started

### 1. Install Dependencies & Generate Database
```bash
npm install
npx prisma db push
```

### 2. Run Automated Verification Test Suite
```bash
npx tsx scripts/test-auth-system.ts
```

### 3. Start Development Server
```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Production Verification Checklist

- [x] **Google OAuth 2.0 Flow**
  - Callback Route: `/api/auth/callback/google`
  - Scope: `openid profile email`
  - Anti-CSRF: State token cookie validation
- [x] **Email OTP Engine**
  - Cryptographic 6-digit numeric generation
  - SHA-256 HMAC hashed storage
  - 10-minute expiry & single-use invalidation
  - 60-second cooldown enforcement
  - Rate limiting (max 3 per 15 min per email)
- [x] **Mobile SMS OTP Engine**
  - E.164 phone formatting & international validation
  - 60-second cooldown enforcement
  - Carrier toll-fraud protection (max 3 per hour per phone)
  - 3-attempt lockout defense
- [x] **Session Hardening**
  - HTTP-only SameSite=Lax cookies
  - Remote session revocation & audit logging
  - GDPR cascade account & data deletion
- [x] **Zero Secret Leakage**
  - All API keys strictly confined to server runtime.
