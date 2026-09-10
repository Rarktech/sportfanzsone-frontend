"use client";

import { useState, useMemo, useRef } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import YouTube from "react-youtube";
import UserAvatar from "@/app/components/ui/UserAvatar";
import {
  FiMessageCircle,
  FiShare2,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiEye,
} from "react-icons/fi";
import moment from "moment";
import { Post } from "@/types";
import { isValidYouTubeUrl } from "@/lib/utils";

interface PublicPostCardProps {
  post: Post;
}

export default function PublicPostCard({ post }: PublicPostCardProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [shareCount, setShareCount] = useState<number>(post?.shares || 0);
  const router = useRouter();
  const images = useMemo(() => {
    if (post.images && post.images.length > 0) return post.images;
    if (post.files && post.files.length > 0) return post.files.map((f) => f.url).filter(Boolean);
    return [];
  }, [post.images, post.files]);
  const imageCount = images.length;
  const maxImagesToShow = 4;
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const getGridClasses = (count: number) => {
    if (count === 1) return "grid-cols-1 auto-rows-[minmax(0,1fr)]";
    if (count === 2) return "grid-cols-2 auto-rows-[minmax(0,1fr)]";
    if (count === 3) return "grid-cols-2 auto-rows-[minmax(0,1fr)]";
    return "grid-cols-2 grid-rows-2 auto-rows-[minmax(0,1fr)]";
  };

  const getImageStyles = (count: number, index: number) => {
    if (count === 3 && index === 0) {
      return "row-span-2";
    }
    return "";
  };

  // Extract YouTube video ID from link
  const getYouTubeVideoId = (url: string): string | null => {
    const youtubeRegex =
      /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(youtubeRegex);
    return match ? match[1] : null;
  };

  const youtubeVideoId = post.link && isValidYouTubeUrl(post.link) 
    ? getYouTubeVideoId(post.link) 
    : null;

  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: post.title,
          text: post.content,
          url: window.location.href,
        });
      } else {
        // Fallback to copying to clipboard
        await navigator.clipboard.writeText(window.location.href);
        alert("Link copied to clipboard!");
      }
      setShareCount(prev => prev + 1);
    } catch (error) {
      console.error("Error sharing:", error);
    }
  };

  const nextImage = () => {
    if (images.length > 0) {
      setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
    }
  };

  const prevImage = () => {
    if (images.length > 0) {
      setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
    }
  };

  const openModal = (index: number) => {
    setCurrentImageIndex(index);
    setIsModalOpen(true);
  };

  const handlePostClick = (e: React.MouseEvent) => {
    // Prevent navigation if clicking on interactive elements
    const target = e.target as HTMLElement;
    if (
      target.closest("button") ||
      target.closest("a") ||
      target.closest('[role="button"]') ||
      target.closest('[data-no-navigate]')
    ) {
      return;
    }
    router.push(`/post/${post.id}`);
  };

  return (
    <div 
      className="bg-white rounded-lg border border-gray-200 p-6 shadow-sm cursor-pointer hover:shadow-md transition-shadow"
      onClick={handlePostClick}
    >
      {/* Header */}
      <div className="flex items-start gap-3 mb-4">
        <UserAvatar user={post.user} size="md" />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <h3 className="font-semibold text-gray-900 truncate">@{post.user.username}</h3>
          </div>
          <p className="text-sm text-gray-500">
            {moment(post.createdAt).fromNow()}
          </p>
        </div>
      </div>

      {/* Title */}
      <h2 className="font-semibold text-lg sm:text-2xl break-words mb-3 sm:mb-4">
        {post.title}
      </h2>

      {/* YouTube Video */}
      {youtubeVideoId && (
        <div className="mb-4">
          <YouTube
            videoId={youtubeVideoId}
            opts={{
              width: "100%",
              height: "200",
              playerVars: {
                autoplay: 0,
                modestbranding: 1,
                rel: 0,
                fs: 1,
                playsinline: 1,
                origin: typeof window !== 'undefined' ? window.location.origin : '',
              },
            }}
            className="rounded-lg overflow-hidden"
          />
        </div>
      )}

      {/* Images */}
      {imageCount > 0 && (
        <div className="mb-4">
          {youtubeVideoId ? (
            <div className="relative flex items-center">
              {imageCount > 2 && (
                <button
                  className="absolute left-0 z-10 bg-black/50 text-white p-1 sm:p-2 rounded-full hover:bg-black/70"
                  onClick={(e) => {
                    e.stopPropagation();
                    scrollContainerRef.current?.scrollBy({ left: -100, behavior: "smooth" });
                  }}
                  data-no-navigate
                >
                  <FiChevronLeft size={20} />
                </button>
              )}
              <div
                ref={scrollContainerRef}
                className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar"
                style={{ scrollBehavior: "smooth" }}
              >
                {images.map((image, index) => (
                  <div
                    key={index}
                    className="flex-shrink-0 snap-start w-24 h-24 sm:w-32 sm:h-32 mx-1 cursor-pointer"
                    onClick={() => openModal(index)}
                  >
                    <Image
                      src={image}
                      width={128}
                      height={128}
                      className="w-full h-full object-cover rounded-lg border border-gray-300"
                      alt={`Post Image ${index + 1}`}
                    />
                  </div>
                ))}
              </div>
              {imageCount > 2 && (
                <button
                  className="absolute right-0 z-10 bg-black/50 text-white p-1 sm:p-2 rounded-full hover:bg-black/70"
                  onClick={(e) => {
                    e.stopPropagation();
                    scrollContainerRef.current?.scrollBy({ left: 100, behavior: "smooth" });
                  }}
                  data-no-navigate
                >
                  <FiChevronRight size={20} />
                </button>
              )}
            </div>
          ) : (
            <div
              className={`grid ${getGridClasses(images.length)} gap-x-1 gap-y-1 max-h-[300px] sm:max-h-[400px] w-full overflow-hidden`}
            >
              {images.slice(0, Math.min(imageCount, maxImagesToShow)).map((image, index) => (
                <div
                  key={index}
                  className={`relative h-full overflow-hidden cursor-pointer ${getImageStyles(imageCount, index)}`}
                  onClick={() => openModal(index)}
                >
                  <Image
                    src={image}
                    width={300}
                    height={300}
                    className="w-full h-full object-cover rounded-lg border border-gray-300"
                    alt={`Post Image ${index + 1}`}
                  />
                  {index === maxImagesToShow - 1 && imageCount > maxImagesToShow && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-lg">
                      <span className="text-white text-xl sm:text-3xl font-bold">
                        +{imageCount - maxImagesToShow}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Content */}
      <p className="text-gray-700 text-sm sm:text-base mb-4 sm:mb-5 break-words overflow-wrap-anywhere whitespace-pre-wrap">
        {post.content}
      </p>

      {/* Club Info */}
      {post.club && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            Posted in <span className="font-semibold text-blue-600">{post.club.name}</span>
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
        <div className="flex items-center gap-6">
          {/* Comments */}
          <div className="flex items-center gap-1 text-gray-500 text-sm">
            <FiMessageCircle className="h-4 w-4" />
            <span>{post.commentCount || 0}</span>
          </div>

          {/* Share */}
          <button
            onClick={handleShare}
            className="flex items-center gap-1 text-gray-500 text-sm hover:text-blue-600"
          >
            <FiShare2 className="h-4 w-4" />
            <span>{shareCount}</span>
          </button>

          {/* View Counter */}
          <div className="flex items-center gap-1 text-gray-500 text-sm">
            <FiEye className="h-4 w-4" />
            <span>{post.viewCount || 0}</span>
          </div>
        </div>
      </div>

      {/* Image Modal */}
      {isModalOpen && imageCount > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75">
          <div className="relative max-w-4xl max-h-full p-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-white hover:text-gray-300 z-10"
            >
              <FiX className="h-6 w-6" />
            </button>
            
            <Image
              src={images[currentImageIndex] || ""}
              alt={`Post image ${currentImageIndex + 1}`}
              width={800}
              height={600}
              className="max-w-full max-h-full object-contain rounded-lg"
            />
            
            {images.length > 1 && (
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2">
                <button
                  onClick={prevImage}
                  className="bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70"
                >
                  <FiChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={nextImage}
                  className="bg-black bg-opacity-50 text-white p-2 rounded-full hover:bg-opacity-70"
                >
                  <FiChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

