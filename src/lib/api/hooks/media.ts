import { useMutation } from "@tanstack/react-query";

import { api, unwrap } from "@/lib/api/client";
import { ApiError } from "@/lib/api/errors";
import type { ComposerMedia } from "@/lib/composer/values";

const MEGABYTE = 1024 * 1024;

type Details = Pick<ComposerMedia, "width" | "height" | "duration_s">;

/** Reads what the browser can tell. Unknown details are checked by the backend. */
async function readDetails(file: File): Promise<Details> {
  if (file.type.startsWith("image/")) {
    const bitmap = await createImageBitmap(file).catch(() => null);
    if (!bitmap) return {};
    const { width, height } = bitmap;
    bitmap.close();
    return { width, height };
  }
  const url = URL.createObjectURL(file);
  try {
    return await new Promise<Details>((resolve) => {
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () =>
        resolve({
          width: video.videoWidth || undefined,
          height: video.videoHeight || undefined,
          duration_s: Number.isFinite(video.duration)
            ? video.duration
            : undefined,
        });
      video.onerror = () => resolve({});
      video.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

async function upload(file: File): Promise<ComposerMedia> {
  const [details, target] = await Promise.all([
    readDetails(file),
    unwrap(
      api.POST("/media/upload-url", {
        body: {
          filename: file.name,
          content_type: file.type,
          size: file.size,
        },
      }),
    ),
  ]);
  // Straight to storage. The signed address is the permission, so no token.
  const response = await fetch(target.upload_url, {
    method: "PUT",
    headers: { "Content-Type": file.type },
    body: file,
  });
  if (!response.ok) {
    throw new ApiError(response.status, `${file.name} could not be uploaded.`);
  }
  return {
    url: target.file_url,
    type: file.type.startsWith("image/") ? "image" : "video",
    mime: file.type,
    size_mb: file.size / MEGABYTE,
    ...details,
  };
}

export function useUploadMedia() {
  return useMutation({
    mutationFn: (files: File[]) => Promise.all(files.map(upload)),
  });
}
