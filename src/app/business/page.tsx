"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/Button";
import { toast } from "sonner";
import { CheckCircle2 } from "lucide-react";

export default function BusinessPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [formData, setFormData] = useState({
        email: "",
        companyName: ""
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const res = await fetch("/api/business/contact", {
                method: "POST",
                body: JSON.stringify(formData),
                headers: { "Content-Type": "application/json" }
            });

            if (!res.ok) throw new Error("Failed to submit");

            setIsSuccess(true);
            toast.success("Request sent successfully!");

        } catch (error) {
            toast.error("Failed to send request. Please try again.");
        } finally {
            setIsLoading(false);
        }
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-gray-50 py-20 px-4 flex items-center justify-center">
                <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-200 max-w-xl w-full text-center">
                    <div className="flex justify-center mb-6">
                        <CheckCircle2 className="h-16 w-16 text-green-500" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 mb-4">Request Received!</h2>
                    <p className="text-lg text-gray-600 mb-8">
                        Thank you for your interest. Our sales team has received your information and will contact you at <strong>{formData.email}</strong> shortly.
                    </p>
                    <Button variant="outline" onClick={() => window.location.href = "/"}>
                        Back to Home
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-20 px-4">
            <div className="max-w-4xl mx-auto text-center">
                <h1 className="text-4xl font-bold text-gray-900 mb-6">Business Solutions</h1>
                <p className="text-xl text-gray-600 mb-8">
                    Empower your team with secure, reliable, and scalable PDF tools.
                    Contact our sales team for custom pricing and dedicated support.
                </p>
                <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-200 max-w-xl mx-auto">
                    <h2 className="text-2xl font-semibold mb-4">Contact Sales</h2>
                    <form className="space-y-4 text-left" onSubmit={handleSubmit}>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Work Email</label>
                            <input
                                type="email"
                                required
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm p-2 border"
                                placeholder="you@company.com"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Company Name</label>
                            <input
                                type="text"
                                required
                                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-red-500 focus:ring-red-500 sm:text-sm p-2 border"
                                value={formData.companyName}
                                onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                            />
                        </div>
                        <Button variant="primary" className="w-full" type="submit" isLoading={isLoading}>
                            Request Demo
                        </Button>
                    </form>
                </div>
            </div>
        </div>
    );
}
