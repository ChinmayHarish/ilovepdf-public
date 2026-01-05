import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

const ContactSchema = z.object({
    email: z.string().email(),
    companyName: z.string().min(1),
});

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const validated = ContactSchema.safeParse(body);

        if (!validated.success) {
            return NextResponse.json({ error: "Invalid fields" }, { status: 400 });
        }

        const { email, companyName } = validated.data;

        // In a real app, save to DB or send email to sales team
        // For now, we just log it as requested "stored somewhere"
        console.log("--------------------------------------------------");
        console.log("       NEW BUSINESS LEAD RECEIVED");
        console.log("--------------------------------------------------");
        console.log("Email:", email);
        console.log("Company:", companyName);
        console.log("Timestamp:", new Date().toISOString());
        console.log("--------------------------------------------------");

        return NextResponse.json({ success: true, message: "Request received" });

    } catch (error) {
        console.error("Contact Error:", error);
        return NextResponse.json({ error: "Internal Error" }, { status: 500 });
    }
}
