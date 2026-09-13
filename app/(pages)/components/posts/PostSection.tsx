"use client";
import { useState, useRef, useEffect, useContext } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import YouTube from "react-youtube";
import BackButton from "@/app/components/ui/BackButton";
import UserAvatar from "@/app/components/ui/UserAvatar";
import {
  FiMessageCircle,
  FiShare2,
  FiChevronLeft,
  FiChevronRight,
  FiX,
  FiMoreVertical,
  FiEdit,
  FiTrash2,
  FiEye,
  FiFlag,
} from "react-icons/fi";
import moment from "moment";
import { Post } from "@/types";
import { isValidYouTubeUrl, cn, getFrontendUrl } from "@/lib/utils";
import { UserContext } from "@/app/context/UserContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/app/components/ui/dropdown-menu";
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
import Swal from "sweetalert2";

const CreateComment = dynamic(
  () => import("@/app/components/ui/CreateComment"),
  { ssr: false }
);
const Like = dynamic(() => import("@/app/components/ui/Like"), { ssr: false });
const Share = dynamic(() => import("@/app/components/ui/Share"), {
  ssr: false,
});
const ReportContentModal = dynamic(
  () => import("@/app/components/ui/ReportContentModal"),
  { ssr: false }
);

type PostSectionProps = {
  showBackbutton?: boolean;
  post: Post;
  className?: string;
  onEdit?: (post: Post) => void;
  onDelete?: (postId: string) => void;
  isOwner?: boolean;
};

const PostSection = ({
  post,
  showBackbutton = true,
  className,
  onEdit,
  onDelete,
  isOwner = false,
}: PostSectionProps) => {
  const { user: currentUser } = useContext(UserContext);
  const [commentCount, setCommentCount] = useState<number>(
    post?.commentCount || 0
  );
  const [likes, setLikes] = useState<number>(post?.likes || 0); // eslint-disable-line @typescript-eslint/no-unused-vars
  const [likedByUser, setLikedByUser] = useState<boolean>(
    post?.likedByUser || false
  ); // eslint-disable-line @typescript-eslint/no-unused-vars
  const [shareCount, setShareCount] = useState<number>(post?.shares || 0); // eslint-disable-line @typescript-eslint/no-unused-vars
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isReportDialogOpen, setIsReportDialogOpen] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Extract YouTube video ID from link
  const getYouTubeVideoId = (url: string): string | null => {
    const youtubeRegex =
      /^(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/(?:[^\/\n\s]+\/\S+\/|(?:v|e(?:mbed)?)\/|\S*?[?&]v=)|youtu\.be\/)([a-zA-Z0-9_-]{11})/;
    const match = url.match(youtubeRegex);
    return match ? match[1] : null;
  };

  const videoId =
    post.link && isValidYouTubeUrl(post.link)
      ? getYouTubeVideoId(post.link)
      : null;

  const openModal = (index: number) => {
    setCurrentImageIndex(index);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const goToPreviousImage = () => {
    setCurrentImageIndex((prev) => (prev === 0 ? imageCount - 1 : prev - 1));
  };

  const goToNextImage = () => {
    setCurrentImageIndex((prev) => (prev === imageCount - 1 ? 0 : prev + 1));
  };

  const scrollLeft = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: -100, behavior: "smooth" });
    }
  };

  const scrollRight = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollBy({ left: 100, behavior: "smooth" });
    }
  };

  const getGridClasses = () => {
    if (imageCount === 1) return "grid-cols-1 auto-rows-[minmax(0,1fr)]";
    if (imageCount === 2) return "grid-cols-2 auto-rows-[minmax(0,1fr)]";
    if (imageCount === 3) return "grid-cols-2 auto-rows-[minmax(0,1fr)]";
    return "grid-cols-2 grid-rows-2 auto-rows-[minmax(0,1fr)]";
  };

  const getImageStyles = (index: number) => {
    if (imageCount === 3 && index === 0) {
      return "row-span-2";
    }
    return "";
  };

  const imageCount = post.images.length;
  const maxImagesToShow = 4;
  const showMoreCount =
    imageCount > maxImagesToShow ? imageCount - maxImagesToShow : 0;

  const handleDeletePost = async () => {
    if (!onDelete) return;
    
    setIsDeleting(true);
    try {
      await onDelete(post.id);
      setIsDeleteDialogOpen(false);
      Swal.fire({
        icon: "success",
        title: "Post deleted successfully!",
        timer: 2000,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Error deleting post:", error);
      Swal.fire({
        icon: "error",
        title: "Failed to delete post",
        text: "Please try again later.",
      });
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEditPost = (e?: React.MouseEvent) => {
    if (e) {
      e.stopPropagation();
      e.preventDefault();
    }
    if (onEdit) {
      onEdit(post);
    }
  };

  // Only show edit/delete items if owner and edit/delete handlers are provided
  const showEditDeleteMenu = isOwner && (onEdit || onDelete);
  const canReport = !isOwner && !!currentUser;
  const showMenu = showEditDeleteMenu || canReport;

  return (
    <section className={cn("max-w-2xl mx-auto p-3 sm:p-4 pt-0", className)}>
      <style jsx>{`
        .hide-scrollbar {
          -ms-overflow-style: none; /* IE and Edge */
          scrollbar-width: none; /* Firefox */
        }
        .hide-scrollbar::-webkit-scrollbar {
          display: none; /* Chrome, Safari, Opera */
        }
      `}</style>

      {/* Profile */}
      <div className="flex items-center justify-between gap-2 sm:gap-3 mb-3 sm:mb-4">
        <div className="flex items-center gap-2 sm:gap-3">
          {showBackbutton && <BackButton />}
          {post.user ? (
            <Link
              href={`/account/@${post.user.username}`}
              className="flex items-center gap-2 sm:gap-3 hover:underline hover:text-primary"
            >
              <UserAvatar
                user={post.user}
                size="sm"
                className="size-8 sm:size-10"
              />
              <div className="flex-1">
                <div className="flex items-center gap-1 sm:gap-2 overflow-hidden">
                  <span className="font-bold text-sm sm:text-base truncate">
                    @{post.user.username}
                  </span>
                  <span className="w-1 h-1 rounded-full bg-gray-500"></span>
                  <span className="text-gray-500 text-xs sm:text-sm flex-shrink-0">
                    {moment(post.createdAt).format("MMM, YY")}
                  </span>
                </div>
              </div>
            </Link>
          ) : (
            <div className="text-gray-500 text-xs sm:text-sm">
              User information not available
            </div>
          )}
        </div>

        {/* Three-dot menu: edit/delete for the post owner (dashboard only), report for others */}
        {showMenu && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                className="p-1 hover:bg-gray-100 rounded-full transition-colors"
                data-no-navigate
                onClick={(e) => e.stopPropagation()}
              >
                <FiMoreVertical className="h-5 w-5 text-gray-600" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48" onClick={(e) => e.stopPropagation()}>
              {showEditDeleteMenu && onEdit && (
                <DropdownMenuItem
                  onClick={handleEditPost}
                  className="flex items-center gap-2 cursor-pointer"
                  onSelect={(e) => {
                    e.preventDefault();
                    handleEditPost();
                  }}
                >
                  <FiEdit className="h-4 w-4" />
                  Edit Post
                </DropdownMenuItem>
              )}
              {showEditDeleteMenu && onDelete && (
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsDeleteDialogOpen(true);
                  }}
                  className="flex items-center gap-2 cursor-pointer text-red-600 focus:text-red-600"
                  onSelect={(e) => {
                    e.preventDefault();
                    setIsDeleteDialogOpen(true);
                  }}
                >
                  <FiTrash2 className="h-4 w-4" />
                  Delete Post
                </DropdownMenuItem>
              )}
              {canReport && (
                <DropdownMenuItem
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsReportDialogOpen(true);
                  }}
                  className="flex items-center gap-2 cursor-pointer"
                  onSelect={(e) => {
                    e.preventDefault();
                    setIsReportDialogOpen(true);
                  }}
                >
                  <FiFlag className="h-4 w-4" />
                  Report Post
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      {/* Post Title */}
      {onEdit || onDelete ? (
        <h2 className="font-semibold text-lg sm:text-2xl line-clamp-1 sm:line-clamp-2 break-words overflow-hidden mb-3 sm:mb-4">{post.title}</h2>
      ) : (
        <h2 className="font-semibold text-lg sm:text-2xl break-words mb-3 sm:mb-4">{post.title}</h2>
      )}

      {/* YouTube Video Player */}
      {videoId && (
        <div className="mb-4 sm:mb-5">
          <YouTube
            videoId={videoId}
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
            className="w-full max-w-full rounded-lg overflow-hidden"
          />
        </div>
      )}

      {/* Images */}
      {post.images && post.images.length > 0 && (
        <div className="mb-4 sm:mb-5">
          {videoId ? (
            <div className="relative flex items-center">
              {imageCount > 2 && (
                <button
                  className="absolute left-0 z-10 bg-black/50 text-white p-1 sm:p-2 rounded-full hover:bg-black/70"
                  onClick={scrollLeft}
                >
                  <FiChevronLeft size={20} />
                </button>
              )}
              <div
                ref={scrollContainerRef}
                className="flex overflow-x-auto snap-x snap-mandatory hide-scrollbar"
                style={{ scrollBehavior: "smooth" }}
              >
                {post.images.map((image, index) => (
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
                  onClick={scrollRight}
                >
                  <FiChevronRight size={20} />
                </button>
              )}
            </div>
          ) : (
            <div
              className={`grid ${getGridClasses()} gap-x-1 gap-y-1 max-h-[300px] sm:max-h-[400px] w-full overflow-hidden`}
            >
              {post.images.slice(0, maxImagesToShow).map((image, index) => (
                <div
                  key={index}
                  className={`relative h-full overflow-hidden cursor-pointer ${getImageStyles(
                    index
                  )}`}
                  onClick={() => openModal(index)}
                >
                  <Image
                    src={image}
                    width={300}
                    height={300}
                    className="w-full h-full object-cover rounded-lg border border-gray-300"
                    alt={`Post Image ${index + 1}`}
                  />
                  {index === maxImagesToShow - 1 && showMoreCount > 0 && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60 rounded-lg">
                      <span className="text-white text-xl sm:text-3xl font-bold">
                        +{showMoreCount}
                      </span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Image Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50">
          <div className="relative max-w-[90vw] w-full h-[60vh] sm:h-[80vh] flex items-center justify-center">
            <button
              className="absolute top-2 sm:top-4 right-2 sm:right-4 text-white text-xl sm:text-3xl"
              onClick={closeModal}
            >
              <FiX />
            </button>
            <button
              className="absolute left-2 sm:left-4 text-white text-xl sm:text-3xl bg-black/50 rounded-full hover:bg-black/70 cursor-pointer p-1 sm:p-2"
              onClick={goToPreviousImage}
            >
              <FiChevronLeft />
            </button>
            <button
              className="absolute right-2 sm:right-4 text-white text-xl sm:text-3xl bg-black/50 rounded-full hover:bg-black/70 cursor-pointer p-1 sm:p-2"
              onClick={goToNextImage}
            >
              <FiChevronRight />
            </button>
            <Image
              src={post.images[currentImageIndex]}
              width={600}
              height={600}
              className="w-full h-full object-contain"
              alt={`Post Image ${currentImageIndex + 1}`}
            />
          </div>
        </div>
      )}

      {/* Post Description */}
      {onEdit || onDelete ? (
        <p className="text-gray-700 text-sm sm:text-base mb-4 sm:mb-5 break-words overflow-wrap-anywhere line-clamp-2 md:line-clamp-4">
          {post.content}
        </p>
      ) : (
        <p className="text-gray-700 text-sm sm:text-base mb-4 sm:mb-5 break-words overflow-wrap-anywhere whitespace-pre-wrap">
          {post.content}
        </p>
      )}

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 sm:gap-3">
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
            <div className="flex items-center gap-1 bg-gray-100 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full cursor-pointer hover:bg-gray-200">
              <FiMessageCircle className="text-base sm:text-lg" />{" "}
              <b>{commentCount}</b>
            </div>
          </CreateComment>
          <Share
            postId={post.id}
            initialShareCount={post.shares}
            shareUrl={`${getFrontendUrl()}/post/${post.id}`}
            onSuccess={() => setShareCount((prev) => prev + 1)}
          >
            <div className="flex items-center gap-1 bg-gray-100 px-2 sm:px-3 py-1 sm:py-1.5 rounded-full cursor-pointer hover:bg-gray-200">
              <FiShare2 className="text-base sm:text-lg" /> <b>{shareCount}</b>
            </div>
          </Share>
        </div>

        {/* View Counter */}
        <div className="flex items-center gap-1 text-gray-500 text-sm">
          <FiEye className="h-4 w-4" />
          <span>{post.viewCount || 0}</span>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      {onDelete && (
        <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete Post</AlertDialogTitle>
              <AlertDialogDescription>
                Are you sure you want to delete this post? This action cannot be undone.
                The post will be permanently removed from the database.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDeletePost}
                disabled={isDeleting}
                className="bg-red-600 hover:bg-red-700"
              >
                {isDeleting ? "Deleting..." : "Delete Forever"}
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}

      {canReport && (
        <ReportContentModal
          open={isReportDialogOpen}
          onOpenChange={setIsReportDialogOpen}
          targetType="post"
          targetId={post.id}
        />
      )}
    </section>
  );
};

export default PostSection;
