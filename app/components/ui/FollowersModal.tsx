"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Input } from "@/app/components/ui/input";
import { User } from "@/types";
import clientFetcher from "@/lib/clientFetcher";
import UserAvatar from "@/app/components/ui/UserAvatar";
import { FiSearch, FiUserPlus, FiUserMinus } from "react-icons/fi";

interface FollowersModalProps {
  isOpen: boolean;
  onClose: () => void;
  type: "followers" | "following";
  userId: string;
}

export default function FollowersModal({ isOpen, onClose, type, userId }: FollowersModalProps) {
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(false);
  const [following, setFollowing] = useState<Set<string>>(new Set());
  const router = useRouter();

  useEffect(() => {
    if (isOpen && userId) {
      fetchUsers();
    }
  }, [isOpen, userId, type]);

  useEffect(() => {
    // Filter users based on search term
    const filtered = users.filter(user => 
      `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredUsers(filtered);
  }, [users, searchTerm]);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const endpoint = type === "followers" ? "get_followers" : "get_following";
      const url = `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/${endpoint}/${userId}`;
      console.log(`Fetching ${type} from:`, url);
      
      const response = await clientFetcher<{ status: string; users: User[] }>(url);
      console.log(`${type} response:`, response);
      console.log(`${type} users array:`, response?.users);
      
      const fetchedUsers = response?.users || [];
      setUsers(fetchedUsers);
      
      // For "following" type, all users are already being followed
      if (type === "following") {
        const followingSet = new Set(fetchedUsers.map(user => user.id));
        setFollowing(followingSet);
      } else {
        // For "followers" type, use the isFollowing status from backend
        // Backend now includes isFollowing property for each user
        const followingSet = new Set(
          fetchedUsers
            .filter(user => (user as any).isFollowing === true)
            .map(user => user.id)
        );
        setFollowing(followingSet);
      }
    } catch (error) {
      console.error(`Failed to fetch ${type}:`, error);
      setUsers([]);
      setFollowing(new Set());
    } finally {
      setLoading(false);
    }
  };

  const handleFollowToggle = async (targetUserId: string) => {
    try {
      const isCurrentlyFollowing = following.has(targetUserId);
      
      if (isCurrentlyFollowing) {
        await clientFetcher(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/unfollow/${targetUserId}`,
          "POST"
        );
      } else {
        await clientFetcher(
          `${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/follow/${targetUserId}`,
          "POST"
        );
      }

      // Update local state
      setFollowing(prev => {
        const newSet = new Set(prev);
        if (isCurrentlyFollowing) {
          newSet.delete(targetUserId);
        } else {
          newSet.add(targetUserId);
        }
        return newSet;
      });
    } catch (error) {
      console.error(`Failed to ${following.has(targetUserId) ? 'unfollow' : 'follow'} user:`, error);
    }
  };

  const handleUserClick = (username: string) => {
    router.push(`/account/${username}`);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md max-h-[80vh] flex flex-col overflow-hidden bg-white/95 backdrop-blur-md border-0 shadow-2xl">
        <DialogHeader className="pb-4">
          <DialogTitle className="text-xl font-bold text-gray-900">
            {type === "followers" ? "Followers" : "Following"}
          </DialogTitle>
          <DialogDescription className="text-gray-600">
            {type === "followers" 
              ? "People who follow you" 
              : "People you follow"
            }
          </DialogDescription>
        </DialogHeader>

        {/* Search Bar */}
        <div className="relative mb-4">
          <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <Input
            type="text"
            placeholder={`Search ${type}...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 bg-white/80 border-gray-200 focus:border-blue-500 focus:ring-blue-500"
          />
        </div>

        {/* Users List */}
        <div className="flex-1 overflow-y-auto max-h-96">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
            </div>
          ) : filteredUsers.length > 0 ? (
            <div className="space-y-2">
              {filteredUsers.map((user) => (
                <div
                  key={user.id}
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                  onClick={() => handleUserClick(user.username)}
                >
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <UserAvatar
                      user={user}
                      size="md"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">
                        {user.firstName} {user.lastName}
                      </p>
                      <p className="text-sm text-gray-500 truncate">
                        @{user.username}
                      </p>
                    </div>
                  </div>
                  
                  {/* Show follow/unfollow button for both followers and following */}
                  <Button
                    size="sm"
                    variant={following.has(user.id) ? "outline" : "default"}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFollowToggle(user.id);
                    }}
                    className="ml-2 flex items-center gap-1"
                  >
                    {following.has(user.id) ? (
                      <>
                        <FiUserMinus className="w-3 h-3" />
                        Unfollow
                      </>
                    ) : (
                      <>
                        <FiUserPlus className="w-3 h-3" />
                        Follow Back
                      </>
                    )}
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No {type} found</p>
              {searchTerm && (
                <p className="text-sm mt-1">Try a different search term</p>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
