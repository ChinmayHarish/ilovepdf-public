import { auth, signOut } from "@/auth";
import { db } from "@/lib/db";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { redirect } from "next/navigation";
import { ChangePasswordForm } from "@/components/profile/ChangePasswordForm";
import { ProfileNameForm } from "@/components/profile/ProfileNameForm";

export default async function ProfilePage() {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    const user = await db.user.findUnique({
        where: { id: session.user.id }
    });

    return (
        <div className="container mx-auto py-20 max-w-2xl px-4 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle>My Profile</CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                    <ProfileNameForm initialName={user?.name || session.user.name || ""} />
                    <div className="flex flex-col gap-1">
                        <span className="text-sm font-medium text-gray-500">Email</span>
                        <span className="text-lg">{session.user.email}</span>
                    </div>

                    <div className="pt-6 border-t">
                        <form action={async () => {
                            "use server"
                            await signOut();
                        }}>
                            <Button variant="ghost" className="text-red-500 hover:text-red-600 hover:bg-red-50">
                                Logout
                            </Button>
                        </form>
                    </div>
                </CardContent>
            </Card>

            <ChangePasswordForm />
        </div>
    )
}
