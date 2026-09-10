"use client";

import React, { useState, useCallback, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Textarea } from "@/app/components/ui/textarea";
import { editCommentSchema } from "@/lib/validation/commentSchema";
import clientFetcher from "@/lib/clientFetcher";
import Swal from "sweetalert2";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commentId: string;
  initialContent: string;
  onSuccess?: (newContent: string, updatedAt: string) => void;
};

const MAX_LENGTH = 1000;

const EditComment = ({
  open,
  onOpenChange,
  commentId,
  initialContent,
  onSuccess,
}: Props) => {
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const Toast = Swal.mixin({
    toast: true,
    position: "bottom-end",
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
      toast.onmouseenter = Swal.stopTimer;
      toast.onmouseleave = Swal.resumeTimer;
    },
  });

  // Reset the draft to the latest saved content whenever the dialog opens
  useEffect(() => {
    if (open) {
      setContent(initialContent);
      setError(null);
    }
  }, [open, initialContent]);

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      const result = editCommentSchema.safeParse({ content });
      if (!result.success) {
        setError(result.error.issues[0]?.message || "Invalid comment");
        return;
      }
      setError(null);
      setIsSubmitting(true);

      try {
        const data = await clientFetcher<{
          status: string;
          message?: string;
          comment?: { id: string; content: string; updatedAt: string };
        }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/user/edit_comment`,
          "PUT",
          { commentId, content: result.data.content }
        );

        if (data.status === "success" && data.comment) {
          onOpenChange(false);
          onSuccess?.(data.comment.content, data.comment.updatedAt);
          Toast.fire({ icon: "success", title: "Comment updated" });
        } else {
          Toast.fire({
            icon: "error",
            title: data.message || "Failed to update comment",
          });
        }
      } catch (err: any) {
        Toast.fire({
          icon: "error",
          title: err?.message || "Error updating comment",
        });
      } finally {
        setIsSubmitting(false);
      }
    },
    [commentId, content, onOpenChange, onSuccess]
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Comment</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            maxLength={MAX_LENGTH}
            className="min-h-[100px]"
            autoFocus
          />
          <div className="flex items-center justify-between mt-1">
            {error ? (
              <p className="text-red-500 text-xs">{error}</p>
            ) : (
              <span />
            )}
            <span className="text-xs text-gray-400">
              {content.length}/{MAX_LENGTH}
            </span>
          </div>
          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditComment;
