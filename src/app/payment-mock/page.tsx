"use client";

import React, { useState, Suspense } from "react";
import { Button } from "@/components/ui/Button";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle, CreditCard, Lock } from "lucide-react";
import { toast } from "sonner";

function MockPaymentContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [isProcessing, setIsProcessing] = useState(false);

    // Get userId passed from the checkout API redirect
    const userId = searchParams.get("userId");

    const handleMockPayment = async () => {
        setIsProcessing(true);

        // Simulate network delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        // Call the webhook manually or a strictly defined upgrade function
        // We can reuse the webhook logic by just hitting it
        try {
            const res = await fetch(`/api/stripe/webhook?mock_success=true&userId=${userId}`);

            if (res.ok) {
                toast.success("Payment Successful! Upgrading account...");
                setTimeout(() => {
                    router.push("/?upgraded=true");
                }, 1000);
            } else {
                toast.error("Payment failed");
                setIsProcessing(false);
            }
        } catch (error) {
            toast.error("Network error");
            setIsProcessing(false);
        }
    };

    return (
        <div className="bg-white max-w-md w-full rounded-xl shadow-lg overflow-hidden border border-gray-200">
            {/* Header */}
            <div className="bg-[#635BFF] p-6 text-white text-center">
                <div className="flex justify-center mb-4">
                    <CreditCard className="h-12 w-12" />
                </div>
                <h1 className="text-xl font-semibold">Stripe (Test Mode)</h1>
                <p className="text-blue-100 text-sm">IlovePDF Pro Subscription</p>
                <div className="mt-4 text-3xl font-bold">$9.99</div>
            </div>

            {/* Body */}
            <div className="p-6 space-y-6">
                <div className="bg-yellow-50 border border-yellow-200 rounded-md p-4 text-sm text-yellow-800">
                    <strong>Test Environment:</strong> This is a mock payment page because no Stripe keys were detected. No real money will be charged.
                </div>

                <div className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 uppercase">Card Information</label>
                        <div className="flex items-center border border-gray-300 rounded p-3 bg-gray-50 text-gray-400 cursor-not-allowed">
                            <CreditCard className="h-4 w-4 mr-2" />
                            <span>4242 4242 4242 4242</span>
                        </div>
                    </div>
                </div>

                <Button
                    variant="primary"
                    fullWidth
                    size="lg"
                    onClick={handleMockPayment}
                    isLoading={isProcessing}
                    className="bg-[#635BFF] hover:bg-[#5851E3]"
                >
                    {isProcessing ? "Processing..." : "Pay $9.99"}
                </Button>

                <div className="flex items-center justify-center text-gray-400 text-xs gap-1">
                    <Lock className="h-3 w-3" />
                    <span>Secure Connection (Simulated)</span>
                </div>
            </div>
        </div>
    );
}

export default function MockPaymentPage() {
    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
            <Suspense fallback={<div>Loading payment terminal...</div>}>
                <MockPaymentContent />
            </Suspense>
        </div>
    );
}
