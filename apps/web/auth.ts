import bcrypt from "bcryptjs";
import NextAuth from "next-auth";
import { encode as defaultEncode } from "next-auth/jwt";
import Credentials from "next-auth/providers/credentials";
import { authConfig } from "./auth.config";
import { prisma } from "./lib/db";
import { loginSchema } from "./lib/validators";

const ONE_DAY = 60 * 60 * 24;

// Compared when the email is unknown so response time does not reveal which emails exist.
const DUMMY_HASH = bcrypt.hashSync("loyallp-dummy-password", 12);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: {},
        password: {},
        remember: {},
      },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;

        const { email, password, remember } = parsed.data;
        const user = await prisma.user.findUnique({ where: { email } });

        const valid = await bcrypt.compare(
          password,
          user?.passwordHash ?? DUMMY_HASH,
        );

        if (!user || !valid) return null;

        return {
          id: user.id,
          name: user.username,
          email: user.email,
          role: user.role,
          remember: remember === "true",
        };
      },
    }),
  ],
  jwt: {
    // "Remember me" keeps the login for 30 days, otherwise it lasts 1 day.
    async encode(params) {
      return defaultEncode({
        ...params,
        maxAge: params.token?.remember ? ONE_DAY * 30 : ONE_DAY,
      });
    },
  },
});
