import Stripe from "stripe";

// Use a dummy key if the real one is missing (during build time)
const stripeSecretKey = process.env.STRIPE_SECRET_KEY || "sk_test_51SgO89I4L1CDnSWo_BUILD_TIME_PLACEHOLDER";

export const stripe = new Stripe(stripeSecretKey, {
    apiVersion: "2025-12-15.clover" as any,
    typescript: true,
});
