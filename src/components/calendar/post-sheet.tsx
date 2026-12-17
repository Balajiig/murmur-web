"use client";

import { PencilIcon, Trash2Icon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { ErrorState } from "@/components/app/states";
import { ButtonLink } from "@/components/button-link";
import { VariantCard } from "@/components/calendar/variant-card";
import { ConfirmDialog } from "@/components/confirm-dialog";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError } from "@/lib/api/errors";
import { useConnections } from "@/lib/api/hooks/connections";
import { useCampaigns, useDeletePost, usePost } from "@/lib/api/hooks/posts";
import type { Schema } from "@/lib/api/types";
import { canEditPosts } from "@/lib/permissions";
import { isLocked } from "@/lib/post-status";

interface PostSheetProps {
  me: Schema<"Me">;
  postId: string | null;
  onClose: () => void;
}

export function PostSheet({ me, postId, onClose }: PostSheetProps) {
  return (
    <Sheet
      open={postId !== null}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <SheetContent className="w-full gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-xl">
        {postId && <PostDetails me={me} postId={postId} onClose={onClose} />}
      </SheetContent>
    </Sheet>
  );
}

function PostDetails({
  me,
  postId,
  onClose,
}: PostSheetProps & { postId: string }) {
  const { data: post, isError, error, refetch } = usePost(postId);
  const { data: campaigns } = useCampaigns();
  const { data: accounts } = useConnections();
  const deletePost = useDeletePost();
  const [confirming, setConfirming] = useState(false);
  const editable = canEditPosts(me);
  const campaign = campaigns?.find(({ id }) => id === post?.campaign_id);

  const remove = () =>
    deletePost.mutate(postId, {
      onSuccess: () => {
        toast.success("Post deleted");
        onClose();
      },
    });

  return (
    <>
      <SheetHeader className="border-b pr-14">
        <SheetTitle className="text-lg font-semibold break-words">
          {post?.title ?? "Post"}
        </SheetTitle>
        <SheetDescription>
          {campaign ? `Campaign: ${campaign.name}` : "Not in a campaign"}
        </SheetDescription>
      </SheetHeader>

      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        {isError && (
          <ErrorState
            message={
              error instanceof ApiError && error.status === 404
                ? "This post no longer exists."
                : undefined
            }
            onRetry={() => void refetch()}
          />
        )}
        {!post && !isError && (
          <>
            <Skeleton className="h-48 bg-background" />
            <Skeleton className="h-48 bg-background" />
          </>
        )}
        {post?.variants.map((variant) => (
          <VariantCard
            key={variant.id}
            me={me}
            variant={variant}
            accountName={
              accounts?.find(({ id }) => id === variant.account_id)
                ?.account_name ?? "Account disconnected"
            }
          />
        ))}
      </div>

      {post && editable && (
        <div className="flex gap-2 border-t p-4">
          {post.variants.some(({ status }) => !isLocked(status)) && (
            <ButtonLink
              href={`/app/compose?post=${post.id}`}
              onClick={onClose}
              className="flex-1"
            >
              <PencilIcon aria-hidden /> Edit post
            </ButtonLink>
          )}
          {!post.variants.some(({ status }) => isLocked(status)) && (
            <Button variant="outline" onClick={() => setConfirming(true)}>
              <Trash2Icon aria-hidden /> Delete
            </Button>
          )}
        </div>
      )}

      <ConfirmDialog
        open={confirming}
        onOpenChange={setConfirming}
        title="Delete this post?"
        description="Every platform's version goes with it. You cannot undo this."
        confirmLabel="Delete post"
        destructive
        onConfirm={remove}
      />
    </>
  );
}
