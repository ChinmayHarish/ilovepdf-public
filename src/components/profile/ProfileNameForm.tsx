"use client"

import * as React from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { UpdateProfileSchema } from "@/lib/schemas"
import { z } from "zod"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { toast } from "sonner"
import { useRouter } from "next/navigation"
import { useSession } from "next-auth/react"

type FormValues = z.infer<typeof UpdateProfileSchema>

interface ProfileNameFormProps {
    initialName: string
}

export function ProfileNameForm({ initialName }: ProfileNameFormProps) {
    const [isEditing, setIsEditing] = React.useState(false)
    const [isLoading, setIsLoading] = React.useState(false)
    const router = useRouter()
    const { update } = useSession()

    const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
        resolver: zodResolver(UpdateProfileSchema),
        defaultValues: {
            name: initialName,
        }
    })

    const onSubmit = async (data: FormValues) => {
        setIsLoading(true)
        try {
            const res = await fetch("/api/user/update", {
                method: "PATCH",
                body: JSON.stringify(data),
                headers: { "Content-Type": "application/json" }
            })

            const result = await res.json()

            if (!res.ok) {
                toast.error(result.error || "Failed to update profile")
                return
            }

            toast.success("Profile updated successfully")
            await update({ name: data.name })
            setIsEditing(false)
            router.refresh() // Refresh server component to update visible name

        } catch (error) {
            toast.error("Something went wrong.")
        } finally {
            setIsLoading(false)
        }
    }

    if (!isEditing) {
        return (
            <div className="flex flex-col gap-1">
                <span className="text-sm font-medium text-gray-500">Name</span>
                <div className="flex items-center gap-4">
                    <span className="text-lg font-bold">{initialName}</span>
                    <Button variant="outline" size="sm" onClick={() => setIsEditing(true)}>
                        Edit
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-2">
            <span className="text-sm font-medium text-gray-500">Name</span>
            <div className="flex items-center gap-2 max-w-sm">
                <Input
                    {...register("name")}
                    placeholder="Your Name"
                    error={errors.name?.message}
                />
            </div>
            <div className="flex gap-2">
                <Button type="submit" size="sm" isLoading={isLoading}>Save</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setIsEditing(false)}>Cancel</Button>
            </div>
        </form>
    )
}
