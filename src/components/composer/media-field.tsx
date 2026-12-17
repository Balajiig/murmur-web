"use client";

import { ImagePlusIcon, LoaderCircleIcon, XIcon } from "lucide-react";
import { useId, useRef, useState } from "react";
import { toast } from "sonner";

import { MediaThumb } from "@/components/media-thumb";
import { Button } from "@/components/ui/button";
import { useUploadMedia } from "@/lib/api/hooks/media";
import type { ComposerMedia } from "@/lib/composer/values";
import { cn } from "@/lib/utils";

interface MediaFieldProps {
  label: string;
  value: ComposerMedia[];
  /** Adds to whatever is there by the time the upload ends. */
  onAdd: (media: ComposerMedia[]) => void;
  onRemove: (url: string) => void;
  onUploading: (uploading: boolean) => void;
  /** MIME types the file picker offers. */
  types: string[];
  error?: string;
  /** Sits beside the label. */
  action?: React.ReactNode;
}

export function MediaField({
  label,
  value,
  onAdd,
  onRemove,
  onUploading,
  types,
  error,
  action,
}: MediaFieldProps) {
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [over, setOver] = useState(false);
  const upload = useUploadMedia();

  const add = async (list: FileList | null) => {
    const files = [...(list ?? [])];
    const usable = files.filter(({ type }) => types.includes(type));
    if (usable.length < files.length) {
      toast.error("Use JPEG or PNG images, and MP4 or MOV videos.");
    }
    if (usable.length === 0) return;
    onUploading(true);
    try {
      onAdd(await upload.mutateAsync(usable));
    } catch {
      // The shared error toast has already said so.
    } finally {
      onUploading(false);
    }
  };

  return (
    <div role="group" aria-labelledby={`${id}-label`}>
      <div className="mb-2 flex items-center justify-between gap-4">
        <p id={`${id}-label`} className="text-sm font-medium">
          {label}
        </p>
        {action}
      </div>
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={(event) => {
          event.preventDefault();
          setOver(false);
          void add(event.dataTransfer.files);
        }}
        className={cn(
          "flex flex-wrap items-center gap-3 rounded-lg border border-dashed bg-background p-3 transition-colors",
          over && "border-primary bg-accent",
          error && "border-destructive",
        )}
      >
        {value.map((media, index) => (
          <div key={media.url} className="relative">
            <MediaThumb media={media} className="size-20 rounded-md" />
            <Button
              type="button"
              size="icon-xs"
              aria-label={`Remove ${media.type} ${index + 1}`}
              onClick={() => onRemove(media.url)}
              className="absolute -top-2 -right-2 bg-foreground hover:bg-foreground/80"
            >
              <XIcon />
            </Button>
          </div>
        ))}
        {upload.isPending && (
          <div
            role="status"
            className="grid size-20 place-items-center rounded-md border"
          >
            <LoaderCircleIcon aria-hidden className="size-5 animate-spin" />
            <span className="sr-only">Uploading</span>
          </div>
        )}
        <Button
          type="button"
          variant="outline"
          disabled={upload.isPending}
          onClick={() => input.current?.click()}
        >
          <ImagePlusIcon aria-hidden /> Add media
        </Button>
        <span className="text-sm text-muted-foreground max-sm:hidden">
          or drop files here
        </span>
        <input
          ref={input}
          type="file"
          multiple
          hidden
          aria-label={`${label}: choose files`}
          accept={types.join(",")}
          onChange={(event) => {
            void add(event.target.files);
            // So that the same file can be chosen again.
            event.target.value = "";
          }}
        />
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
