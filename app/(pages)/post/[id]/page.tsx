"use client";

import { useEffect, useState, useContext, Suspense } from "react";
import { useParams, useSearchParams } from "next/navigation";
import PostSection from "@/app/(pages)/components/posts/PostSection";
import CommentSection from "@/app/(pages)/components/posts/CommentSection";
import clientFetcher from "@/lib/clientFetcher";
import { Post, Comment } from "@/types";
import { UserContext } from "@/app/context/UserContext";
import LoadingScreen from "@/app/components/ui/LoadingScreen";

function PostPageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const postId = params?.id as string;
  const highlightCommentId = searchParams?.get("highlightComment") || undefined;
  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user: currentUser } = useContext(UserContext);

  useEffect(() => {
    const fetchPostData = async () => {
      try {
        const [postResponse, commentsResponse] = await Promise.all([
          clientFetcher<{ post: Post }>(
            `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/root/get_post/${postId}`
          ),
          clientFetcher<{ comments: Comment[] }>(
            `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/root/get_comment/${postId}`
          )
        ]);

        setPost(postResponse?.post || null);
        setComments(commentsResponse?.comments || []);
      } catch (err) {
        console.error("Failed to fetch post data:", err);
        setError("Failed to load post");
      } finally {
        setLoading(false);
      }
    };

    if (postId) {
      fetchPostData();
    }
  }, [postId]);

  if (loading) {
    return <LoadingScreen size="medium" />;
  }

  if (error || !post) {
    return (
      <main className="font-medium max-w-400 mx-auto">
        <div className="text-center py-20">
          <h1 className="text-2xl font-bold mb-4">Post not found</h1>
          <p className="text-gray-600">The post you're looking for doesn't exist or has been removed.</p>
        </div>
      </main>
    );
  }

  const isOwner = currentUser?.id === post.user?.id;
  
  return (
    <main className="font-medium max-w-400 mx-auto">
      <PostSection 
        post={post} 
        isOwner={isOwner}
      />
      {comments.map((comment) => (
        <CommentSection
          key={comment.id}
          comment={comment}
          postId={postId}
          highlightCommentId={highlightCommentId}
        />
      ))}
    </main>
  );
}

export default function PostsPage() {
  return (
    <Suspense fallback={<LoadingScreen size="medium" />}>
      <PostPageContent />
    </Suspense>
  );
}
