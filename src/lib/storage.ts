import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
  CreateBucketCommand,
} from "@aws-sdk/client-s3";
import { promises as fs } from "fs";
import path from "path";

const S3_BUCKET = process.env.S3_BUCKET || "commission-portal";
const LOCAL_FALLBACK_DIR = path.join(process.cwd(), ".local_storage");

function getS3Client() {
  return new S3Client({
    region: process.env.S3_REGION || "us-east-1",
    endpoint: process.env.S3_ENDPOINT || "http://localhost:9000",
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY || "minioadmin",
      secretAccessKey: process.env.S3_SECRET_KEY || "minioadmin_secret",
    },
  });
}

export async function uploadObject(
  key: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  try {
    const client = getS3Client();
    try {
      await client.send(
        new PutObjectCommand({
          Bucket: S3_BUCKET,
          Key: key,
          Body: body,
          ContentType: contentType,
        })
      );
    } catch {
      await client.send(new CreateBucketCommand({ Bucket: S3_BUCKET })).catch(() => {});
      await client.send(
        new PutObjectCommand({
          Bucket: S3_BUCKET,
          Key: key,
          Body: body,
          ContentType: contentType,
        })
      );
    }
    return key;
  } catch {
    const fullPath = path.join(LOCAL_FALLBACK_DIR, key);
    await fs.mkdir(path.dirname(fullPath), { recursive: true });
    await fs.writeFile(fullPath, body);
    return key;
  }
}

export async function downloadObject(key: string): Promise<Buffer | null> {
  try {
    const client = getS3Client();
    const res = await client.send(
      new GetObjectCommand({
        Bucket: S3_BUCKET,
        Key: key,
      })
    );
    if (!res.Body) return null;
    const chunks: Uint8Array[] = [];
    for await (const chunk of res.Body as AsyncIterable<Uint8Array>) {
      chunks.push(chunk);
    }
    return Buffer.concat(chunks);
  } catch {
    try {
      const fullPath = path.join(LOCAL_FALLBACK_DIR, key);
      return await fs.readFile(fullPath);
    } catch {
      return null;
    }
  }
}

export async function deleteObject(key: string): Promise<void> {
  try {
    const client = getS3Client();
    await client.send(
      new DeleteObjectCommand({
        Bucket: S3_BUCKET,
        Key: key,
      })
    );
  } catch {
    try {
      const fullPath = path.join(LOCAL_FALLBACK_DIR, key);
      await fs.unlink(fullPath);
    } catch {
      // ignore if already absent
    }
  }
}
