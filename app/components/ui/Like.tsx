"use client";

import React, { useState, useCallback, useContext } from "react";
import Swal from "sweetalert2";
import { FiHeart } from "react-icons/fi";
import { UserContext } from "@/app/context/UserContext";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import Link from "next/link";

type Props = {
  children?: React.ReactNode;
  postId?: string;
  commentId?: string;
  initialLiked?: boolean;
  initialLikeCount?: number;
  onSuccess?: (liked: boolean, likeCount: number) => void;
};

const Like = ({
  children,
  postId,
  commentId,
  initialLiked = false,
  initialLikeCount = 0,
  onSuccess,
}: Props) => {
  const { user } = useContext(UserContext);
  const [isLoading, setIsLoading] = useState(false);
  const [likedByUser, setLikedByUser] = useState(initialLiked);
  const [likeCount, setLikeCount] = useState(initialLikeCount);
  const [showAuthModal, setShowAuthModal] = useState(false);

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

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      if (isLoading) return;

      // Check if user is authenticated
      if (!user) {
        setShowAuthModal(true);
        return;
      }

      // Optimistic update
      const newLiked = !likedByUser;
      const newLikeCount = newLiked ? likeCount + 1 : likeCount - 1;
      setLikedByUser(newLiked);
      setLikeCount(newLikeCount);
      setIsLoading(true);

      try {
        const body = postId ? { postId } : { commentId };

        const res = await fetch(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/user/create_like`,
          {
            method: "POST",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(body),
          }
        );

        const data = await res.json();

        if (res.ok && data.status === "success") {
          setLikedByUser(data.data.liked); // Sync with server
          setLikeCount(data.data.likeCount);
          Toast.fire({
            icon: "success",
            title: data.data.liked
              ? "Liked successfully!"
              : "Unliked successfully!",
          });
          if (onSuccess) onSuccess(data.data.liked, data.data.likeCount);
        } else {
          // Revert optimistic update on failure
          setLikedByUser(likedByUser);
          setLikeCount(likeCount);
          Toast.fire({
            icon: "error",
            title: data.message || "Failed to toggle like",
          });
        }
      } catch (err: any) {
        // Revert optimistic update on error
        setLikedByUser(likedByUser);
        setLikeCount(likeCount);
        Toast.fire({
          icon: "error",
          title: err?.message || "Error toggling like",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [postId, commentId, isLoading, onSuccess, likedByUser, likeCount, user]
  );

  return (
    <>
      <form onSubmit={handleSubmit}>
        <button type="submit" disabled={isLoading} className="flex items-center">
          {children || (
            <>
              <FiHeart
                className={`w-4 h-4 ${
                  likedByUser ? "text-red-500 fill-red-500" : "text-gray-500"
                }`}
              />
              <span className="ml-1 text-sm text-gray-600">{likeCount}</span>
            </>
          )}
        </button>
      </form>

      {/* Authentication Required Modal */}
      <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Authentication Required</DialogTitle>
            <DialogDescription>
              You need to be logged in to like posts. Please sign in or create an account.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowAuthModal(false)}
            >
              Cancel
            </Button>
            <Button asChild>
              <Link href="/auth/login">Sign In</Link>
            </Button>
            <Button
              variant="outline"
              asChild
            >
              <Link href="/auth/signup">Sign Up</Link>
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default Like;
