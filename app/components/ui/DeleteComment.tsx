"use client";

import React, { useState, useCallback } from "react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/app/components/ui/alert-dialog";
import clientFetcher from "@/lib/clientFetcher";
import Swal from "sweetalert2";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  commentId: string;
  onSuccess?: () => void;
};

const DeleteComment = ({ open, onOpenChange, commentId, onSuccess }: Props) => {
  const [isDeleting, setIsDeleting] = useState(false);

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

  const handleDelete = useCallback(async () => {
    setIsDeleting(true);
    try {
      const data = await clientFetcher<{ status: string; message?: string }>(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/user/delete_comment`,
        "DELETE",
        { commentId }
      );

      if (data.status === "success") {
        onOpenChange(false);
        onSuccess?.();
        Toast.fire({ icon: "success", title: "Comment deleted" });
      } else {
        Toast.fire({
          icon: "error",
          title: data.message || "Failed to delete comment",
        });
      }
    } catch (err: any) {
      Toast.fire({
        icon: "error",
        title: err?.message || "Error deleting comment",
      });
    } finally {
      setIsDeleting(false);
    }
  }, [commentId, onOpenChange, onSuccess]);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Comment</AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to delete this comment? It will be marked as
            deleted and shown as &ldquo;[deleted]&rdquo; — any replies underneath
            will stay visible.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isDeleting}
            className="bg-red-600 hover:bg-red-700"
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteComment;
