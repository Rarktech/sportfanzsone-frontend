"use client";
import { useState, useEffect, useContext } from "react";
import Image from "next/image";
import Link from "next/link";
import { User } from "@/types";
import clientFetcher from "@/lib/clientFetcher";
import { UserContext } from "@/app/context/UserContext";
import { Button } from "@/app/components/ui/button";
import AchievementModal from "@/app/components/ui/AchievementModal";

interface PublicDashboardSidebarProps {
  user: User;
}

export default function PublicDashboardSidebar({ user }: PublicDashboardSidebarProps) {
  const [leagues, setLeagues] = useState<any[]>([]);
  const [clubs, setClubs] = useState<any[]>([]);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const { user: currentUser } = useContext(UserContext);

  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch leagues they follow
        const leaguesResponse = await clientFetcher<{ leagues: any[] }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_user_leagues/${user.id}`,
          "GET"
        );
        setLeagues(leaguesResponse.leagues || []);

        // Fetch clubs they follow
        const clubsResponse = await clientFetcher<{ clubs: any[] }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_user_clubs/${user.id}`,
          "GET"
        );
        setClubs(clubsResponse.clubs || []);

        // Fetch achievements
        const achievementsResponse = await clientFetcher<{ achievements: any[] }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_user_achievements/${user.id}`,
          "GET"
        );
        console.log("🏆 Public profile achievements:", achievementsResponse);
        
        // Only show achievements that have been earned (have Achievement data)
        const earnedAchievements = (achievementsResponse.achievements || []).filter(
          (achievement) => achievement.Achievement
        );
        console.log("🏆 Earned achievements:", earnedAchievements);
        setAchievements(earnedAchievements);
      } catch (error) {
        console.error("Failed to fetch sidebar data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user.id]);

  const handleAchievementClick = (achievement: any) => {
    setSelectedAchievement(achievement);
    setShowAchievementModal(true);
  };

  if (loading) {
    return (
      <div className="w-full h-fit">
        <div className="p-6 mb-4">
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

  return (
    <div className="w-full h-fit">

      {/* Achievements */}
      {achievements.length > 0 && (
        <div className="p-6 mb-4">
          <span className="text-gray-500 text-sm inline-block mb-4">
            Achievements
          </span>
          <div className="flex flex-wrap gap-3">
            {(() => {
              // Deduplicate achievements by name to show only one badge per achievement type
              const uniqueAchievements = achievements.reduce((acc, current) => {
                const achievementName = current.Achievement.name;
                if (!acc.find(item => item.Achievement.name === achievementName)) {
                  acc.push(current);
                }
                return acc;
              }, [] as any[]);
              
              return uniqueAchievements.map((achievement, index) => (
                <button
                  key={index}
                  onClick={() => handleAchievementClick(achievement.Achievement)}
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-full overflow-hidden border-2 border-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 cursor-pointer"
                  title={`Click to view ${achievement.Achievement.name} details`}
                >
                  {achievement.Achievement.imageUrl ? (
                    <Image
                      className="w-full h-full object-cover"
                      src={achievement.Achievement.imageUrl}
                      alt={achievement.Achievement.name}
                      width={200}
                      height={200}
                    />
                  ) : (
                    <div
                      className="w-full h-full flex items-center justify-center text-lg"
                      style={{ 
                        backgroundColor: achievement.Achievement.color + "20", 
                        color: achievement.Achievement.color,
                        fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "EmojiOne Color", "Android Emoji", sans-serif'
                      }}
                    >
                      {achievement.Achievement.icon}
                    </div>
                  )}
                </button>
              ));
            })()}
          </div>
        </div>
      )}

      {/* Leagues they follow */}
      <div className="p-6 mb-4">
        <span className="text-gray-500 text-sm inline-block mb-4">
          Leagues they follow
        </span>
        <div className="max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          {leagues.length > 0 ? (
            <div className="space-y-2">
              {leagues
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
                      className="flex items-center gap-3 p-3 hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 hover:bg-blue-700/10 transition-colors duration-200 rounded-lg text-gray-800 font-medium group"
                    >
                      <div className="flex-shrink-0">
                        <Image
                          src={imageSrc}
                          width={40}
                          height={40}
                          alt="League logo"
                          className="h-10 w-10 object-cover rounded-full"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium truncate block group-hover:text-blue-700">
                          {name}
                        </span>
                      </div>
                    </Link>
                  );
                })}
            </div>
          ) : (
            <div className="text-gray-500 text-sm text-center py-4">No leagues followed</div>
          )}
        </div>
      </div>

      {/* Clubs they follow */}
      <div className="p-6">
        <span className="text-gray-500 text-sm inline-block mb-4">
          Clubs they follow
        </span>
        <div className="max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
          {clubs.length > 0 ? (
            <div className="space-y-2">
              {clubs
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
                      className="flex items-center gap-3 p-3 hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 hover:bg-blue-700/10 transition-colors duration-200 rounded-lg text-gray-800 font-medium group"
                    >
                      <div className="flex-shrink-0">
                        <Image
                          src={imageSrc}
                          width={40}
                          height={40}
                          alt="Club logo"
                          className="h-10 w-10 object-cover rounded-full"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-sm font-medium truncate block group-hover:text-blue-700">
                          {name}
                        </span>
                      </div>
                    </Link>
                  );
                })}
            </div>
          ) : (
            <div className="text-gray-500 text-sm text-center py-4">No clubs followed</div>
          )}
        </div>
      </div>

      {/* Achievement Modal */}
      <AchievementModal
        isOpen={showAchievementModal}
        onClose={() => setShowAchievementModal(false)}
        achievement={selectedAchievement}
        userId={user.id}
      />
    </div>
  );
}