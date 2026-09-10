"use client";
import { useState, useEffect } from "react";
import { Advertisement } from "@/types";
import { AdType } from "@/lib/ads/constants";
import clientFetcher from "@/lib/clientFetcher";
import { getApiUrl } from "@/lib/apiConfig";
import AdvertisementCard from "./AdvertisementCard";
import SidebarAdvertisement from "./SidebarAdvertisement";

interface AdvertisementsDisplayProps {
  adType: AdType;
  clubId?: string;
  className?: string;
}

const AdvertisementsDisplay = ({ adType, clubId, className = "" }: AdvertisementsDisplayProps) => {
  const [advertisements, setAdvertisements] = useState<Advertisement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAdvertisements = async () => {
      try {
        const params = new URLSearchParams({
          adType,
          ...(clubId && { clubId }),
        });

        const response = await clientFetcher<{ advertisements: Advertisement[] }>(
          `${getApiUrl("/api/root/get_advertisements")}?${params}`,
          "GET"
        );

        setAdvertisements(response.advertisements || []);
      } catch (error) {
        console.error("Error fetching advertisements:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchAdvertisements();
  }, [adType, clubId]);

  if (loading) {
    return (
      <div className={`${className}`}>
        <div className="animate-pulse bg-gray-200 rounded-lg h-48"></div>
      </div>
    );
  }

  if (advertisements.length === 0) {
    return null;
  }

  // Randomly select one advertisement to display
  const randomAd = advertisements[Math.floor(Math.random() * advertisements.length)];

  if (adType === 'topics_card') {
    return (
      <div className={className}>
        <AdvertisementCard 
          advertisement={randomAd}
          onAdClick={(adId) => console.log(`Ad clicked: ${adId}`)}
        />
      </div>
    );
  }

  return (
    <div className={className}>
      <SidebarAdvertisement 
        advertisement={randomAd}
        onAdClick={(adId) => console.log(`Sidebar ad clicked: ${adId}`)}
      />
    </div>
  );
};

export default AdvertisementsDisplay;
