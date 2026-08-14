import { db } from "@/lib/db";
import type { GoogleProfile, GoogleTokens } from "./google";
import { logSecurityEvent } from "./audit";
import type { User } from "@prisma/client";

/**
 * Resolve or create user upon Google OAuth login with intelligent account linking
 */
export async function resolveGoogleUser(
  profile: GoogleProfile,
  tokens: GoogleTokens,
  ipAddress?: string | null,
  userAgent?: string | null
): Promise<User> {
  const normalizedEmail = profile.email.toLowerCase().trim();

  // 1. Check if this Google account is already linked
  const existingAccount = await db.account.findUnique({
    where: {
      provider_providerAccountId: {
        provider: "google",
        providerAccountId: profile.sub,
      },
    },
    include: { user: true },
  });

  if (existingAccount) {
    // Update tokens & user info if changed
    await db.account.update({
      where: { id: existingAccount.id },
      data: {
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token || existingAccount.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + tokens.expires_in,
        id_token: tokens.id_token,
      },
    });

    const updatedUser = await db.user.update({
      where: { id: existingAccount.userId },
      data: {
        name: existingAccount.user.name || profile.name,
        image: existingAccount.user.image || profile.picture,
        emailVerified: existingAccount.user.emailVerified || new Date(),
      },
    });

    await logSecurityEvent({
      userId: updatedUser.id,
      action: "LOGIN_GOOGLE",
      ipAddress,
      userAgent,
      details: { email: normalizedEmail, googleSub: profile.sub },
    });

    return updatedUser;
  }

  // 2. Check if a user exists with this verified email
  const existingUserByEmail = await db.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingUserByEmail) {
    // Link Google account to existing user
    await db.account.create({
      data: {
        userId: existingUserByEmail.id,
        type: "oauth",
        provider: "google",
        providerAccountId: profile.sub,
        access_token: tokens.access_token,
        refresh_token: tokens.refresh_token,
        expires_at: Math.floor(Date.now() / 1000) + tokens.expires_in,
        id_token: tokens.id_token,
        token_type: tokens.token_type,
        scope: tokens.scope,
      },
    });

    const updatedUser = await db.user.update({
      where: { id: existingUserByEmail.id },
      data: {
        name: existingUserByEmail.name || profile.name,
        image: existingUserByEmail.image || profile.picture,
        emailVerified: existingUserByEmail.emailVerified || new Date(),
      },
    });

    await logSecurityEvent({
      userId: updatedUser.id,
      action: "ACCOUNT_LINKED",
      ipAddress,
      userAgent,
      details: { provider: "google", email: normalizedEmail },
    });

    return updatedUser;
  }

  // 3. Create brand new user and link Google account
  const newUser = await db.user.create({
    data: {
      email: normalizedEmail,
      emailVerified: new Date(),
      name: profile.name,
      image: profile.picture,
      accounts: {
        create: {
          type: "oauth",
          provider: "google",
          providerAccountId: profile.sub,
          access_token: tokens.access_token,
          refresh_token: tokens.refresh_token,
          expires_at: Math.floor(Date.now() / 1000) + tokens.expires_in,
          id_token: tokens.id_token,
          token_type: tokens.token_type,
          scope: tokens.scope,
        },
      },
    },
  });

  await logSecurityEvent({
    userId: newUser.id,
    action: "LOGIN_GOOGLE",
    ipAddress,
    userAgent,
    details: { isNewUser: true, email: normalizedEmail },
  });

  return newUser;
}

/**
 * Resolve or create user upon Email OTP verification
 */
export async function resolveEmailOtpUser(
  email: string,
  ipAddress?: string | null,
  userAgent?: string | null
): Promise<User> {
  const normalizedEmail = email.toLowerCase().trim();

  let user = await db.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (user) {
    if (!user.emailVerified) {
      user = await db.user.update({
        where: { id: user.id },
        data: { emailVerified: new Date() },
      });
    }
  } else {
    user = await db.user.create({
      data: {
        email: normalizedEmail,
        emailVerified: new Date(),
        name: normalizedEmail.split("@")[0],
      },
    });
  }

  await logSecurityEvent({
    userId: user.id,
    action: "LOGIN_EMAIL_OTP",
    ipAddress,
    userAgent,
    details: { email: normalizedEmail },
  });

  return user;
}

/**
 * Resolve or create user upon Mobile SMS OTP verification
 */
export async function resolvePhoneOtpUser(
  e164Phone: string,
  ipAddress?: string | null,
  userAgent?: string | null
): Promise<User> {
  const normalizedPhone = e164Phone.trim();

  let user = await db.user.findUnique({
    where: { phone: normalizedPhone },
  });

  if (user) {
    if (!user.phoneVerified) {
      user = await db.user.update({
        where: { id: user.id },
        data: { phoneVerified: new Date() },
      });
    }
  } else {
    user = await db.user.create({
      data: {
        phone: normalizedPhone,
        phoneVerified: new Date(),
        name: `User ${normalizedPhone.slice(-4)}`,
      },
    });
  }

  await logSecurityEvent({
    userId: user.id,
    action: "LOGIN_PHONE_OTP",
    ipAddress,
    userAgent,
    details: { phone: normalizedPhone },
  });

  return user;
}

/**
 * Link a verified phone number to an existing authenticated user
 */
export async function linkPhoneToUser(
  userId: string,
  e164Phone: string,
  ipAddress?: string | null,
  userAgent?: string | null
): Promise<{ success: boolean; error?: string }> {
  const normalizedPhone = e164Phone.trim();

  // Check if another account already uses this phone
  const existingWithPhone = await db.user.findUnique({
    where: { phone: normalizedPhone },
  });

  if (existingWithPhone && existingWithPhone.id !== userId) {
    return {
      success: false,
      error: "This phone number is already linked to a different account.",
    };
  }

  await db.user.update({
    where: { id: userId },
    data: {
      phone: normalizedPhone,
      phoneVerified: new Date(),
    },
  });

  await logSecurityEvent({
    userId,
    action: "ACCOUNT_LINKED",
    ipAddress,
    userAgent,
    details: { linkedType: "phone", phone: normalizedPhone },
  });

  return { success: true };
}

/**
 * Link a verified email to an existing authenticated user
 */
export async function linkEmailToUser(
  userId: string,
  email: string,
  ipAddress?: string | null,
  userAgent?: string | null
): Promise<{ success: boolean; error?: string }> {
  const normalizedEmail = email.toLowerCase().trim();

  // Check if another account already uses this email
  const existingWithEmail = await db.user.findUnique({
    where: { email: normalizedEmail },
  });

  if (existingWithEmail && existingWithEmail.id !== userId) {
    return {
      success: false,
      error: "This email address is already associated with another account.",
    };
  }

  await db.user.update({
    where: { id: userId },
    data: {
      email: normalizedEmail,
      emailVerified: new Date(),
    },
  });

  await logSecurityEvent({
    userId,
    action: "ACCOUNT_LINKED",
    ipAddress,
    userAgent,
    details: { linkedType: "email", email: normalizedEmail },
  });

  return { success: true };
}

/**
 * Unlink an identity safely (ensures at least 1 identity remains)
 */
export async function unlinkIdentity(
  userId: string,
  type: "google" | "email" | "phone"
): Promise<{ success: boolean; error?: string }> {
  const user = await db.user.findUnique({
    where: { id: userId },
    include: { accounts: true },
  });

  if (!user) {
    return { success: false, error: "User not found." };
  }

  // Calculate remaining methods
  let methodsCount = 0;
  if (user.email) methodsCount++;
  if (user.phone) methodsCount++;
  const hasGoogle = user.accounts.some((a) => a.provider === "google");
  if (hasGoogle && !user.email) methodsCount++; // If google has separate email

  if (methodsCount <= 1 && (type === "google" || (type === "email" && user.email) || (type === "phone" && user.phone))) {
    return {
      success: false,
      error: "Cannot remove your only sign-in method. Please add another method first.",
    };
  }

  if (type === "google") {
    await db.account.deleteMany({
      where: { userId, provider: "google" },
    });
  } else if (type === "email") {
    if (!user.phone && !hasGoogle) {
      return { success: false, error: "Cannot unlink email without a phone or Google account linked." };
    }
    await db.user.update({
      where: { id: userId },
      data: { email: null, emailVerified: null },
    });
  } else if (type === "phone") {
    if (!user.email && !hasGoogle) {
      return { success: false, error: "Cannot unlink phone without an email or Google account linked." };
    }
    await db.user.update({
      where: { id: userId },
      data: { phone: null, phoneVerified: null },
    });
  }

  await logSecurityEvent({
    userId,
    action: "ACCOUNT_UNLINKED",
    details: { unlinkedType: type },
  });

  return { success: true };
}
