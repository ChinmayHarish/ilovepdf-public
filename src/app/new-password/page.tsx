"use client";

import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { toast } from "sonner";
import { newPassword } from "@/actions/reset-password";
import { useSearchParams } from "next/navigation";

const NewPasswordSchema = z.object({
    password: z.string().min(6, "Minimum 6 characters"),
});

// Suspense boundary for useSearchParams
function NewPasswordForm() {
    const searchParams = useSearchParams();
    const token = searchParams.get("token");
    const [isPending, startTransition] = React.useTransition();

    const form = useForm<z.infer<typeof NewPasswordSchema>>({
        resolver: zodResolver(NewPasswordSchema),
        defaultValues: {
            password: "",
        },
    });

    const onSubmit = (values: z.infer<typeof NewPasswordSchema>) => {
        startTransition(() => {
            newPassword({ password: values.password, token }).then((data) => {
                if (data?.error) {
                    toast.error(data.error);
                }
                if (data?.success) {
                    toast.success(data.success);
                }
            });
        });
    };

    return (
        <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle className="text-2xl text-center">Enter New Password</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">New Password</label>
                        <Input
                            {...form.register("password")}
                            type="password"
                            placeholder="******"
                            disabled={isPending}
                        />
                        {form.formState.errors.password && (
                            <p className="text-sm text-red-500">{form.formState.errors.password.message}</p>
                        )}
                    </div>
                    <Button type="submit" className="w-full" isLoading={isPending}>
                        Reset Password
                    </Button>
                </form>
            </CardContent>
        </Card>
    );
}

export default function NewPasswordPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
            <React.Suspense fallback={<div>Loading...</div>}>
                <NewPasswordForm />
            </React.Suspense>
        </div>
    );
}
