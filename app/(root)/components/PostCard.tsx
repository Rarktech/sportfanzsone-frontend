"use client";
import dynamic from "next/dynamic";
import { useState, useContext } from "react";
import Link from "next/link";
import Image from "next/image";
import { FiShare2, FiMessageCircle, FiEye, FiMoreVertical, FiFlag } from "react-icons/fi";
import UserAvatar from "@/app/components/ui/UserAvatar";
import { UserContext } from "@/app/context/UserContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";

const Like = dynamic(() => import("@/app/components/ui/Like"), { ssr: false });
const CreateComment = dynamic(
  () => import("@/app/components/ui/CreateComment"),
  { ssr: false }
);
const Share = dynamic(() => import("@/app/components/ui/Share"), {
  ssr: false,
});
const ReportContentModal = dynamic(
  () => import("@/app/components/ui/ReportContentModal"),
  { ssr: false }
);

import { PostCardProps } from "@/types";
import { getFrontendUrl } from "@/lib/utils";

const PostCard = (post: PostCardProps) => {
  const { user: currentUser } = useContext(UserContext);
  const canReport = !!currentUser && currentUser.id !== post.user?.id;
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [commentCount, setCommentCount] = useState<number>(
    post?.commentCount || 0
  );
  const [likes, setLikes] = useState<number>(post?.likes || 0);
  const [likedByUser, setLikedByUser] = useState<boolean>(
    post?.likedByUser || false
  );
  const [shareCount, setShareCount] = useState<number>(post?.shares || 0); // eslint-disable-line @typescript-eslint/no-unused-vars

  return (
    <Link
      href={`/post/${post.id}`}
      className="bg-white flex items-center justify-between gap-4 w-full max-h-[8em] shadow-card hover:shadow-card-active hover:scale-102 rounded-3xl px-2 py-2.5 cursor-pointer transition-all duration-150 ease-in-out"
    >
      {post.images?.length > 0 ? (
        <Image
          src={post.images[0]}
          width={120}
          height={120}
          alt="Post Image"
          className="w-[6em] h-[6em] object-cover rounded-3xl"
        />
      ) : (
        <Image
          src="/images/sportfanszone-logo.png"
          width={120}
          height={120}
          alt="Post Image"
          className="w-[6em] h-[6em] object-cover rounded-3xl"
        />
      )}
      <div className="flex-1 min-w-0 max-h-[6em]">
        <div className="flex justify-start items-center gap-3 mb-2">
          <UserAvatar
            src={post.user.profileImageUrl}
            alt={`${post.user?.firstName?.[0]}${post.user?.lastName?.[0]}`}
            className="h-7 w-7 object-cover rounded-full"
          />
          <div className="flex flex-col justify-start gap-0.5">
            <span className="text-xs font-bold">{post.user?.username}</span>
          </div>
          {post.pinned && (
            <span className="bg-yellow-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
              ⭐ Trending
            </span>
          )}
          {canReport && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  className="ml-auto p-1 hover:bg-gray-100 rounded-full transition-colors"
                  data-no-navigate
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                >
                  <FiMoreVertical className="h-4 w-4 text-gray-500" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
              >
                <DropdownMenuItem
                  className="flex items-center gap-2 cursor-pointer"
                  onSelect={(e) => {
                    e.preventDefault();
                    setIsReportOpen(true);
                  }}
                >
                  <FiFlag className="h-4 w-4" />
                  Report
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        <h5 className="font-bold text-sm line-clamp-2 md:line-clamp-1 break-words overflow-hidden">{post.title}</h5>
        <div className="flex justify-between items-center text-sm">
          <div className="flex justify-between items-center gap-5">
            <Like
              postId={post.id}
              initialLiked={post.likedByUser}
              initialLikeCount={post.likes}
              onSuccess={(liked, likeCount) => {
                setLikedByUser(liked);
                setLikes(likeCount);
              }}
            />
            <CreateComment
              replyTo={post.user}
              replyToContent={post.content}
              postId={post.id}
              onSuccess={() => setCommentCount((prev) => prev + 1)}
            >
              <div className="flex justify-between items-center gap-1">
                <FiMessageCircle className="text-base" /> <b>{commentCount}</b>
              </div>
            </CreateComment>

            <Share
              postId={post.id}
              initialShareCount={post.shares}
              shareUrl={`${getFrontendUrl()}/post/${post.id}`}
              onSuccess={() => setShareCount((prev) => prev + 1)}
            >
              <div className="flex justify-between items-center gap-1">
                <FiShare2 />
              </div>
            </Share>
          </div>
          
          {/* Views - aligned opposite to reactions */}
          <div className="flex items-center gap-1 text-gray-500 text-sm">
            <FiEye className="h-4 w-4" />
            <span>{post.viewCount || 0}</span>
          </div>
        </div>
      </div>

      {canReport && (
        <ReportContentModal
          open={isReportOpen}
          onOpenChange={setIsReportOpen}
          targetType="post"
          targetId={post.id}
        />
      )}
    </Link>
  );
};

export default PostCard;
