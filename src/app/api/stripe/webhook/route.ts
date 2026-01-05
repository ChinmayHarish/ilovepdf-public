import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { stripe } from "@/lib/stripe";
import { db } from "@/lib/db";
import Stripe from "stripe";

export async function POST(req: NextRequest) {
    const body = await req.text();
    const signature = (await headers()).get("stripe-signature") as string;

    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET!
        );
    } catch (error: any) {
        console.error("[STRIPE_WEBHOOK_ERROR] Signature verification failed", error.message);
        return new NextResponse(`Webhook Error: ${error.message}`, { status: 400 });
    }

    const session = event.data.object as Stripe.Checkout.Session;

    try {
        if (event.type === "checkout.session.completed") {
            const userId = session.metadata?.userId;

            if (userId) {
                console.log(`[STRIPE_WEBHOOK] Upgrading user ${userId} to PRO`);
                await db.user.update({
                    where: { id: userId },
                    data: {
                        plan: "PRO",
                        // Optionally store stripe customer ID here if you added fields to schema
                        // but sticking to plan update as per request "enable payment"
                    },
                });
            } else {
                console.warn("[STRIPE_WEBHOOK] No userId in metadata for session", session.id);
            }
        }

        // Handle invoice.payment_succeeded to extend subscription if needed
        // For now, basic flow assumes PRO lifetime or monthly manual handling without complex subscription logic

    } catch (error) {
        console.error("[STRIPE_WEBHOOK_HANDLER_ERROR]", error);
        return new NextResponse("Webhook handler failed", { status: 500 });
    }

    return new NextResponse(null, { status: 200 });
}
