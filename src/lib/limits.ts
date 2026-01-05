import { db } from "@/lib/db";

export const PRO_LIMITS = {
    maxFileSize: 100 * 1024 * 1024, // 100MB
    maxFiles: 50,
    dailyLimit: 1000,
};

export const FREE_LIMITS = {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    maxFiles: 2,
    dailyLimit: 5,
};

export async function getUserPlan(userId: string) {
    const user = await db.user.findUnique({
        where: { id: userId },
        select: { plan: true },
    });
    return user?.plan || "FREE";
}

export async function checkLimit(userId: string, type: "FILE_SIZE" | "FILE_COUNT" | "DAILY_LIMIT", value: number = 1) {
    const plan = await getUserPlan(userId);
    const limits = plan === "PRO" ? PRO_LIMITS : FREE_LIMITS;

    if (type === "FILE_SIZE" && value > limits.maxFileSize) {
        return { allowed: false, error: `File size exceeds ${limits.maxFileSize / 1024 / 1024}MB limit. Upgrade to PRO.` };
    }

    if (type === "FILE_COUNT" && value > limits.maxFiles) {
        return { allowed: false, error: `You can only process ${limits.maxFiles} files at once. Upgrade to PRO.` };
    }

    if (type === "DAILY_LIMIT") {
        const usage = await db.userUsage.findUnique({ where: { userId } });
        // Reset if date changed (naive implementation)
        const today = new Date();
        const lastReset = usage?.lastReset ? new Date(usage.lastReset) : new Date(0);
        const isSameDay = today.getDate() === lastReset.getDate() && today.getMonth() === lastReset.getMonth();

        const count = isSameDay ? (usage?.actionCount || 0) : 0;

        if (count + value > limits.dailyLimit) {
            return { allowed: false, error: `Daily limit reached (${limits.dailyLimit} tasks). Upgrade to PRO.` };
        }
    }

    return { allowed: true };
}

export async function incrementUsage(userId: string) {
    const today = new Date();
    const usage = await db.userUsage.findUnique({ where: { userId } });

    // Check if reset needed
    const lastReset = usage?.lastReset ? new Date(usage.lastReset) : new Date(0);
    const isSameDay = today.getDate() === lastReset.getDate() && today.getMonth() === lastReset.getMonth();

    if (usage) {
        await db.userUsage.update({
            where: { userId },
            data: {
                actionCount: isSameDay ? { increment: 1 } : 1,
                lastReset: isSameDay ? usage.lastReset : today,
            }
        });
    } else {
        await db.userUsage.create({
            data: {
                userId,
                actionCount: 1,
                lastReset: today
            }
        });
    }
}
