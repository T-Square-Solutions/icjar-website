import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { put, del } from "@vercel/blob";

const UPLOAD_DIR = path.join(process.cwd(), "storage", "uploads");
const MAX_FILE_SIZE = 15 * 1024 * 1024; // 15 MB
const MAX_VIDEO_SIZE = 50 * 1024 * 1024; // 50 MB

const ALLOWED_MIME_TYPES: Record<string, string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
  "application/pdf": [".pdf"],
};

const ALLOWED_VIDEO_MIME_TYPES: Record<string, string[]> = {
  "video/mp4": [".mp4"],
  "video/webm": [".webm"],
};

export interface SavedFileResult {
  fileUrl: string;
  fileName: string;
  storedName: string;
  fileType: string;
  fileSize: number;
}

export async function ensureUploadDir(): Promise<void> {
  await fs.mkdir(UPLOAD_DIR, { recursive: true });
}

export function getUploadFilePath(storedName: string): string {
  const safeName = path.basename(storedName);
  return path.join(UPLOAD_DIR, safeName);
}

function validateMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;
  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47;
  }
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  if (mimeType === "image/webp") {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "video/mp4") {
    return buffer.length >= 8 && buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }
  if (mimeType === "video/webm") {
    return (
      buffer[0] === 0x1a &&
      buffer[1] === 0x45 &&
      buffer[2] === 0xdf &&
      buffer[3] === 0xa3
    );
  }
  return false;
}

export async function saveUploadedFile(
  file: File,
  options?: { allowPdf?: boolean; allowVideo?: boolean }
): Promise<SavedFileResult> {
  const allowPdf = options?.allowPdf ?? true;
  const allowVideo = options?.allowVideo ?? false;

  if (!file || file.size === 0) {
    throw new Error("No file provided or file is empty.");
  }

  const mimeType = file.type.toLowerCase();
  const isVideo = Boolean(ALLOWED_VIDEO_MIME_TYPES[mimeType]);
  const sizeLimit = isVideo ? MAX_VIDEO_SIZE : MAX_FILE_SIZE;

  if (file.size > sizeLimit) {
    throw new Error(
      isVideo
        ? "Video exceeds the 50 MB maximum upload limit."
        : "File exceeds the 15 MB maximum upload limit."
    );
  }

  const allowedExts =
    ALLOWED_MIME_TYPES[mimeType] || (allowVideo ? ALLOWED_VIDEO_MIME_TYPES[mimeType] : undefined);
  if (!allowedExts || (!allowPdf && mimeType === "application/pdf")) {
    throw new Error(
      allowVideo
        ? "Invalid file type. Only JPG, PNG, WEBP, MP4, and WEBM files are allowed."
        : allowPdf
          ? "Invalid file type. Only JPG, JPEG, PNG, WEBP, and PDF files are allowed."
          : "Invalid file type. Only JPG, JPEG, PNG, and WEBP images are allowed."
    );
  }

  const originalExt = path.extname(file.name).toLowerCase();
  const ext = allowedExts.includes(originalExt) ? originalExt : allowedExts[0];

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!validateMagicBytes(buffer, mimeType)) {
    throw new Error("File contents do not match the declared file type.");
  }

  const uniqueId = crypto.randomBytes(10).toString("hex");
  const safeBase = path
    .basename(file.name, path.extname(file.name))
    .replace(/[^a-zA-Z0-9_-]/g, "-")
    .slice(0, 40) || "file";
  const storedName = `${Date.now()}-${uniqueId}-${safeBase}${ext}`;

  // Use Vercel Blob in production when BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID (OIDC) is configured
  const useVercelBlob = Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID
  );
  if (useVercelBlob) {
    const blob = await put(`uploads/${storedName}`, buffer, {
      access: "public",
      contentType: mimeType,
    });
    return {
      fileUrl: blob.url,
      fileName: file.name,
      storedName,
      fileType: mimeType,
      fileSize: file.size,
    };
  }

  if (process.env.VERCEL) {
    throw new Error(
      "File storage is not configured on Vercel. Create a Blob Store in Vercel Dashboard -> Storage and connect it to this project, then redeploy."
    );
  }

  // Fallback to local disk for local development
  await ensureUploadDir();
  const fullPath = getUploadFilePath(storedName);
  await fs.writeFile(fullPath, buffer);

  return {
    fileUrl: `/api/files/${storedName}`,
    fileName: file.name,
    storedName,
    fileType: mimeType,
    fileSize: file.size,
  };
}

export async function deleteUploadedFile(fileUrl: string | null | undefined): Promise<void> {
  if (!fileUrl) return;
  const useVercelBlob = Boolean(
    process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID
  );
  if (fileUrl.startsWith("http") && useVercelBlob) {
    try {
      await del(fileUrl);
    } catch {
      // Ignore if already deleted
    }
    return;
  }
  if (!fileUrl.startsWith("/api/files/")) return;
  const storedName = path.basename(fileUrl);
  const fullPath = getUploadFilePath(storedName);
  try {
    await fs.unlink(fullPath);
  } catch {
    // Ignore if already deleted
  }
}

