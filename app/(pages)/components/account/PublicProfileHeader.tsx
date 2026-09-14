"use client";

import { useState, useEffect, useContext } from "react";
import Image from "next/image";
import { User } from "@/types";
import UserAvatar from "@/app/components/ui/UserAvatar";
import { Button } from "@/app/components/ui/button";
import { FiUserPlus, FiUserMinus } from "react-icons/fi";
import clientFetcher from "@/lib/clientFetcher";
import { UserContext } from "@/app/context/UserContext";
import AchievementModal from "@/app/components/ui/AchievementModal";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/app/components/ui/dialog";

interface PublicProfileHeaderProps {
  user: User;
}

export default function PublicProfileHeader({ user }: PublicProfileHeaderProps) {
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [postsCount, setPostsCount] = useState(0);
  const [achievements, setAchievements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [selectedAchievement, setSelectedAchievement] = useState<any>(null);
  const [showAchievementModal, setShowAchievementModal] = useState(false);
  const { user: currentUser } = useContext(UserContext);

  useEffect(() => {
    const fetchProfileData = async () => {
      try {
        // Fetch posts count
        const postsResponse = await clientFetcher<{ posts: any[] }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_user_posts/${user.id}?offset=0&limit=1000`,
          "GET"
        );
        setPostsCount(postsResponse.posts?.length || 0);

        // Fetch achievements
        const achievementsResponse = await clientFetcher<{ achievements: any[] }>(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/get_user_achievements/${user.id}`,
          "GET"
        );
        
        // Only show achievements that have been earned (have Achievement data)
        const earnedAchievements = (achievementsResponse.achievements || []).filter(
          (achievement) => achievement.Achievement
        );
        
        // Deduplicate achievements by name to show only one badge per achievement type
        const uniqueAchievements = earnedAchievements.reduce((acc, current) => {
          const achievementName = current.Achievement.name;
          if (!acc.find(item => item.Achievement.name === achievementName)) {
            acc.push(current);
          }
          return acc;
        }, [] as any[]);
        
        setAchievements(uniqueAchievements);

        // Only check follow status if user is logged in
        if (currentUser) {
          try {
            const followStatus = await clientFetcher<{ isFollowing: boolean; followersCount: number }>(
              `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/check_follow_status/${user.id}`,
              "GET"
            );
            setIsFollowing(followStatus.isFollowing);
            setFollowersCount(followStatus.followersCount);
          } catch (error) {
            console.error("Failed to fetch follow status:", error);
            setFollowersCount(0);
          }
        } else {
          setFollowersCount(0);
        }
      } catch (error) {
        console.error("Failed to fetch profile data:", error);
        setPostsCount(0);
        setAchievements([]);
        setFollowersCount(0);
      } finally {
        setLoading(false);
      }
    };

    fetchProfileData();
  }, [user.id, currentUser]);

  const handleFollowToggle = async () => {
    // Check if user is logged in
    if (!currentUser) {
      setShowAuthModal(true);
      return;
    }

    try {
      if (isFollowing) {
        await clientFetcher(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/unfollow/${user.id}`,
          "POST"
        );
        setIsFollowing(false);
        setFollowersCount(prev => prev - 1);
      } else {
        await clientFetcher(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/follow/${user.id}`,
          "POST"
        );
        setIsFollowing(true);
        setFollowersCount(prev => prev + 1);
      }
    } catch (error) {
      console.error("Failed to toggle follow:", error);
    }
  };

  const handleAchievementClick = (achievement: any) => {
    setSelectedAchievement(achievement);
    setShowAchievementModal(true);
  };

  return (
    <>
      <div className="relative mb-26 md:mb-23">
        {/* Cover Photo - matching user dashboard style */}
        <div
          className={`relative h-30 sm:h-40 md:h-45 rounded-2xl overflow-hidden bg-cover bg-center`}
          style={{ backgroundImage: `url(${user?.coverPhotoUrl || '/images/gray.png'})` }}
        >
          {/* Clubs this user fans — read-only, so visitors can see who they support */}
          {user?.FannedClubs && user.FannedClubs.length > 0 && (
            <div className="absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-1 sm:gap-1.5 bg-black/35 backdrop-blur-sm rounded-full px-1.5 py-1 sm:px-2 sm:py-1.5 max-w-[calc(100%-1rem)]">
              {user.FannedClubs.slice(0, 5).map((club) => (
                <Image
                  key={club.id}
                  src={club.logo}
                  width={28}
                  height={28}
                  alt={club.name}
                  title={club.name}
                  className="h-6 w-6 sm:h-7 sm:w-7 rounded-full object-cover ring-2 ring-white flex-shrink-0"
                />
              ))}
            </div>
          )}
        </div>

        {/* Profile Content - matching user dashboard style */}
        <div className="flex items-center flex-wrap gap-2 md:gap-4 absolute bottom-[-65%] sm:bottom-[-55%] md:bottom-[-50%] left-5 sm:left-7 md:left-8 lg:left-10 w-full">
          <div className="h-25 min-h-25 w-25 sm:h-28 sm:min-h-28 md:h-30 md:min-h-30 min-w-20 sm:w-28 sm:min-w-28 md:w-30 md:min-w-30 rounded-full overflow-hidden">
            <UserAvatar
              user={user}
              size="xl"
              className="w-full h-full object-cover"
            />
          </div>

          <div className="absolute top-[30%] left-25 sm:left-28 md:left-30 max-w-max ml-3 mr-9">
            <p className="font-bold text-base md:text-xl leading-tight truncate mb-2">
              {user?.firstName} {user?.middleName} {user?.lastName}
            </p>
            <div className="text-black/90 text-xs sm:text-sm flex items-center flex-wrap gap-x-4 gap-y-2">
              <div>{followersCount} Followers</div>
              <div>{postsCount} Posts</div>
              <div className="flex items-center gap-4">
                {/* Achievement Badges - enlarged and spaced out */}
                {achievements.length > 0 && (
                  <div className="flex gap-2 ml-2">
                    {achievements.map((achievement, index) => (
                      <button
                        key={index}
                        onClick={() => handleAchievementClick(achievement.Achievement)}
                        className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full overflow-hidden border-2 border-white shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 cursor-pointer"
                        title={`Click to view ${achievement.Achievement.name} details`}
                      >
                        {achievement.Achievement.imageUrl ? (
                          <img
                            className="w-full h-full object-cover"
                            src={achievement.Achievement.imageUrl}
                            alt={achievement.Achievement.name}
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
                )}
              </div>
            </div>
          </div>

          {/* Follow Button */}
          <div className="absolute top-4 right-4">
            {!loading && (
              <Button
                onClick={handleFollowToggle}
                variant={isFollowing ? "outline" : "default"}
                className="flex items-center gap-2"
              >
                {isFollowing ? (
                  <>
                    <FiUserMinus className="h-4 w-4" />
                    Unfollow
                  </>
                ) : (
                  <>
                    <FiUserPlus className="h-4 w-4" />
                    Follow
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Authentication Modal */}
      <Dialog open={showAuthModal} onOpenChange={setShowAuthModal}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Authentication Required</DialogTitle>
            <DialogDescription>
              You need to be logged in to follow users. Please sign in or create an account.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-2 justify-end">
            <Button
              variant="outline"
              onClick={() => setShowAuthModal(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                setShowAuthModal(false);
                window.location.href = "/auth/login";
              }}
            >
              Sign In
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setShowAuthModal(false);
                window.location.href = "/auth/register";
              }}
            >
              Sign Up
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Achievement Modal */}
      <AchievementModal
        isOpen={showAchievementModal}
        onClose={() => setShowAchievementModal(false)}
        achievement={selectedAchievement}
        userId={user.id}
      />
    </>
  );
}

