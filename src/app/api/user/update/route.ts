import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { UpdateProfileSchema } from "@/lib/schemas";

export async function PATCH(req: NextRequest) {
    try {
        const session = await auth();

        if (!session || !session.user || !session.user.id) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const body = await req.json();
        const validatedFields = UpdateProfileSchema.safeParse(body);

        if (!validatedFields.success) {
            return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
        }

        const { name } = validatedFields.data;

        await db.user.update({
            where: { id: session.user.id },
            data: { name },
        });

        return NextResponse.json({ success: true });

    } catch (error) {
        console.error("[USER_UPDATE_ERROR]", error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
