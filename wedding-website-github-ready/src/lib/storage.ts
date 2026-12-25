import { mkdir, unlink, writeFile, stat } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "image/heic",
  "image/heif",
]);

const IMAGE_EXTENSIONS = new Set([
  ".jpg",
  ".jpeg",
  ".png",
  ".webp",
  ".gif",
  ".avif",
  ".heic",
  ".heif",
]);

const ALLOWED_AUDIO_TYPES = new Set([
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/ogg",
  "audio/mp4",
  "audio/x-m4a",
]);

const ALLOWED_VIDEO_AUDIO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "video/x-m4v",
  "video/x-matroska",
]);

const VIDEO_EXTENSIONS = new Set([".mp4", ".webm", ".mov", ".m4v", ".mkv"]);

const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
const MAX_AUDIO_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

const EXT_MAP: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
  "image/avif": ".avif",
  "image/heic": ".heic",
  "image/heif": ".heif",
  "audio/mpeg": ".mp3",
  "audio/mp3": ".mp3",
  "audio/wav": ".wav",
  "audio/ogg": ".ogg",
  "audio/mp4": ".m4a",
  "audio/x-m4a": ".m4a",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
  "video/quicktime": ".mov",
  "video/x-m4v": ".m4v",
  "video/x-matroska": ".mkv",
};

const MIME_BY_EXT: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".heic": "image/heic",
  ".heif": "image/heif",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".ogg": "audio/ogg",
  ".m4a": "audio/mp4",
};

export interface StoredFileResult {
  url: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  convertedFromVideo?: boolean;
}

function isVideoFile(file: File): boolean {
  const mime = (file.type || "").toLowerCase();
  const ext = path.extname(file.name || "").toLowerCase();
  return ALLOWED_VIDEO_AUDIO_TYPES.has(mime) || VIDEO_EXTENSIONS.has(ext);
}

/**
 * Storage abstraction layer.
 * - Accepts images by MIME type OR file extension (better mobile browser support).
 * - Uses local disk (`public/uploads`) in local dev.
 * - On Vercel / read-only filesystems, automatically falls back to base64 data URLs
 *   so photo uploads always work smoothly on mobile and laptop.
 */
export async function saveUploadedFile(
  file: File,
  folder: "images" | "audio"
): Promise<StoredFileResult> {
  const mime = (file.type || "").toLowerCase();
  const extLower = path.extname(file.name || "").toLowerCase();

  if (folder === "images") {
    const isValidImage =
      ALLOWED_IMAGE_TYPES.has(mime) || IMAGE_EXTENSIONS.has(extLower);
    if (!isValidImage) {
      throw new Error(
        "Unsupported image format. Please choose a JPG, PNG, WebP, GIF, or HEIC photo."
      );
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Image exceeds the 10 MB limit.");
    }
  } else {
    const isVid = isVideoFile(file);
    const isAud =
      ALLOWED_AUDIO_TYPES.has(mime) ||
      [".mp3", ".wav", ".ogg", ".m4a"].includes(extLower);

    if (!isAud && !isVid) {
      throw new Error(
        "Unsupported file format. Upload MP3, WAV, OGG, M4A, or an MP4/MOV/WebM video."
      );
    }
    if (isVid && file.size > MAX_VIDEO_BYTES) {
      throw new Error("Video file exceeds the 50 MB limit.");
    }
    if (!isVid && file.size > MAX_AUDIO_BYTES) {
      throw new Error("Audio file exceeds the 20 MB limit.");
    }
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const resolvedMime =
    (mime && mime !== "application/octet-stream" ? mime : "") ||
    MIME_BY_EXT[extLower] ||
    (folder === "images" ? "image/jpeg" : "audio/mpeg");

  // Vercel serverless filesystem is read-only — return base64 data URL directly.
  if (process.env.VERCEL === "1") {
    if (folder === "audio" && isVideoFile(file)) {
      throw new Error(
        "Video-to-MP3 conversion requires a local server with ffmpeg. Please upload an MP3 audio file directly on Vercel."
      );
    }
    const base64 = bytes.toString("base64");
    return {
      url: `data:${resolvedMime};base64,${base64}`,
      originalName: file.name,
      mimeType: resolvedMime,
      sizeBytes: file.size,
    };
  }

  try {
    const dir = path.join(process.cwd(), "public", "uploads", folder);
    await mkdir(dir, { recursive: true });

    const id = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}`;

    // Convert video (MP4/MOV/WebM/etc.) into MP3 song when uploading to audio folder
    if (folder === "audio" && isVideoFile(file)) {
      const inputExt = EXT_MAP[mime] || extLower || ".mp4";
      const tempInputPath = path.join(dir, `${id}-src${inputExt}`);
      const outputFilename = `${id}.mp3`;
      const outputPath = path.join(dir, outputFilename);

      await writeFile(tempInputPath, bytes);
      try {
        await execFileAsync("ffmpeg", [
          "-y",
          "-i",
          tempInputPath,
          "-vn",
          "-acodec",
          "libmp3lame",
          "-q:a",
          "2",
          outputPath,
        ]);

        const info = await stat(outputPath);
        if (info.size === 0) {
          throw new Error("Converted audio is empty.");
        }

        return {
          url: `/uploads/audio/${outputFilename}`,
          originalName: file.name,
          mimeType: "audio/mpeg",
          sizeBytes: info.size,
          convertedFromVideo: true,
        };
      } catch (err) {
        await unlink(outputPath).catch(() => {});
        const details = err instanceof Error ? err.message : "";
        if (
          details.includes("does not contain any stream") ||
          details.includes("Output file is empty")
        ) {
          throw new Error("This video does not contain an audio track to convert.");
        }
        throw new Error(
          "Could not convert video to MP3. Make sure ffmpeg is installed and the video has audio."
        );
      } finally {
        await unlink(tempInputPath).catch(() => {});
      }
    }

    const ext =
      EXT_MAP[resolvedMime] || extLower || (folder === "images" ? ".jpg" : ".mp3");
    const filename = `${id}${ext}`;
    await writeFile(path.join(dir, filename), bytes);

    return {
      url: `/uploads/${folder}/${filename}`,
      originalName: file.name,
      mimeType: resolvedMime,
      sizeBytes: file.size,
    };
  } catch (err) {
    // Graceful fallback if filesystem is read-only or unavailable
    if (folder === "images") {
      const base64 = bytes.toString("base64");
      return {
        url: `data:${resolvedMime};base64,${base64}`,
        originalName: file.name,
        mimeType: resolvedMime,
        sizeBytes: file.size,
      };
    }
    throw err;
  }
}
