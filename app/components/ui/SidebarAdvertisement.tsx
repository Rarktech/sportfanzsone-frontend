"use client";
import { useState } from "react";
import Image from "next/image";
import { Advertisement } from "@/types";

interface SidebarAdvertisementProps {
  advertisement: Advertisement;
  onAdClick?: (adId: string) => void;
}

const SidebarAdvertisement = ({ advertisement, onAdClick }: SidebarAdvertisementProps) => {
  const [isLoading, setIsLoading] = useState(false);

  const handleClick = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    
    try {
      // Track the click
      await fetch(`${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/root/track_ad_click/${advertisement.id}`, {
        method: "POST",
      });
      
      // Call the callback if provided
      if (onAdClick) {
        onAdClick(advertisement.id);
      }
      
      // Open the ad link if it exists
      if (advertisement.linkUrl) {
        window.open(advertisement.linkUrl, "_blank");
      }
    } catch (error) {
      console.error("Error tracking ad click:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div 
      className="relative bg-white rounded-lg border border-gray-200 shadow-sm cursor-pointer hover:shadow-md transition-shadow group mb-4"
      onClick={handleClick}
    >
      {/* Advertisement Label */}
      <div className="absolute top-2 right-2 z-10">
        <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
          Ad
        </span>
      </div>
      
      {/* Ad Image */}
      <div className="relative w-full h-32 overflow-hidden rounded-t-lg">
        <Image
          src={advertisement.imageUrl}
          alt={advertisement.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      
      {/* Ad Content */}
      <div className="p-3">
        <h3 className="font-semibold text-gray-900 mb-1 line-clamp-2 text-sm">
          {advertisement.title}
        </h3>
        {advertisement.description && (
          <p className="text-xs text-gray-600 line-clamp-2">
            {advertisement.description}
          </p>
        )}
      </div>
      
      {/* Loading Overlay */}
      {isLoading && (
        <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center rounded-lg">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
        </div>
      )}
    </div>
  );
};

export default SidebarAdvertisement;
