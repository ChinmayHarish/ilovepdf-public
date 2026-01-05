import { NextRequest, NextResponse } from "next/server";
import { RegisterSchema } from "@/lib/schemas";
import { db } from "@/lib/db";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const validated = RegisterSchema.safeParse(body);

        if (!validated.success) {
            return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
        }

        const { email, password, name } = validated.data;

        // Check existing
        const existingUser = await db.user.findUnique({
            where: { email }
        });

        if (existingUser) {
            return NextResponse.json({ error: "Email already in use" }, { status: 400 });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.user.create({
            data: {
                name,
                email,
                password: hashedPassword,
            },
        });

        return NextResponse.json({ success: true, message: "User created" });

    } catch (error) {
        console.error("Register Error:", error);
        return NextResponse.json({ error: "Internal Error" }, { status: 500 });
    }
}
