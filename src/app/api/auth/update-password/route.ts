import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { ChangePasswordSchema } from "@/lib/schemas";
import bcrypt from "bcryptjs";

export async function POST(req: NextRequest) {
    try {
        const session = await auth();

        if (!session?.user?.email) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const body = await req.json();
        const validated = ChangePasswordSchema.safeParse(body);

        if (!validated.success) {
            return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
        }

        const { currentPassword, newPassword } = validated.data;

        // Fetch user to get current password hash
        const user = await db.user.findUnique({
            where: { email: session.user.email }
        });

        if (!user || !user.password) {
            return NextResponse.json({ error: "User not found or using OAuth" }, { status: 404 });
        }

        // Verify current password
        const passwordsMatch = await bcrypt.compare(currentPassword, user.password);

        if (!passwordsMatch) {
            return NextResponse.json({ error: "Incorrect current password" }, { status: 400 });
        }

        // Hash new password
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // Update user
        await db.user.update({
            where: { id: user.id },
            data: {
                password: hashedPassword
            }
        });

        return NextResponse.json({ success: true, message: "Password updated successfully" });

    } catch (error) {
        console.error("[UPDATE_PASSWORD]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
