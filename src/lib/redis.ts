import Redis from 'ioredis';

const REDIS_URL = process.env.REDIS_URL || 'redis://localhost:6379';

// Singleton for Redis connection
let redis: Redis;

export function getRedis() {
    if (!redis) {
        redis = new Redis(REDIS_URL, {
            maxRetriesPerRequest: null // Required for BullMQ
        });
    }
    return redis;
}
