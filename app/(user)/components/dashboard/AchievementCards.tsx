"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { AchievementCardProps } from "@/types";
import AchievementModal from "@/app/components/ui/AchievementModal";
import clientFetcher from "@/lib/clientFetcher";

const AchievementCards = ({ achievements, userId }: AchievementCardProps & { userId?: string }) => {
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const [earnedAchievements, setEarnedAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEarnedAchievements = async () => {
      if (!userId) {
        setLoading(false);
        return;
      }

      try {
        const response = await clientFetcher<{ achievements: any[] }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_user_achievements/${userId}`,
          "GET"
        );
        
        console.log("🏆 Raw achievements response:", response);
        
        // Only show achievements that have been earned (have Achievement data)
        const earned = (response.achievements || []).filter(
          (achievement) => achievement.Achievement
        );
        console.log("🏆 Filtered earned achievements:", earned);
        
        // Deduplicate achievements by name to show only one badge per achievement type
        const uniqueAchievements = earned.reduce((acc, current) => {
          const achievementName = current.Achievement.name;
          if (!acc.find(item => item.Achievement.name === achievementName)) {
            acc.push(current);
          }
          return acc;
        }, [] as any[]);
        
        console.log("🏆 Unique achievements (deduplicated):", uniqueAchievements);
        setEarnedAchievements(uniqueAchievements);
      } catch (error) {
        console.error("Failed to fetch earned achievements:", error);
        setEarnedAchievements([]);
      } finally {
        setLoading(false);
      }
    };

    fetchEarnedAchievements();
  }, [userId]);

  const handleAchievementClick = (achievement: any) => {
    setSelectedAchievement(achievement.Achievement);
    setShowAchievementModal(true);
  };

  if (loading) {
    return <div className="flex gap-2 ml-2">Loading achievements...</div>;
  }

  return (
    <>
      <div className="flex gap-2 ml-2">
        {earnedAchievements.map((achievement, index) => (
          <button
            key={index}
            onClick={() => handleAchievementClick(achievement)}
            className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full overflow-hidden border-2 border-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 cursor-pointer"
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
        ))}
      </div>

      {/* Achievement Modal */}
      {userId && (
        <AchievementModal
          isOpen={showAchievementModal}
          onClose={() => setShowAchievementModal(false)}
          achievement={selectedAchievement}
          userId={userId}
        />
      )}
    </>
  );
};

export default AchievementCards;
