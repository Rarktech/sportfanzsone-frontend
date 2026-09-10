"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useDropzone } from "react-dropzone";
import { FiArrowRight, FiPlus, FiLink, FiImage, FiX } from "react-icons/fi";
import { getYouTubeThumbnail, isValidYouTubeUrl } from "@/lib/utils";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { Textarea } from "@/app/components/ui/textarea";
import UserAvatar from "@/app/components/ui/UserAvatar";
import ClubsDropdown from "@/app/components/ui/ClubsDropdown";
import PostFiles from "@/app/components/ui/PostFiles";
import { postSchema, PostSchema } from "@/lib/validation/postSchema";
import Swal from "sweetalert2";
import { usePostStore } from "@/stores/postStore";
import { Post } from "@/types";

// Maximum number of files allowed
const MAX_FILES = 10;

type Props = {
  user: {
    firstName: string;
    middleName: string;
    lastName: string;
    profileImageUrl: string;
  };
  post: Post;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
};

const EditPost = ({ user, post, isOpen, onClose, onSuccess }: Props) => {
  const router = useRouter();
  const { removePost } = usePostStore();
  const [postData, setPostData] = useState<PostSchema>({
    title: post.title || "",
    content: post.content || "",
    link: post.link || "",
    clubId: post.clubId || post.club?.id || "",
    files: [] as File[],
  });
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<
    Partial<Record<keyof PostSchema, string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [existingImages, setExistingImages] = useState<string[]>(post.images || []);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);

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

  // Handle file drop with limit
  const onDrop = useCallback((acceptedFiles: File[]) => {
    setPostData((prev) => {
      const currentFileCount = prev.files.length;
      const filesToAdd = acceptedFiles.slice(0, MAX_FILES - currentFileCount);
      if (acceptedFiles.length > MAX_FILES - currentFileCount) {
        Toast.fire({
          icon: "warning",
          title: `You can only upload up to ${MAX_FILES} files.`,
        });
      }
      const updatedFiles = [...prev.files, ...filesToAdd];
      return { ...prev, files: updatedFiles };
    });
  }, []);

  // Configure react-dropzone
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [],
      "video/*": [],
    },
    multiple: true,
    noClick: true,
    maxFiles: MAX_FILES,
  });

  // Update thumbnail when link changes
  useEffect(() => {
    if (postData.link) {
      if (isValidYouTubeUrl(postData.link)) {
        const thumbnail = getYouTubeThumbnail(postData.link);
        setThumbnailUrl(thumbnail);
        setErrors((prev) => ({ ...prev, link: "" }));
      } else {
        setThumbnailUrl(null);
        setErrors((prev) => ({
          ...prev,
          link: "Please enter a valid YouTube URL",
        }));
      }
    } else {
      setThumbnailUrl(null);
      setErrors((prev) => ({ ...prev, link: "" }));
    }
  }, [postData.link]);

  const validatePostData = () => {
    const result = postSchema.safeParse(postData);
    if (!result.success) {
      const fieldErrors: typeof errors = {};
      result.error.issues.forEach((issue) => {
        const key = issue.path[0] as keyof typeof postData;
        fieldErrors[key] = issue.message;
      });
      setErrors(fieldErrors);
      return false;
    }

    // Only validate YouTube URL if link is provided and not empty
    if (postData.link && postData.link.trim() !== "" && !isValidYouTubeUrl(postData.link)) {
      setErrors((prev) => ({
        ...prev,
        link: "Please enter a valid YouTube URL",
      }));
      return false;
    }

    setErrors({});
    return true;
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setPostData((prev) => {
      const updated = { ...prev, [name]: value };
      const result = postSchema.safeParse(updated);
      if (!result.success) {
        const fieldError = result.error.issues.find((i) => i.path[0] === name);
        setErrors((prevErrors) => ({
          ...prevErrors,
          [name]: fieldError?.message || "",
        }));
      } else if (name === "link" && value && value.trim() !== "" && !isValidYouTubeUrl(value)) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          link: "Please enter a valid YouTube URL",
        }));
      } else {
        setErrors((prevErrors) => ({ ...prevErrors, [name]: "" }));
      }
      return updated;
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (!selectedFiles) return;

    const newFiles = Array.from(selectedFiles);
    setPostData((prev) => {
      const currentFileCount = prev.files.length;
      const filesToAdd = newFiles.slice(0, MAX_FILES - currentFileCount);
      if (newFiles.length > MAX_FILES - currentFileCount) {
        Toast.fire({
          icon: "warning",
          title: `You can only upload up to ${MAX_FILES} files.`,
        });
      }
      const updatedFiles = [...prev.files, ...filesToAdd];
      return { ...prev, files: updatedFiles };
    });
  };

  const handleChange = <K extends keyof typeof postData>(
    key: K,
    value: (typeof postData)[K]
  ) => {
    setPostData((prev) => {
      const updatedForm = { ...prev, [key]: value };
      const result = postSchema.safeParse(updatedForm);
      if (!result.success) {
        const fieldError = result.error.issues.find(
          (issue) => issue.path[0] === key
        );
        setErrors((prevErrors) => ({
          ...prevErrors,
          [key]: fieldError?.message || "",
        }));
      } else if (key === "link" && value && value.trim() !== "" && !isValidYouTubeUrl(value)) {
        setErrors((prevErrors) => ({
          ...prevErrors,
          [key]: "Please enter a valid YouTube URL",
        }));
      } else {
        setErrors((prevErrors) => ({
          ...prevErrors,
          [key]: "",
        }));
      }
      return updatedForm;
    });
  };

  const handleRemoveFile = (index: number) => {
    setPostData((prev) => {
      const updatedFiles = [...prev.files];
      updatedFiles.splice(index, 1);
      return { ...prev, files: updatedFiles };
    });
  };

  const handleRemoveExistingImage = (imageUrl: string) => {
    setExistingImages((prev) => prev.filter((img) => img !== imageUrl));
    setImagesToDelete((prev) => [...prev, imageUrl]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Clear any existing errors first
    setErrors({});
    
    if (!validatePostData()) {
      Toast.fire({
        icon: "error",
        title: "Please check the form data and try again",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("postId", post.id);
      formData.append("title", postData.title);
      formData.append("content", postData.content);
      formData.append("link", postData.link);
      formData.append("clubId", postData.clubId);
      formData.append("imagesToDelete", JSON.stringify(imagesToDelete));
      postData.files.forEach((file) => {
        formData.append("files", file);
      });

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/edit_post`,
        {
          method: "PUT",
          credentials: "include",
          body: formData,
        }
      );

      const data = await res.json();
      console.log("Edit post response:", data);

      if (res.ok || data.status === "success") {
        Toast.fire({
          icon: "success",
          title: "Post updated successfully!",
        });
        onClose();
        if (onSuccess) {
          onSuccess();
        }
        router.refresh();
      } else {
        console.error("Edit post error response:", data);
        
        if (data?.errors?.length > 0) {
          const fieldErrors: Partial<typeof errors> = {};
          data.errors.forEach(
            (error: { field: keyof typeof postData; message: string }) => {
              fieldErrors[error.field] = error.message;
            }
          );
          setErrors((prevErrors) => ({ ...prevErrors, ...fieldErrors }));
        }

        Toast.fire({
          icon: "error",
          title: data.message || "Failed to update post. Please check your input.",
        });
      }
    } catch (err: { message?: string } | any) {
      console.error("Error updating post:", err);
      Toast.fire({
        icon: "error",
        title: err?.message || "Failed to update post",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent
          className={`w-full max-w-full h-full sm:max-h-[90vh] sm:h-fit sm:max-w-[600px] rounded-none sm:rounded-lg overflow-y-auto overflow-x-hidden ${
            isDragActive
              ? "bg-gray-100 border-2 border-dashed border-primary"
              : ""
          }`}
          {...getRootProps()}
        >
        <form onSubmit={handleSubmit}>
          <input {...getInputProps()} />
          {isDragActive && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80">
              <p className="text-primary font-semibold">Drop your files here</p>
            </div>
          )}
          
            <DialogTitle className="sr-only">Edit Post</DialogTitle>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold">Edit Post</h2>
              <button
                type="button"
                onClick={onClose}
                className="p-1 hover:bg-gray-100 rounded-full"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>

          <div className="flex items-center gap-2 mb-4">
            <div className="w-15 h-15 rounded-full overflow-hidden">
              <UserAvatar
                alt={`${user.firstName?.[0]}${user.lastName?.[0]}`}
                src={user.profileImageUrl}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1">
              <div className="text-sm font-bold text-primary border-[0.5px] border-primary w-fit rounded-lg bg-gray-50 p-2 px-4 cursor-not-allowed opacity-75">
                {post.club?.name || post.clubId || "Club not found"}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                You cannot change the club after posting
              </p>
            </div>
          </div>

          <Input
            id="postTitle"
            placeholder="Post Title"
            className="mb-1"
            name="title"
            value={postData.title}
            onChange={handleInputChange}
          />
          {errors.title && (
            <p className="text-red-500 text-sm mb-2">{errors.title}</p>
          )}

          <Textarea
            id="postContent"
            placeholder="Write your post here..."
            className="text-lg md:text-xl resize-none border-none shadow-none focus:outline-none focus:ring-0 focus-visible:ring-0 p-0 min-h-[120px] max-h-[300px] overflow-y-auto w-full break-words overflow-wrap-anywhere"
            autoFocus
            name="content"
            value={postData.content}
            onChange={handleInputChange}
            style={{
              height: 'auto',
              minHeight: '120px',
              maxHeight: '300px',
              wordWrap: 'break-word',
              overflowWrap: 'anywhere',
              whiteSpace: 'pre-wrap'
            }}
            onInput={(e) => {
              const target = e.target as HTMLTextAreaElement;
              target.style.height = 'auto';
              target.style.height = Math.min(target.scrollHeight, 300) + 'px';
            }}
          />
          {errors.content && (
            <p className="text-red-500 text-sm mt-1">{errors.content}</p>
          )}

          {/* Existing Images */}
          {existingImages.length > 0 && (
            <div className="mb-4">
              <h3 className="text-sm font-semibold mb-2">Current Images:</h3>
              <div className="flex flex-wrap gap-2">
                {existingImages.map((image, index) => (
                  <div key={index} className="relative">
                    <img
                      src={image}
                      alt={`Existing image ${index + 1}`}
                      className="w-20 h-20 object-cover rounded-lg border"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveExistingImage(image)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      <FiX className="h-3 w-3" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <PostFiles
            files={postData.files}
            handleRemoveFile={handleRemoveFile}
          />

          {thumbnailUrl && (
            <div className="mb-3">
              <img
                src={thumbnailUrl}
                alt="YouTube video thumbnail"
                className="w-full max-w-[300px] h-auto rounded-lg"
              />
            </div>
          )}

          <div className="flex items-center border-gray-200 border-1 rounded-lg transition-all cursor-pointer mb-3">
            <FiLink className="ml-3" />
            <Input
              className="border-none outline-none shadow-none focus:outline-none focus:ring-0 focus-visible:ring-0"
              type="text"
              placeholder="YouTube link (optional)"
              name="link"
              value={postData.link}
              onChange={handleInputChange}
            />
          </div>
          {errors.link && (
            <p className="text-red-500 text-sm mt-1 mb-2">{errors.link}</p>
          )}

          <DialogFooter>
            <div className="flex items-center justify-between w-full">
              <div className="flex items-center">
                <input
                  id="media-upload"
                  type="file"
                  accept="image/*,video/*"
                  className="hidden"
                  onChange={handleFileChange}
                  name="files"
                  multiple
                />
                <label htmlFor="media-upload">
                  <div className="p-2 hover:bg-primary/20 rounded-lg transition-all cursor-pointer">
                    <FiImage />
                  </div>
                </label>
              </div>

              <Button
                type="submit"
                className="bg-primary text-white cursor-pointer hover:bg-primary/80 hover:text-white transition-all"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Updating..." : "Update Post"}
                <FiArrowRight className="ml-2" />
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditPost;
