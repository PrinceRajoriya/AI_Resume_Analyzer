# 🚀 Production Cloud Deployment Guide (100% Free Hosting & Database)

This comprehensive guide will help you deploy **ResumeAI** live to the internet with a **Free Cloud PostgreSQL Database** and **Free Cloud Hosting with SSL**.

---

## 🏗️ Architecture Overview

```
[Candidate Browser]
       │
       ▼ (HTTPS / Edge CDN)
[Vercel / Render / Railway] (Next.js 14 App Router)
       │
       ├─► [Supabase / Neon PostgreSQL] (Production Database)
       ├─► [Google OAuth 2.0] (Single Sign-On)
       └─► [Resend / Twilio] (Email & SMS OTPs)
```

---

## ⚡ Step 1: Provision a Free Cloud PostgreSQL Database (2 Minutes)

Choose either **Neon** or **Supabase** (both are 100% free with zero credit card required):

### Option A: Neon Serverless PostgreSQL (Recommended)
1. Go to [https://neon.tech](https://neon.tech) and sign up with GitHub.
2. Click **Create Project** -> Name it `resume-ai-production`.
3. Copy your connection string:
   ```text
   postgresql://user:password@ep-sample-12345.us-east-2.aws.neon.tech/neondb?sslmode=require
   ```

### Option B: Supabase PostgreSQL
1. Go to [https://supabase.com](https://supabase.com) and create a free project.
2. Go to **Project Settings** -> **Database** -> Copy the **Connection String (URI / Pooler)**.

---

## ⚡ Step 2: Push Database Schema to Cloud Database

In your local project directory, update `prisma/schema.prisma` datasource provider from `"sqlite"` to `"postgresql"`:

```prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}
```

Then run the migration push command in your terminal:
```bash
npx prisma db push
```
*(All 7 tables `User`, `Account`, `Session`, `OtpToken`, `RateLimitRecord`, `AuditLog`, `ResumeAnalysis` will be instantly created on your cloud PostgreSQL database!)*

---

## ⚡ Step 3: Deploy to Vercel (100% Free Hosting with SSL)

1. Push this codebase to your **GitHub** repository:
   ```bash
   git init
   git add .
   git commit -m "feat: complete enterprise AI career platform"
   git branch -M main
   git remote add origin https://github.com/your-username/ai-resume-analyzer.git
   git push -u origin main
   ```
2. Go to [https://vercel.com](https://vercel.com) and sign in with GitHub.
3. Click **Add New Project** -> Select your `ai-resume-analyzer` repository.
4. In the **Environment Variables** section, add the following:

| Variable Name | Value Description | Example |
| :--- | :--- | :--- |
| `DATABASE_URL` | Your Neon / Supabase PostgreSQL URL | `postgresql://user:pass@ep-xyz.neon.tech/neondb?sslmode=require` |
| `SESSION_SECRET` | 256-bit random string | `e83f98a21f7c5e42b109dc39871234abcd...` |
| `APP_URL` | Your live Vercel domain | `https://your-resume-app.vercel.app` |
| `GOOGLE_CLIENT_ID` | (Optional) Google OAuth Client ID | `your-id.apps.googleusercontent.com` |
| `GOOGLE_CLIENT_SECRET`| (Optional) Google OAuth Secret | `GOCSPX-your-secret` |
| `RESEND_API_KEY` | (Optional) Resend Email API Key | `re_123456...` |
| `EMAIL_FROM` | (Optional) Verified sending address | `auth@yourdomain.com` |

5. Click **Deploy**! 🚀
*(Vercel will run `npm run build` and launch your live production website in under 60 seconds with free HTTPS SSL, Edge caching, and automated Git CI/CD).*

---

## ⚡ Step 4: Configure Google OAuth for Production (Optional)

1. Open [Google Cloud Console](https://console.cloud.google.com/apis/credentials).
2. Edit your OAuth 2.0 Client ID.
3. Under **Authorized JavaScript Origins**, add:
   ```text
   https://your-resume-app.vercel.app
   ```
4. Under **Authorized Redirect URIs**, add:
   ```text
   https://your-resume-app.vercel.app/api/auth/google/callback
   ```
5. Save changes.

---

## 🎉 Your Production App is Live!

Your platform is now fully autonomous, scalable, secure, and running on top-tier cloud infrastructure with 0 hosting costs!
