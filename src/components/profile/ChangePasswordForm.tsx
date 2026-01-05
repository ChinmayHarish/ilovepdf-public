"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { ChangePasswordSchema } from "@/lib/schemas"
import { z } from "zod"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card"
import { toast } from "sonner"
import { useRouter } from "next/navigation"

type FormValues = z.infer<typeof ChangePasswordSchema>

export function ChangePasswordForm() {
    const [isLoading, setIsLoading] = React.useState(false)
    const router = useRouter()

    const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
        resolver: zodResolver(ChangePasswordSchema)
    })

    const onSubmit = async (data: FormValues) => {
        setIsLoading(true)
        try {
            const res = await fetch("/api/auth/update-password", {
                method: "POST",
                body: JSON.stringify(data),
                headers: { "Content-Type": "application/json" }
            })

            const result = await res.json()

            if (!res.ok) {
                toast.error(result.error || "Failed to update password")
                return
            }

            toast.success("Password updated successfully")
            reset()
            router.refresh()

        } catch (error) {
            toast.error("Something went wrong.")
        } finally {
            setIsLoading(false)
        }
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Security</CardTitle>
            </CardHeader>
            <CardContent>
                <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">Current Password</label>
                        <Input
                            {...register("currentPassword")}
                            type="password"
                            placeholder="••••••••"
                            error={errors.currentPassword?.message}
                        />
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">New Password</label>
                            <Input
                                {...register("newPassword")}
                                type="password"
                                placeholder="••••••••"
                                error={errors.newPassword?.message}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Confirm New Password</label>
                            <Input
                                {...register("confirmPassword")}
                                type="password"
                                placeholder="••••••••"
                                error={errors.confirmPassword?.message}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <Button type="submit" isLoading={isLoading}>
                            Change Password
                        </Button>
                    </div>
                </form>
            </CardContent>
        </Card>
    )
}
