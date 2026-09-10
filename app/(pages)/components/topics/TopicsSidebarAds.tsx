"use client";

import AdvertisementsDisplay from "@/app/components/ui/AdvertisementsDisplay";

const TopicsSidebarAds = () => {
  return (
    <div className="w-full h-fit space-y-4">
      {/* First Sidebar Ad */}
      <div className="p-6 bg-white border-2 border-gray-200 rounded-xl">
        <AdvertisementsDisplay 
          adType="sidebar_rectangle" 
          className="w-full h-64"
        />
      </div>

      {/* Second Sidebar Ad */}
      <div className="p-6 bg-white border-2 border-gray-200 rounded-xl">
        <AdvertisementsDisplay 
          adType="sidebar_rectangle" 
          className="w-full h-64"
        />
      </div>

      {/* Third Sidebar Ad */}
      <div className="p-6 bg-white border-2 border-gray-200 rounded-xl">
        <AdvertisementsDisplay 
          adType="sidebar_rectangle" 
          className="w-full h-64"
        />
      </div>
    </div>
  );
};

export default TopicsSidebarAds;
