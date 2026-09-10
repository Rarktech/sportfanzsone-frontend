"use client";

import { useEffect, useState } from "react";
import clientFetcher from "@/lib/clientFetcher";
import { DashboardPageData } from "@/types";
import Image from "next/image";
import Link from "next/link";
import AdvertisementsDisplay from "@/app/components/ui/AdvertisementsDisplay";

const TopicsUserSidebar = () => {
  const [data, setData] = useState<DashboardPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await clientFetcher<DashboardPageData>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/dashboard`
        );
        setData(response);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
        setError("Failed to load sidebar data");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="w-full h-fit">
        <div className="p-6 mb-4 bg-white border-2 border-gray-200 rounded-xl">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-24 mb-4"></div>
            <div className="space-y-3">
              <div className="h-10 bg-gray-200 rounded"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
        <div className="p-6 bg-white border-2 border-gray-200 rounded-xl">
          <div className="animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-24 mb-4"></div>
            <div className="space-y-3">
              <div className="h-10 bg-gray-200 rounded"></div>
              <div className="h-10 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="w-full h-fit">
        <div className="p-6 mb-4 bg-white border-2 border-gray-200 rounded-xl">
          <p className="text-red-500">Failed to load sidebar</p>
        </div>
      </div>
    );
  }

  const { leaguesYouFollow, clubsYouFollow } = data;

  return (
    <div className="w-full h-fit">
      {/* Leagues you follow */}
      <div className="p-6 mb-4 bg-white border-2 border-gray-200 rounded-xl">
        <span className="text-gray-500 text-sm inline-block mb-4">
          Leagues you follow
        </span>
        <div className="max-h-48 overflow-y-auto">
          {leaguesYouFollow
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(({ id, name, backgroundImage }) => {
            // Ensure backgroundImage is a valid URL or use fallback
            const imageSrc = backgroundImage && 
                            backgroundImage !== 'null' && 
                            backgroundImage !== 'undefined' && 
                            backgroundImage !== undefined
              ? backgroundImage.startsWith('http') 
                ? backgroundImage 
                : `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}${backgroundImage}`
              : "/images/gray.png";
            
            return (
              <Link
                href={`/clubs?league=${id}`}
                key={id}
                className="flex items-center w-ful gap-3 mb-4 hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 hover:bg-blue-700/10 transition-colors duration-200 px-4 py-2 rounded-lg text-gray-800 font-semibold"
              >
                <Image
                  src={imageSrc}
                  width={200}
                  height={200}
                  alt="League logo"
                  className="h-10 w-10 object-cover rounded-full"
                />
                <span className="text-sm">{name}</span>
              </Link>
            );
          })}
          {leaguesYouFollow.length === 0 && (
            <p className="text-sm text-gray-500">No leagues followed</p>
          )}
        </div>
      </div>

      {/* Clubs you follow */}
      <div className="p-6 mb-4 bg-white border-2 border-gray-200 rounded-xl">
        <span className="text-gray-500 text-sm inline-block mb-4">
          Clubs you follow
        </span>
        <div className="max-h-48 overflow-y-auto">
          {clubsYouFollow
            .sort((a, b) => a.name.localeCompare(b.name))
            .map(({ id, name, backgroundImage }) => {
            // Ensure backgroundImage is a valid URL or use fallback
            const imageSrc = backgroundImage && 
                            backgroundImage !== 'null' && 
                            backgroundImage !== 'undefined' && 
                            backgroundImage !== undefined
              ? backgroundImage.startsWith('http') 
                ? backgroundImage 
                : `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}${backgroundImage}`
              : "/images/gray.png";
            
            return (
              <Link
                href={`/topics?club=${id}`}
                key={id}
                className="flex items-center w-ful gap-3 mb-4 hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 hover:bg-blue-700/10 transition-colors duration-200 px-4 py-2 rounded-lg text-gray-800 font-semibold"
              >
                <Image
                  src={imageSrc}
                  width={200}
                  height={200}
                  alt="Club logo"
                  className="h-10 w-10 object-cover rounded-full"
                />
                <span className="text-sm">{name}</span>
              </Link>
            );
          })}
          {clubsYouFollow.length === 0 && (
            <p className="text-sm text-gray-500">No clubs followed</p>
          )}
        </div>
      </div>

      {/* Sidebar Advertisement */}
      <AdvertisementsDisplay
        adType="sidebar_rectangle"
        className="w-full"
      />
    </div>
  );
};

export default TopicsUserSidebar;
