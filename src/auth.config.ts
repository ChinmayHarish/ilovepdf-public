import type { NextAuthConfig } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import { LoginSchema } from "@/lib/schemas"
import { db } from "@/lib/db"
import bcrypt from "bcryptjs"

import Google from "next-auth/providers/google"


export const authConfig = {
    providers: [
        Google({
            clientId: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            allowDangerousEmailAccountLinking: true,
        }),

        Credentials({
            async authorize(credentials) {
                const validatedFields = LoginSchema.safeParse(credentials);
                if (validatedFields.success) {
                    const { email, password } = validatedFields.data;
                    const user = await db.user.findUnique({ where: { email } });
                    if (!user || !user.password) return null;

                    const passwordsMatch = await bcrypt.compare(password, user.password);
                    if (passwordsMatch) return user;
                }
                return null;
            }
        })
    ],
    pages: {
        signIn: "/login",
    },
    callbacks: {
        async session({ session, token }) {
            if (token.sub && session.user) {
                session.user.id = token.sub;
                session.user.name = token.name as string;
                session.user.email = token.email as string;
            }
            return session;
        },
        async jwt({ token, trigger, session }) {
            if (trigger === "update" && session?.name) {
                token.name = session.name;
            }
            return token;
        }
    },
    session: { strategy: "jwt" },
    secret: process.env.AUTH_SECRET // We'll need to generate this
} satisfies NextAuthConfig
