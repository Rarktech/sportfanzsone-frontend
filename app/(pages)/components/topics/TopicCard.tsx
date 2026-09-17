"use client";
import { useState } from "react";

import Image from "next/image";
import Link from "next/link";
import {
  FiEye,
  FiMessageCircle,
} from "react-icons/fi";
import { TopicCardProp } from "@/types";
import UserAvatar from "@/app/components/ui/UserAvatar";
import { formatRelativeTime, formatFullDate } from "@/lib/formatRelativeTime";
import { cn } from "@/lib/utils";

import Like from "@/app/components/ui/Like";
import dynamic from "next/dynamic";

const CreateComment = dynamic(() => import("@/app/components/ui/CreateComment"), {
  ssr: false,
});

const TopicCard = ({ topic, isTrending }: TopicCardProp) => {
  const [commentCount, setCommentCount] = useState<number>(
    topic?.commentCount || 0
  );
  const [likes, setLikes] = useState<number>(topic?.likes || 0);
  const [likedByUser, setLikedByUser] = useState<boolean>(
    topic?.likedByUser || false
  );

  return (
    <div
      className={cn(
        "bg-white flex cursor-pointer transition-all duration-150 ease-in-out shadow-card hover:shadow-card-active hover:scale-102 rounded-3xl h-40 overflow-hidden",
        isTrending && "ring-2 ring-orange-400 border-orange-400"
      )}
    >
      <div className="flex gap-3 flex-1 p-4 h-full min-w-0 overflow-hidden">
        <Link
          href={`/post/${topic.id}`}
          className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl block overflow-hidden flex-shrink-0"
        >
          <Image
            src={topic.images?.length > 0 ? topic.images[0] : "/images/sportfanszone-logo.png"}
            width={170}
            height={170}
            alt="Post Image"
            className="w-full h-full object-cover"
          />
        </Link>

        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          {/* Profile, Name, and Date - Above Title */}
          <Link
            href={`/account/@${topic.user.username}`}
            className="flex justify-start items-center gap-2 min-w-0 max-w-full hover:underline hover:text-primary mb-2"
          >
            <UserAvatar
              src={topic.user.profileImageUrl}
              alt={`${topic.user?.firstName?.[0]}${topic.user?.lastName?.[0]}`}
              className="h-6 w-6 object-cover rounded-full flex-shrink-0"
            />
            <div className="flex flex-col justify-start items-start gap-0.5 min-w-0 max-w-full">
              <span className="text-sm font-bold truncate max-w-32">
                @{topic.user.username}
              </span>
              <span
                className="text-xs text-gray-500 cursor-pointer hover:text-gray-700"
                title={formatFullDate(topic.createdAt)}
              >
                {formatRelativeTime(topic.createdAt)}
              </span>
            </div>
          </Link>

          {isTrending && (
            <span className="inline-flex w-fit items-center gap-1 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full mb-2">
              🔥 Trending
            </span>
          )}

          {/* Title - In the middle */}
          <Link
            href={`/post/${topic.id}`}
            className="hover:underline hover:text-primary block mb-2 min-w-0 w-full"
          >
            <h5 
              className="font-bold text-sm md:text-base line-clamp-1 md:line-clamp-2 break-words overflow-hidden w-full"
            >
              {topic.title}
            </h5>
          </Link>

          {/* Description - Fixed 1 line with ellipsis */}
          <div className="mb-3 flex-1 min-h-0 min-w-0">
            <p 
              className="text-xs md:text-sm text-gray-700 leading-relaxed line-clamp-1 w-full"
              style={{
                wordBreak: 'break-word',
                hyphens: 'auto'
              }}
            >
              {topic.content}
            </p>
          </div>

          {/* Bottom Section - Reactions and Views - INSIDE the card */}
          <div className="flex items-center justify-between pt-3 mt-auto">
            <div className="flex items-center gap-4">
              <Like
                postId={topic.id}
                initialLiked={topic.likedByUser}
                initialLikeCount={topic.likes}
                onSuccess={(liked, likeCount) => {
                  setLikedByUser(liked);
                  setLikes(likeCount);
                }}
              />
              <CreateComment
                replyTo={topic.user}
                replyToContent={topic.content}
                postId={topic.id}
                onSuccess={() => setCommentCount((prev) => prev + 1)}
              >
                <div className="flex items-center gap-1 px-2 py-1 rounded-full cursor-pointer hover:bg-gray-200">
                  <FiMessageCircle className="h-4 w-4" /> <span className="text-sm font-medium">{commentCount}</span>
                </div>
              </CreateComment>
            </div>
            
            {/* Views */}
            <div className="flex items-center gap-1 text-gray-500 text-sm">
              <FiEye className="h-4 w-4" />
              <span>{topic.viewCount || 0}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopicCard;
