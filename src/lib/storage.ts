import { mkdir, unlink, writeFile, stat } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { execFile } from "child_process";
import { promisify } from "util";

const execFileAsync = promisify(execFile);

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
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

const MAX_IMAGE_BYTES = 8 * 1024 * 1024; // 8 MB
const MAX_AUDIO_BYTES = 20 * 1024 * 1024; // 20 MB
const MAX_VIDEO_BYTES = 50 * 1024 * 1024; // 50 MB

const EXT_MAP: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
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
 * Uses local disk (`public/uploads`) in development.
 * When uploading an MP4 (or supported video) to the `audio` folder,
 * automatically extracts and converts the audio track to MP3 via ffmpeg.
 */
export async function saveUploadedFile(
  file: File,
  folder: "images" | "audio"
): Promise<StoredFileResult> {
  const mime = (file.type || "").toLowerCase();
  const extLower = path.extname(file.name || "").toLowerCase();

  if (folder === "images") {
    if (!ALLOWED_IMAGE_TYPES.has(mime)) {
      throw new Error("Unsupported image format. Use JPG, PNG, WebP, or GIF.");
    }
    if (file.size > MAX_IMAGE_BYTES) {
      throw new Error("Image exceeds the 8 MB limit.");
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
      // Clean up partial output if conversion failed
      await unlink(outputPath).catch(() => {});
      const details = err instanceof Error ? err.message : "";
      if (details.includes("does not contain any stream") || details.includes("Output file is empty")) {
        throw new Error("This video does not contain an audio track to convert.");
      }
      throw new Error(
        "Could not convert video to MP3. Make sure ffmpeg is installed and the video has audio."
      );
    } finally {
      // Always remove temporary uploaded video file
      await unlink(tempInputPath).catch(() => {});
    }
  }

  const ext =
    EXT_MAP[mime] || extLower || (folder === "images" ? ".jpg" : ".mp3");
  const filename = `${id}${ext}`;
  await writeFile(path.join(dir, filename), bytes);

  return {
    url: `/uploads/${folder}/${filename}`,
    originalName: file.name,
    mimeType: mime || (folder === "images" ? "image/jpeg" : "audio/mpeg"),
    sizeBytes: file.size,
  };
}
