import { Queue } from "bullmq";
import IORedis from "ioredis";

const REDIS_URL = process.env.REDIS_URL || "redis://localhost:6379";

export function createRedisConnection() {
  return new IORedis(REDIS_URL, {
    maxRetriesPerRequest: null,
    lazyConnect: true,
  });
}

let ingestionQueue: Queue | null = null;

export function getIngestionQueue() {
  if (!ingestionQueue) {
    ingestionQueue = new Queue("data-ingestion", {
      connection: createRedisConnection() as unknown as import("bullmq").ConnectionOptions,
    });
  }
  return ingestionQueue;
}
