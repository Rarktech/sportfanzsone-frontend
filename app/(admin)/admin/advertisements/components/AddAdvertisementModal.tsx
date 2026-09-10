"use client";
import { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import clientFetcher from "@/lib/clientFetcher";
import DropzoneUploader from "@/app/(admin)/components/DropzoneUploader";
import {
  AD_TYPE_TOPICS_CARD,
  AD_TYPE_SIDEBAR_RECTANGLE,
  AD_TYPE_HOMEPAGE_SMALL_RECTANGLE,
  AD_TYPE_HOMEPAGE_LARGE_HORIZONTAL,
  AD_TYPE_HERO_MOBILE,
} from "@/lib/ads/constants";

interface AddAdvertisementModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

export default function AddAdvertisementModal({
  isOpen,
  onClose,
  onSuccess,
}: AddAdvertisementModalProps) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    linkUrl: "",
    adType: AD_TYPE_TOPICS_CARD,
    targetAudience: "all",
    targetClubIds: "",
    startDate: "",
    endDate: "",
    priority: "1",
  });
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      linkUrl: "",
      adType: AD_TYPE_TOPICS_CARD,
      targetAudience: "all",
      targetClubIds: "",
      startDate: "",
      endDate: "",
      priority: "1",
    });
    setImage(null);
    setLoading(false);
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted", { formData, image });
    
    if (!formData.title.trim()) {
      alert("Please enter a title");
      return;
    }
    
    if (!image) {
      alert("Please select an image");
      return;
    }

    setLoading(true);
    try {
      const formDataToSend = new FormData();
      formDataToSend.append("title", formData.title);
      formDataToSend.append("description", formData.description);
      formDataToSend.append("linkUrl", formData.linkUrl);
      formDataToSend.append("adType", formData.adType);
      formDataToSend.append("targetAudience", formData.targetAudience);
      formDataToSend.append("targetClubIds", formData.targetClubIds);
      formDataToSend.append("startDate", formData.startDate);
      formDataToSend.append("endDate", formData.endDate);
      formDataToSend.append("priority", formData.priority);
      formDataToSend.append("image", image);

      console.log("Sending request to:", `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/admin/add_advertisement`);

      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/admin/add_advertisement`,
        "POST",
        formDataToSend
      );

      console.log("Advertisement created successfully");
      alert("Advertisement created successfully!");
      onSuccess();
    } catch (error) {
      console.error("Error creating advertisement:", error);
      alert("Error creating advertisement: " + (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !mounted) return null;

  const modalContent = (
    <div 
      className="fixed inset-0 z-[9999] overflow-y-auto"
      style={{ zIndex: 9999 }}
    >
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div 
          className="fixed inset-0 transition-opacity z-[9998]" 
          onClick={handleClose}
        >
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <div 
          className="relative inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full z-[9999]"
          style={{ zIndex: 9999, position: 'relative' }}
          onClick={(e) => e.stopPropagation()}
        >
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="sm:flex sm:items-start">
                <div className="mt-3 text-center sm:mt-0 sm:text-left w-full">
                  <h3 className="text-lg leading-6 font-medium text-gray-900 mb-4">
                    Add Advertisement
                  </h3>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Title *
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.title}
                        onChange={(e) =>
                          setFormData({ ...formData, title: e.target.value })
                        }
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Description
                      </label>
                      <textarea
                        value={formData.description}
                        onChange={(e) =>
                          setFormData({ ...formData, description: e.target.value })
                        }
                        rows={3}
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Link URL
                      </label>
                      <input
                        type="url"
                        value={formData.linkUrl}
                        onChange={(e) =>
                          setFormData({ ...formData, linkUrl: e.target.value })
                        }
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Ad Type *
                      </label>
                      <select
                        required
                        value={formData.adType}
                        onChange={(e) =>
                          setFormData({ ...formData, adType: e.target.value })
                        }
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value={AD_TYPE_TOPICS_CARD}>Topics Card</option>
                        <option value={AD_TYPE_SIDEBAR_RECTANGLE}>Sidebar Rectangle</option>
                        <option value={AD_TYPE_HOMEPAGE_SMALL_RECTANGLE}>homepage small rectangle</option>
                        <option value={AD_TYPE_HOMEPAGE_LARGE_HORIZONTAL}>homepage large horizontal (hero ads)</option>
                        <option value={AD_TYPE_HERO_MOBILE}>hero ads mobile</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Target Audience *
                      </label>
                      <select
                        required
                        value={formData.targetAudience}
                        onChange={(e) =>
                          setFormData({ ...formData, targetAudience: e.target.value })
                        }
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      >
                        <option value="all">All Users</option>
                        <option value="specific_clubs">Specific Clubs</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Priority (1-10)
                      </label>
                      <input
                        type="number"
                        min="1"
                        max="10"
                        value={formData.priority}
                        onChange={(e) =>
                          setFormData({ ...formData, priority: e.target.value })
                        }
                        className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700">
                        Image *
                      </label>
                      <DropzoneUploader
                        onFileSelect={setImage}
                        file={image}
                        accept={{ "image/*": [".jpeg", ".jpg", ".png", ".webp"] }}
                        label="Click or drag image here"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-base font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 sm:ml-3 sm:w-auto sm:text-sm disabled:opacity-50"
              >
                {loading ? "Creating..." : "Create Advertisement"}
              </button>
              <button
                type="button"
                onClick={handleClose}
                className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
