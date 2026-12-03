import { Worker } from "bullmq";
import { createRedisConnection } from "../lib/redis";
import { prisma } from "../lib/prisma";

console.log("Starting Commission Portal BullMQ Worker...");

const worker = new Worker(
  "data-ingestion",
  async (job) => {
    console.log(`Processing job ${job.id} (${job.name})...`);
    if (job.name === "ingest-batch") {
      const { batchId } = job.data as { batchId: string };
      const batch = await prisma.dataBatch.findUnique({ where: { id: batchId } });
      if (!batch) return;
      await prisma.auditLog.create({
        data: {
          action: "WORKER_INGEST_BATCH",
          entity: "DataBatch",
          entityId: batch.id,
          details: { datasetType: batch.datasetType, rowCount: batch.rowCount },
        },
      });
    }
  },
  {
    connection: createRedisConnection() as unknown as import("bullmq").ConnectionOptions,
  }
);

worker.on("completed", (job) => {
  console.log(`Job ${job.id} completed.`);
});

worker.on("failed", (job, err) => {
  console.error(`Job ${job?.id} failed:`, err);
});
