"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import AchievementCards from "@/app/(user)/components/dashboard/AchievementCards";
import UserAvatar from "@/app/components/ui/UserAvatar";
import FollowersModal from "@/app/components/ui/FollowersModal";
import FanClubsModal from "@/app/components/ui/FanClubsModal";
import { FiPlus } from "react-icons/fi";

import { ProfileHeaderProps, Club } from "@/types";

const ProfileHeader = ({ user }: ProfileHeaderProps) => {
  const [showFollowersModal, setShowFollowersModal] = useState(false);
  const [showFollowingModal, setShowFollowingModal] = useState(false);
  const [modalType, setModalType] = useState<"followers" | "following">("followers");
  const [showFanClubsModal, setShowFanClubsModal] = useState(false);
  const [fannedClubs, setFannedClubs] = useState<Club[]>(user?.FannedClubs || []);

  useEffect(() => {
    setFannedClubs(user?.FannedClubs || []);
  }, [user?.FannedClubs]);

  if (!user) {
    return null;
  }

  const handleFanChange = (club: Club, fanned: boolean) => {
    setFannedClubs((prev) =>
      fanned ? [...prev.filter((c) => c.id !== club.id), club] : prev.filter((c) => c.id !== club.id)
    );
  };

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
        className={`relative h-30 sm:h-40 md:h-45 rounded-2xl overflow-hidden bg-cover bg-center`}
        style={{ backgroundImage: `url(${user?.coverPhotoUrl || '/images/gray.png'})` }}
      >
        {/* Clubs I fan — always visible; the + opens the fan/unfan popup */}
        <div
          id="tour-fan-clubs"
          className="absolute top-2 right-2 sm:top-3 sm:right-3 flex items-center gap-1 sm:gap-1.5 bg-black/35 backdrop-blur-sm rounded-full px-1.5 py-1 sm:px-2 sm:py-1.5 max-w-[calc(100%-1rem)]"
        >
          {fannedClubs.slice(0, 5).map((club) => (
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
          <button
            type="button"
            onClick={() => setShowFanClubsModal(true)}
            className="h-6 w-6 sm:h-7 sm:w-7 rounded-full bg-white/90 text-gray-800 flex items-center justify-center hover:bg-white transition-colors flex-shrink-0 cursor-pointer"
            aria-label="Fan or unfan a club"
          >
            <FiPlus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
          </button>
        </div>
      </div>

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

      {/* Fan/Unfan Clubs Modal (manual reopen via the + button) */}
      <FanClubsModal
        isOpen={showFanClubsModal}
        onClose={() => setShowFanClubsModal(false)}
        onFanChange={handleFanChange}
      />
    </div>
  );
};

export default ProfileHeader;
