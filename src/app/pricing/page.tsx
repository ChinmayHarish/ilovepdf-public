"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function PricingPage() {
    const { data: session, status } = useSession();
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);

    const handleUpgrade = async () => {
        if (status === "loading") {
            toast.message("Checking session...");
            return;
        }

        if (status === "unauthenticated" || !session) {
            router.push("/login?callbackUrl=/pricing");
            return;
        }

        setIsLoading(true);
        try {
            console.log("Initiating Checkout...");
            const response = await fetch("/api/stripe/checkout", {
                method: "POST",
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                console.error("Checkout API failed:", errorData);
                toast.error(errorData.error || `Checkout Error: ${response.status}`);
                return;
            }

            const data = await response.json();
            console.log("Checkout Response:", data);

            if (data.url) {
                window.location.href = data.url;
            } else {
                console.error("No URL in response:", data);
                toast.error("Failed to start checkout: No URL received");
            }
        } catch (error) {
            console.error("HandleUpgrade Error:", error);
            toast.error("Something went wrong during checkout init");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 py-20 px-4">
            <div className="max-w-4xl mx-auto text-center mb-16">
                <h1 className="text-4xl font-bold text-gray-900 mb-4">Simple, Transparent Pricing</h1>
                <p className="text-xl text-gray-600">Choose the plan that's right for you</p>
            </div>

            <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-8">
                {/* Free Plan */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                    <h3 className="text-2xl font-semibold text-gray-900 mb-2">Free</h3>
                    <p className="text-gray-500 mb-6">For occasional tasks</p>
                    <div className="text-5xl font-bold text-gray-900 mb-8">$0<span className="text-lg font-normal text-gray-500">/mo</span></div>

                    <ul className="space-y-4 mb-8">
                        <li className="flex items-center text-gray-600">
                            <Check className="h-5 w-5 text-green-500 mr-3" />
                            All PDF Tools
                        </li>
                        <li className="flex items-center text-gray-600">
                            <Check className="h-5 w-5 text-green-500 mr-3" />
                            Up to 2 files per merge
                        </li>
                        <li className="flex items-center text-gray-600">
                            <Check className="h-5 w-5 text-green-500 mr-3" />
                            Max 10MB per file
                        </li>
                        <li className="flex items-center text-gray-600">
                            <Check className="h-5 w-5 text-green-500 mr-3" />
                            5 Tasks per day
                        </li>
                        <li className="flex items-center text-gray-400">
                            <X className="h-5 w-5 mr-3" />
                            Priority Support
                        </li>
                    </ul>

                    <Button variant="outline" className="w-full h-12 text-lg" disabled>
                        Current Plan
                    </Button>
                </div>

                {/* Pro Plan */}
                <div className="bg-white rounded-2xl shadow-xl border-2 border-primary p-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 bg-primary text-white text-xs font-bold px-3 py-1 rounded-bl-lg">
                        POPULAR
                    </div>
                    <h3 className="text-2xl font-semibold text-gray-900 mb-2">Pro</h3>
                    <p className="text-gray-500 mb-6">For power users</p>
                    <div className="text-5xl font-bold text-gray-900 mb-8">$9<span className="text-lg font-normal text-gray-500">/mo</span></div>

                    <ul className="space-y-4 mb-8">
                        <li className="flex items-center text-gray-900">
                            <Check className="h-5 w-5 text-primary mr-3" />
                            Unlimited PDF Tools
                        </li>
                        <li className="flex items-center text-gray-900">
                            <Check className="h-5 w-5 text-primary mr-3" />
                            Up to 50 files per merge
                        </li>
                        <li className="flex items-center text-gray-900">
                            <Check className="h-5 w-5 text-primary mr-3" />
                            Max 100MB per file
                        </li>
                        <li className="flex items-center text-gray-900">
                            <Check className="h-5 w-5 text-primary mr-3" />
                            High Speed Processing
                        </li>
                        <li className="flex items-center text-gray-900">
                            <Check className="h-5 w-5 text-primary mr-3" />
                            Priority Support
                        </li>
                    </ul>

                    <Button
                        variant="primary"
                        className="w-full h-12 text-lg"
                        onClick={handleUpgrade}
                        isLoading={isLoading}
                    >
                        Upgrade to Pro
                    </Button>
                </div>

                {/* Business Plan */}
                <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">
                    <h3 className="text-2xl font-semibold text-gray-900 mb-2">Business</h3>
                    <p className="text-gray-500 mb-6">For teams & API access</p>
                    <div className="text-5xl font-bold text-gray-900 mb-8">Custom<span className="text-lg font-normal text-gray-500"></span></div>

                    <ul className="space-y-4 mb-8">
                        <li className="flex items-center text-gray-600">
                            <Check className="h-5 w-5 text-green-500 mr-3" />
                            Everything in Pro
                        </li>
                        <li className="flex items-center text-gray-600">
                            <Check className="h-5 w-5 text-green-500 mr-3" />
                            Team Management
                        </li>
                        <li className="flex items-center text-gray-600">
                            <Check className="h-5 w-5 text-green-500 mr-3" />
                            API Access
                        </li>
                        <li className="flex items-center text-gray-600">
                            <Check className="h-5 w-5 text-green-500 mr-3" />
                            Dedicated Support
                        </li>
                        <li className="flex items-center text-gray-600">
                            <Check className="h-5 w-5 text-green-500 mr-3" />
                            SSO Integration
                        </li>
                    </ul>

                    <Button variant="outline" className="w-full h-12 text-lg" onClick={() => router.push('/business')}>
                        Contact Sales
                    </Button>
                </div>
            </div>
        </div>
    );
}
