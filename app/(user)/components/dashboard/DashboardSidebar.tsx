"use client";

import { useEffect, useState, useContext } from "react";
import Image from "next/image";
import clientFetcher from "@/lib/clientFetcher";
import { DashboardPageData } from "@/types";
import UserAvatar from "@/app/components/ui/UserAvatar";
import Link from "next/link";
import { UserContext } from "@/app/context/UserContext";

interface DashboardSidebarProps {
  // This component is rendered twice (a persistent desktop instance from the
  // dashboard layout, and a second copy inside the page's own mobile drawer).
  // Duplicate ids in the DOM make the tour's `#tour-leagues-follow` /
  // `#tour-clubs-follow` selectors ambiguous, so the mobile-drawer copy omits
  // them — the mobile tour points at the drawer's toggle button instead.
  omitTourIds?: boolean;
}

const DashboardSidebar = ({ omitTourIds = false }: DashboardSidebarProps) => {
  const { user } = useContext(UserContext);
  const [data, setData] = useState<DashboardPageData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [profileViews, setProfileViews] = useState<any[]>([]);
  const [profileViewsLoading, setProfileViewsLoading] = useState(true);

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

  // Fetch profile views separately
  useEffect(() => {
    const fetchProfileViews = async () => {
      try {
        setProfileViewsLoading(true);
        // Fetch both recent views and total count
        const [recentViewsResponse, totalCountResponse] = await Promise.all([
          clientFetcher<{ status: string; profileViews: any[] }>(
            `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/profile-views`
          ),
          clientFetcher<{ status: string; totalViews: number }>(
            `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/profile_views_count`
          )
        ]);
        
        if (recentViewsResponse?.profileViews) {
          setProfileViews(recentViewsResponse.profileViews);
        }
        
        // Store total count for display
        if (totalCountResponse?.totalViews !== undefined) {
          // You can add a state for total count if needed
          console.log("Total profile views:", totalCountResponse.totalViews);
        }
      } catch (err) {
        console.error("Failed to fetch profile views:", err);
        setProfileViews([]);
      } finally {
        setProfileViewsLoading(false);
      }
    };

    fetchProfileViews();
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

      <div className="p-6 mb-4 bg-white border-2 border-gray-200 rounded-xl">
        <span className="text-gray-500 text-sm inline-block mb-4">
          Profile views
        </span>
        {profileViewsLoading ? (
          <div className="animate-pulse">
            <div className="h-10 bg-gray-200 rounded mb-2"></div>
            <div className="h-10 bg-gray-200 rounded"></div>
          </div>
        ) : profileViews.length > 0 ? (
            <div>
            {profileViews.map((profileView) => {
              const viewer = profileView.Viewer;
              if (!viewer) return null;
              
              return (
                  <Link
                  href={`/account/@${viewer.username}`}
                  key={profileView.id}
                    className="flex items-center w-ful gap-3 mb-4 hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 hover:bg-blue-700/10 transition-colors duration-200 px-4 py-2 rounded-lg text-gray-800 font-semibold"
                  >
                    <UserAvatar
                    src={viewer.profileImageUrl}
                    alt={`${viewer.firstName?.[0]}${viewer.lastName?.[0]}`}
                      className="h-10 w-10 object-cover rounded-full"
                    />
                    <span className="text-sm">
                    {viewer.firstName} {viewer.lastName}
                    </span>
                  </Link>
              );
            })}
            </div>
          ) : (
          <div>No profile views in the last 24 hours</div>
          )}
        </div>

        <div id={omitTourIds ? undefined : "tour-leagues-follow"} className="p-6 mb-4 bg-white border-2 border-gray-200 rounded-xl">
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
          </div>
        </div>

        <div id={omitTourIds ? undefined : "tour-clubs-follow"} className="p-6 bg-white border-2 border-gray-200 rounded-xl">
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
                className="flex items-center w-full gap-3 mb-4 hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 hover:bg-blue-700/10 transition-colors duration-200 px-4 py-2 rounded-lg text-gray-800 font-semibold"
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
        </div>
      </div>


      </div>
    );
};

export default DashboardSidebar;
