import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { twoFactor } from "better-auth/plugins";
import { db } from "./db";
import { sendEmail } from "./email";

const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
export const googleEnabled = Boolean(GOOGLE_CLIENT_ID && GOOGLE_CLIENT_SECRET);

const categories = [
  ["Food", true], ["Groceries", false], ["Travel", false], ["Shopping", true],
  ["Bills", false], ["Education", false], ["Other", false],
] as const;

export const auth = betterAuth({
  appName: "Money and savings",
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    minPasswordLength: 10,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: ({ user, url }) => sendEmail(user.email, "Reset your password", url),
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: ({ user, url }) => sendEmail(user.email, "Confirm your email", url),
  },
  socialProviders: googleEnabled
    ? { google: { clientId: GOOGLE_CLIENT_ID!, clientSecret: GOOGLE_CLIENT_SECRET!, prompt: "select_account" } }
    : {},
  account: { encryptOAuthTokens: true },
  rateLimit: { enabled: true, storage: "database" },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await db.category.createMany({
            data: categories.map(([name, isOptional]) => ({ userId: user.id, name, isOptional })),
            skipDuplicates: true,
          });
        },
      },
    },
  },
  plugins: [twoFactor(), nextCookies()], // nextCookies must stay last
});
