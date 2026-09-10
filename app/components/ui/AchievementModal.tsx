"use client";

import { useState, useEffect } from "react";
import { FiX } from "react-icons/fi";
import { Button } from "@/app/components/ui/button";
import clientFetcher from "@/lib/clientFetcher";

interface AchievementModalProps {
  isOpen: boolean;
  onClose: () => void;
  achievement: any;
  userId: string;
}

export default function AchievementModal({ isOpen, onClose, achievement, userId }: AchievementModalProps) {
  const [topContributorClubs, setTopContributorClubs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [criteriaByName, setCriteriaByName] = useState<Record<string, any>>({});

  useEffect(() => {
    if (!isOpen) return;
    // Fetch public user achievements to extract criteria from embedded Achievement
    (async () => {
      try {
        const response = await clientFetcher<{ achievements: any[] }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_user_achievements/${userId}`,
          "GET"
        );
        const map: Record<string, any> = {};
        (response.achievements || []).forEach((ua: any) => {
          const a = ua.Achievement || ua;
          if (!a?.name) return;
          const parsed = typeof a.criteria === "string" ? JSON.parse(a.criteria) : a.criteria || {};
          map[a.name] = parsed;
        });
        setCriteriaByName(map);
      } catch (e) {
        setCriteriaByName({});
      }
    })();

    if (achievement?.name === "TOP CONTRIBUTOR") {
      fetchTopContributorClubs();
    }
  }, [isOpen, achievement, userId]);

  const fetchTopContributorClubs = async () => {
    setLoading(true);
    try {
      console.log(`🔍 [Frontend] Fetching top contributor clubs for user: ${userId}`);
      // Use the new dedicated API endpoint for top contributor clubs
      const response = await clientFetcher<{ clubs: any[] }>(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_user_top_contributor_clubs/${userId}`,
        "GET"
      );
      
      console.log(`📊 [Frontend] API Response:`, response);
      console.log(`🏆 [Frontend] Clubs received:`, response.clubs || []);
      setTopContributorClubs(response.clubs || []);
    } catch (error) {
      console.error("Failed to fetch top contributor clubs:", error);
      setTopContributorClubs([]);
    } finally {
      setLoading(false);
    }
  };

  const getAchievementDescription = () => {
    if (!achievement) return "";
    const criteria = criteriaByName[achievement.name] || {};

    switch (achievement.name) {
      case "TOP CONTRIBUTOR":
        return `You are a Top Contributor! You have achieved this by:
• Posting ${criteria.postsCount ?? 0} posts
• Replying to ${criteria.repliesCount ?? 0} posts  
• Getting ${criteria.likesReceived ?? 0} likes on your posts

This badge recognizes your valuable contributions to the community.`;

      case "ACTIVE FAN":
        return `You are an Active Fan! You have achieved this by:
• Being active for ${criteria.activeDays ?? 0} days
• Logging in ${criteria.loginCount ?? 0} times

This badge shows your dedication and consistent engagement with the platform.`;

      case "FANS INFLUENCER":
        return `You are a Fans Influencer! You have achieved this by:
• Having up to ${criteria.followersCount ?? 0} followers

This badge recognizes your influence and the trust you've built in the community.`;

      case "VIRAL FAN":
        return `You are a Viral Fan! You have achieved this by:
• Getting at least ${criteria.minShares ?? 0} shares and ${criteria.minLikes ?? 0} likes on a post

This badge recognizes how viral your content has gone.`;

      default:
        return achievement.description || "Achievement unlocked!";
    }
  };

  if (!isOpen || !achievement) return null;

  return (
    <>
      {/* Blur Background */}
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
        onClick={onClose}
        style={{ 
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          width: '100vw',
          height: '100vh'
        }}
      />

      {/* Modal Content */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[80vh] overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full overflow-hidden border-4 border-blue-200">
                {achievement.imageUrl ? (
                  <img
                    className="w-full h-full object-cover"
                    src={achievement.imageUrl}
                    alt={achievement.name}
                  />
                ) : (
                  <div
                    className="w-full h-full flex items-center justify-center text-2xl"
                    style={{ 
                      backgroundColor: achievement.color + "20", 
                      color: achievement.color,
                      fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "EmojiOne Color", "Android Emoji", sans-serif'
                    }}
                  >
                    {achievement.icon}
                  </div>
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{achievement.name}</h2>
                <p className="text-gray-600">Achievement Unlocked!</p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="p-2 hover:bg-gray-100"
            >
              <FiX className="h-6 w-6 text-gray-600" />
            </Button>
          </div>

          {/* Content */}
          <div className="p-6 overflow-y-auto max-h-[60vh]">
            {achievement.name === "TOP CONTRIBUTOR" ? (
              <div>
                <p className="text-gray-700 mb-4 whitespace-pre-line">
                  {getAchievementDescription()}
                </p>
                
                <div className="mt-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">
                    Clubs you're a top contributor for:
                  </h3>
                  {loading ? (
                    <div className="flex items-center justify-center py-4">
                      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                    </div>
                  ) : topContributorClubs.length > 0 ? (
                    <div className="space-y-2 max-h-40 overflow-y-auto">
                      {topContributorClubs.map((club, index) => (
                        <div 
                          key={club.id || index} 
                          className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                          onClick={() => {
                            // Navigate to club topics page
                            window.location.href = `/topics?club=${club.id}`;
                          }}
                        >
                          <img
                            src={club.logo || club.backgroundImage || "/images/gray.png"}
                            alt={club.name}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                          <span className="font-medium text-gray-900">{club.name}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 italic">No clubs found</p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-gray-700 whitespace-pre-line">
                {getAchievementDescription()}
              </p>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end p-6 border-t border-gray-200">
            <Button onClick={onClose} className="px-6">
              Close
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
