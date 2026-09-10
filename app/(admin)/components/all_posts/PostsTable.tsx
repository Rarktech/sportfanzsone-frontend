"use client";

import React, { useEffect, useState, useCallback } from "react";
import DataTable, { TableColumn } from "react-data-table-component";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/app/components/ui/card";
import { Badge } from "@/app/components/ui/badge";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Trash2, Eye, Heart, MessageCircle, Share, Pin, PinOff } from "lucide-react";
import Swal from "sweetalert2";
import clientFetcher from "@/lib/clientFetcher";

interface Post {
  id: string;
  title: string;
  content: string;
  link: string | null;
  createdAt: string;
  likes: number;
  shares: number;
  commentCount: number;
  viewCount: number;
  pinned: boolean;
  images: string[];
  author: {
    id: string;
    name: string;
    username: string;
    profileImageUrl: string;
  } | null;
  club: {
    id: string;
    name: string;
  } | null;
}

interface ApiResponse {
  posts: Post[];
  totalPosts: number;
  currentPage: number;
  totalPages: number;
}

export function PostsTable() {
  const [data, setData] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState("");
  const [totalRows, setTotalRows] = useState(0);
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const [showPreview, setShowPreview] = useState(false);

  const handleDelete = async (postId: string, postTitle: string) => {
    const result = await Swal.fire({
      title: "Delete Post",
      text: `Are you sure you want to delete "${postTitle}"? This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        await clientFetcher(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/delete_post/${postId}`,
          "POST"
        );

        Swal.fire("Deleted!", "The post has been deleted.", "success");
        fetchPosts(currentPage, searchTerm);
      } catch (error) {
        console.error("Error deleting post:", error);
        Swal.fire("Error!", "Failed to delete post.", "error");
      }
    }
  };

  const handleTogglePin = async (postId: string, currentPinned: boolean) => {
    try {
      const result = await clientFetcher<{ status: string; message: string; pinned: boolean }>(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/toggle_pinned_post/${postId}`,
        "POST"
      );

      if (result.status === "success") {
        Swal.fire({
          icon: "success",
          title: "Success!",
          text: result.message,
          timer: 1500,
          showConfirmButton: false,
        });
        
        // Update the local state
        setData((prevData) =>
          prevData.map((post) =>
            post.id === postId ? { ...post, pinned: result.pinned } : post
          )
        );
      }
    } catch (error) {
      console.error("Error toggling pin:", error);
      Swal.fire("Error!", "Failed to toggle pin status.", "error");
    }
  };

  const columns: TableColumn<Post>[] = [
  {
    name: "Title",
    cell: (row) => (
      <div
        className="w-full cursor-pointer hover:text-blue-600 transition-colors pr-6"
        onClick={() => {
          setSelectedPost(row);
          setShowPreview(true);
        }}
      >
        <div className="flex items-center gap-2">
          <div className="font-medium text-sm truncate" title={row.title}>
            {row.title}
          </div>
          {row.pinned && (
            <Badge variant="default" className="bg-yellow-500 text-white text-xs px-1.5 py-0.5">
              <Pin className="w-3 h-3 mr-1" />
              Pinned
            </Badge>
          )}
        </div>
        <div className="text-xs text-gray-500 truncate" title={row.content}>
          {row.content.substring(0, 50)}...
        </div>
      </div>
    ),
    sortable: true,
    width: "350px",
  },
    {
      name: "Author",
      cell: (row) => (
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0">
            <span className="text-xs font-medium">
              {row.author?.name?.charAt(0) || "?"}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium truncate">{row.author?.name || "Unknown"}</div>
            <div className="text-xs text-gray-500 truncate">@{row.author?.username || "unknown"}</div>
          </div>
        </div>
      ),
      sortable: true,
      width: "200px",
    },
    {
      name: "Club",
      cell: (row) => (
        <div>
          {row.club ? (
            <Badge variant="secondary" className="text-xs">
              {row.club.name}
            </Badge>
          ) : (
            <span className="text-gray-400 text-xs">No club</span>
          )}
        </div>
      ),
      sortable: true,
      width: "120px",
    },
    {
      name: "Engagement",
      cell: (row) => (
        <div className="flex items-center gap-2 text-xs">
          <div className="flex items-center gap-1">
            <Heart className="w-3.5 h-3.5 text-red-500" />
            <span>{row.likes}</span>
          </div>
          <div className="flex items-center gap-1">
            <MessageCircle className="w-3.5 h-3.5 text-blue-500" />
            <span>{row.commentCount}</span>
          </div>
          <div className="flex items-center gap-1">
            <Share className="w-3.5 h-3.5 text-green-500" />
            <span>{row.shares}</span>
          </div>
          <div className="flex items-center gap-1">
            <Eye className="w-3.5 h-3.5 text-gray-500" />
            <span>{row.viewCount}</span>
          </div>
        </div>
      ),
      sortable: true,
      width: "180px",
    },
    {
      name: "Created",
      cell: (row) => (
        <div className="text-xs text-gray-600">
          {new Date(row.createdAt).toLocaleDateString()}
        </div>
      ),
      sortable: true,
      width: "110px",
    },
    {
      name: "Actions",
      cell: (row) => (
        <div className="flex items-center gap-2">
          <Button
            variant={row.pinned ? "default" : "outline"}
            size="sm"
            onClick={() => handleTogglePin(row.id, row.pinned)}
            className={`h-8 px-2 ${row.pinned ? "bg-yellow-500 hover:bg-yellow-600" : ""}`}
            title={row.pinned ? "Unpin post" : "Pin post"}
          >
            {row.pinned ? (
              <PinOff className="w-3 h-3" />
            ) : (
              <Pin className="w-3 h-3" />
            )}
          </Button>
          <Button
            variant="destructive"
            size="sm"
            onClick={() => handleDelete(row.id, row.title)}
            className="h-8 px-2"
          >
            <Trash2 className="w-3 h-3" />
          </Button>
        </div>
      ),
      width: "120px",
    },
  ];

  const fetchPosts = useCallback(async (page: number, search: string) => {
    setLoading(true);
    try {
      const result: ApiResponse = await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/admin/all_posts?page=${page}&limit=${perPage}&search=${search}`,
        "GET"
      );
      
      setData(result.posts);
      setTotalRows(result.totalPosts);
    } catch (error) {
      console.error("Error fetching posts:", error);
      setData([]);
    } finally {
      setLoading(false);
    }
  }, [perPage]);

  useEffect(() => {
    fetchPosts(currentPage, searchTerm);
  }, [currentPage, perPage, searchTerm, fetchPosts]);

  const handlePageChange = (page: number) => setCurrentPage(page);
  const handlePerRowsChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
  };

  const PostPreviewModal = () => {
    if (!selectedPost || !showPreview) return null;

    // Extract YouTube video ID from link
    const getYouTubeId = (url: string | null) => {
      if (!url) return null;
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
      const match = url.match(regExp);
      return match && match[2].length === 11 ? match[2] : null;
    };

    const youtubeId = getYouTubeId(selectedPost.link);

    return (
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
        onClick={() => setShowPreview(false)}
      >
        <div 
          className="bg-white rounded-lg shadow-xl max-w-3xl w-full max-h-[85vh] overflow-y-auto"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-2xl font-bold">Post Preview</h2>
              <button
                onClick={() => setShowPreview(false)}
                className="text-gray-500 hover:text-gray-700 text-2xl"
              >
                ×
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-gray-600">Title</label>
                <p className="text-lg font-medium mt-1">{selectedPost.title}</p>
              </div>
              
              <div>
                <label className="text-sm font-semibold text-gray-600">Content</label>
                <p className="text-base mt-1 whitespace-pre-wrap">{selectedPost.content}</p>
              </div>
              
              {/* YouTube Video Preview */}
              {youtubeId && (
                <div>
                  <label className="text-sm font-semibold text-gray-600">YouTube Video</label>
                  <div className="mt-2 aspect-video w-full">
                    <iframe
                      width="100%"
                      height="100%"
                      src={`https://www.youtube.com/embed/${youtubeId}?modestbranding=1&rel=0&playsinline=1`}
                      title="YouTube video player"
                      frameBorder="0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="rounded-lg"
                    ></iframe>
                  </div>
                </div>
              )}
              
              {/* External Link (if not YouTube) */}
              {selectedPost.link && !youtubeId && (
                <div>
                  <label className="text-sm font-semibold text-gray-600">External Link</label>
                  <a 
                    href={selectedPost.link} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline text-sm mt-1 block break-all"
                  >
                    {selectedPost.link}
                  </a>
                </div>
              )}
              
              {/* Post Images */}
              {selectedPost.images && selectedPost.images.length > 0 && (
                <div>
                  <label className="text-sm font-semibold text-gray-600">Images</label>
                  <div className="mt-2 grid grid-cols-2 gap-2">
                    {selectedPost.images.map((image, index) => (
                      <img
                        key={index}
                        src={image}
                        alt={`Post image ${index + 1}`}
                        className="w-full h-48 object-cover rounded-lg"
                      />
                    ))}
                  </div>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600">Author</label>
                  <p className="text-sm mt-1">
                    {selectedPost.author?.name} (@{selectedPost.author?.username})
                  </p>
                </div>
                
                <div>
                  <label className="text-sm font-semibold text-gray-600">Club</label>
                  <p className="text-sm mt-1">
                    {selectedPost.club?.name || "No club"}
                  </p>
                </div>
              </div>
              
              <div className="grid grid-cols-4 gap-4">
                <div>
                  <label className="text-sm font-semibold text-gray-600">Likes</label>
                  <p className="text-sm mt-1">{selectedPost.likes}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Comments</label>
                  <p className="text-sm mt-1">{selectedPost.commentCount}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Shares</label>
                  <p className="text-sm mt-1">{selectedPost.shares}</p>
                </div>
                <div>
                  <label className="text-sm font-semibold text-gray-600">Views</label>
                  <p className="text-sm mt-1">{selectedPost.viewCount}</p>
                </div>
              </div>
              
              <div>
                <label className="text-sm font-semibold text-gray-600">Created</label>
                <p className="text-sm mt-1">
                  {new Date(selectedPost.createdAt).toLocaleDateString()} at{" "}
                  {new Date(selectedPost.createdAt).toLocaleTimeString()}
                </p>
              </div>
            </div>
            
            <div className="flex gap-3 mt-6 pt-4 border-t">
              <Button
                variant="outline"
                onClick={() => setShowPreview(false)}
                className="flex-1"
              >
                Close
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  setShowPreview(false);
                  handleDelete(selectedPost.id, selectedPost.title);
                }}
                className="flex-1"
              >
                Delete Post
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <Card className="@container/card">
      <CardHeader className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <CardTitle>Posts</CardTitle>
          <CardDescription>Manage and review all platform posts</CardDescription>
        </div>
        <Input
          placeholder="Search posts..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-sm"
        />
      </CardHeader>
      <CardContent>
        <div className="border-1 border-gray-300 rounded-xl overflow-hidden">
          <DataTable
            columns={columns}
            data={data}
            progressPending={loading}
            pagination
            paginationServer
            paginationTotalRows={totalRows}
            paginationDefaultPage={currentPage}
            onChangePage={handlePageChange}
            onChangeRowsPerPage={handlePerRowsChange}
            highlightOnHover
          />
        </div>
      </CardContent>
      {showPreview && <PostPreviewModal />}
    </Card>
  );
}