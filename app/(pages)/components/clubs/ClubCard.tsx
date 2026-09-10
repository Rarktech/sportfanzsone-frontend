"use client";

import { useContext } from "react";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/app/components/ui/button";
import * as motion from "motion/react-client";
import { Club } from "@/types";
import { formatRelativeTime } from "@/lib/formatRelativeTime";
import { useState } from "react";
import Swal from "sweetalert2";
import { UserContext } from "@/app/context/UserContext";

const ClubCard = ({
  club: {
    id,
    name,
    topicCount,
    lastAccess,
    description,
    logo,
    backgroundImage,
    followedByUser,
  },
}: {
  club: Club;
}) => {
  const { user } = useContext(UserContext);
  const [isJoining, setIsJoining] = useState(false);
  const [isMember, setIsMember] = useState(followedByUser);

  const handleToggleMembership = async () => {
    setIsJoining(true);
    const Toast = Swal.mixin({
      toast: true,
      position: "bottom-end",
      showConfirmButton: false,
      timer: 3000,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.onmouseenter = Swal.stopTimer;
        toast.onmouseleave = Swal.resumeTimer;
      },
    });
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/toggle_club/${id}`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      const { status, message, followed } = await res.json();

      if (res.ok && status === "success") {
        setIsMember(followed);
        Toast.fire({
          icon: "success",
          title: message || "Success!",
        });
        
        // Dispatch custom event to notify topics page of club follow/unfollow
        window.dispatchEvent(new CustomEvent('clubFollowToggle', { 
          detail: { clubId: id, followed, action: followed ? 'follow' : 'unfollow' } 
        }));
      } else {
        Toast.fire({
          icon: "error",
          title: message || "Failed to toggle like",
        });
      }
    } catch (err: any) {
      console.error("Error toggling like:", err);
      Toast.fire({
        icon: "error",
        title: "Error toggling like",
      });
    } finally {
      setIsJoining(false);
    }
  };

  return (
    <motion.div
      className="bg-white shadow-card hover:shadow-card-active hover:scale-102 rounded-3xl px-6 pt-6 pb-[20rem] w-80 h-80 flex flex-col cursor-pointer transition-all duration-150 ease-in-out mx-auto"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <Link href={`/topics/?club=${id}`} className="flex flex-col flex-1">
        <div
          className="mb-4 shadow-card rounded-3xl px-5 py-6 h-24 text-white bg-cover bg-center"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        >
          <h1 className="font-bold text-xl truncate">{name}</h1>
        </div>

        <div className="flex justify-between items-center gap-3 mb-4">
          <div className="flex flex-col justify-center">
            <span className="text-gray-500 text-sm mb-1">
              TOPICS
            </span>
            <span className="font-bold text-lg">{topicCount}</span>
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-gray-500 text-sm mb-1">
              LAST ACTIVITY
            </span>
            <span className="font-bold text-lg">
              {formatRelativeTime(lastAccess)}
            </span>
          </div>
        </div>

        <div className="flex flex-col justify-center flex-1">
          <span className="text-gray-500 text-sm mb-1">
            DESCRIPTION
          </span>
          <div className="flex justify-start items-start gap-3">
            <Image
              src={logo}
              width={40}
              height={40}
              alt="Club logo"
              className="h-10 w-10 object-cover rounded-full flex-shrink-0"
            />
            <span className="text-sm line-clamp-4">
              {description}
            </span>
          </div>
        </div>
      </Link>

      {user && (
        <Button
          className={`w-full ${
            isMember
              ? "text-blue-700 bg-transparent border-2 border-blue-700 hover:text-white hover:bg-blue-700"
              : "text-white bg-blue-700 hover:bg-blue-700"
          } py-2 px-4 rounded-xl transition-colors duration-200 text-sm sm:text-base font-medium mt-4 mb-6`}
          onClick={handleToggleMembership}
          disabled={isJoining}
        >
          {isJoining
            ? isMember
              ? "Unfollowing..."
              : "Following..."
            : isMember
            ? "Unfollow"
            : "Follow"}
        </Button>
      )}
    </motion.div>
  );
};

export default ClubCard;
