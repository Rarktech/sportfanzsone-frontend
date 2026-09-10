"use client";

import { useEffect, useState, useContext } from "react";
import { useRouter } from "next/navigation";
import PostSection from "@/app/(pages)/components/posts/PostSection";
import { Post } from "@/types";
import { usePostStore } from "@/stores/postStore";
import clientFetcher from "@/lib/clientFetcher";
import Swal from "sweetalert2";
import EditPost from "@/app/components/ui/EditPost";
import { UserContext } from "@/app/context/UserContext";

type Props = {
  userId: string;
  initialPosts: Post[] | null | undefined;
};

const PostsSection = ({ userId, initialPosts }: Props) => {
  const router = useRouter();
  const { posts, setPosts, removePost } = usePostStore();
  const [isLoading, setIsLoading] = useState(false);
  const [editingPost, setEditingPost] = useState<Post | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const { user: currentUser } = useContext(UserContext);

  // Initialize posts and fetch if empty
  useEffect(() => {
    if (initialPosts && initialPosts.length > 0) {
      setPosts(initialPosts);
    } else if (userId) {
      // Fetch all posts if none provided
      const fetchAllPosts = async () => {
        setIsLoading(true);
        try {
          const response = await clientFetcher<{ posts: Post[] }>(
            `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_user_posts/${userId}`
          );
          setPosts(response?.posts || []);
        } catch (error) {
          console.error("Failed to fetch posts:", error);
        } finally {
          setIsLoading(false);
        }
      };
      fetchAllPosts();
    }
  }, [initialPosts, setPosts, userId]);

  // Handle delete post
  const handleDeletePost = async (postId: string) => {
    try {
      const response = await clientFetcher<{ status: string; message?: string }>(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/user/delete_post`,
        "DELETE",
        { postId }
      );

      if (response?.status === "success") {
        removePost(postId);
      } else {
        throw new Error(response?.message || "Failed to delete post");
      }
    } catch (error) {
      console.error("Error deleting post:", error);
      throw error;
    }
  };

  // Handle edit post
  const handleEditPost = (post: Post) => {
    setEditingPost(post);
    setIsEditModalOpen(true);
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setEditingPost(null);
  };

  const handleEditSuccess = () => {
    // Refresh the posts or update the specific post
    router.refresh();
  };

  // Ensure posts is an array
  const safePosts = Array.isArray(posts) ? posts : [];

  if (safePosts.length === 0 && !isLoading) {
    return (
      <section className="p-10 text-center text-gray-500">
        No posts to display.
      </section>
    );
  }

  const handlePostClick = (e: React.MouseEvent, postId: string) => {
    // Prevent navigation if clicking on interactive elements
    const target = e.target as HTMLElement;
    if (
      target.closest('button') || 
      target.closest('a') || 
      target.closest('[role="button"]') || 
      target.closest('[data-no-navigate]') ||
      target.closest('[role="menuitem"]') ||
      target.closest('[data-radix-dropdown-menu-content]') ||
      target.closest('[data-radix-dropdown-menu-trigger]')
    ) {
      return;
    }
    router.push(`/post/${postId}`);
  };

  return (
    <section className="p-2 md:p-10 px-0 font-medium max-w-350 mx-auto @container">
      {safePosts.map((post, index) => {
        // Since this is the user dashboard, all posts belong to the current user
        // We can safely set isOwner to true for all posts here
        const isOwner = true;
        
        
        return (
          <div
            key={index}
            onClick={(e) => handlePostClick(e, post.id)}
            className="cursor-pointer"
          >
            <PostSection
              className="bg-white border-2 border-gray-200 rounded-xl p-5 md:p-7.5 mb-5"
              post={post}
              showBackbutton={false}
              isOwner={isOwner}
              onEdit={handleEditPost}
              onDelete={handleDeletePost}
            />
          </div>
        );
      })}
      {isLoading && (
        <div className="text-center text-gray-500">Loading posts...</div>
      )}

      {/* Edit Post Modal */}
      {editingPost && currentUser && (
        <EditPost
          user={currentUser}
          post={editingPost}
          isOpen={isEditModalOpen}
          onClose={handleCloseEditModal}
          onSuccess={handleEditSuccess}
        />
      )}
    </section>
  );
};

export default PostsSection;
