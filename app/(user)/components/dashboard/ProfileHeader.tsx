"use client";

import { useState } from "react";
import AchievementCards from "@/app/(user)/components/dashboard/AchievementCards";
import UserAvatar from "@/app/components/ui/UserAvatar";
import FollowersModal from "@/app/components/ui/FollowersModal";

import { ProfileHeaderProps } from "@/types";

const ProfileHeader = ({ user }: ProfileHeaderProps) => {
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [modalType, setModalType] = useState<"followers" | "following">("followers");

  if (!user) {
    return null;
  }

  const handleFollowersClick = () => {
    setModalType("followers");
    setShowFollowersModal(true);
  };

  const handleFollowingClick = () => {
    setModalType("following");
    setShowFollowingModal(true);
  };

  return (
    <div className="relative mb-26 md:mb-23">
      <div
        className={`h-30 sm:h-40 md:h-45 rounded-2xl overflow-hidden bg-cover bg-center`}
        style={{ backgroundImage: `url(${user?.coverPhotoUrl || '/images/gray.png'})` }}
      ></div>

      <div className="flex items-center flex-wrap gap-2 md:gap-4 absolute bottom-[-65%] sm:bottom-[-55%] md:bottom-[-50%] left-5 sm:left-7 md:left-8 lg:left-10 w-full">
        <div className="h-25 min-h-25 w-25 sm:h-28 sm:min-h-28 md:h-30 md:min-h-30 min-w-20 sm:w-28 sm:min-w-28 md:w-30 md:min-w-30 rounded-full overflow-hidden">
          <UserAvatar
            alt={`${user.firstName?.[0] || ''}${user.lastName?.[0] || ''}`}
            src={user.profileImageUrl || '/images/gray.png'}
            className="w-full h-full object-cover"
          />

          <div className="absolute top-[30%] left-25 sm:left-28 md:left-30 max-w-max ml-3 mr-9">
            <p className="font-bold text-base md:text-xl leading-tight truncate mb-2">
              {user?.firstName} {user?.middleName} {user?.lastName}
            </p>
            <div className="text-black/90 text-xs sm:text-sm flex items-center flex-wrap gap-x-4 gap-y-2">
              <button 
                onClick={handleFollowersClick}
                className="hover:text-blue-600 transition-colors cursor-pointer"
              >
                {user?.Followers?.length || 0} Followers
              </button>
              <button 
                onClick={handleFollowingClick}
                className="hover:text-blue-600 transition-colors cursor-pointer"
              >
                {user?.Following?.length || 0} Following
              </button>
              <div className="flex  items-center gap-4">
                <AchievementCards achievements={user.achievements} userId={user.id} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Followers Modal */}
      <FollowersModal
        isOpen={showFollowersModal}
        onClose={() => setShowFollowersModal(false)}
        type="followers"
        userId={user.id}
      />

      {/* Following Modal */}
      <FollowersModal
        isOpen={showFollowingModal}
        onClose={() => setShowFollowingModal(false)}
        type="following"
        userId={user.id}
      />
    </div>
  );
};

export default ProfileHeader;
