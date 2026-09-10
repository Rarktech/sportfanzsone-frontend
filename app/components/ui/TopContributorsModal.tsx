"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/app/components/ui/dialog";
import { Button } from "@/app/components/ui/button";
import { Badge } from "@/app/components/ui/badge";
import { Trophy, Users, X } from "lucide-react";
import clientFetcher from "@/lib/clientFetcher";
import UserAvatar from "./UserAvatar";
import Image from "next/image";

interface TopContributor {
  id: string;
  earnedAt: string;
  metadata: any;
  User: {
    id: string;
    username: string;
    firstName: string;
    lastName: string;
    profileImageUrl: string;
  };
  Achievement: {
    id: string;
    name: string;
    icon: string;
    color: string;
    imageUrl?: string;
  };
  Club?: {
    id: string;
    name: string;
    logo: string;
  };
}

interface TopContributorsModalProps {
  isOpen: boolean;
  onClose: () => void;
  clubId: string;
  clubName?: string;
}

const TopContributorsModal = ({ isOpen, onClose, clubId, clubName }: TopContributorsModalProps) => {
  const [topContributors, setTopContributors] = useState<TopContributor[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && clubId) {
      fetchTopContributors();
    }
  }, [isOpen, clubId]);

  const fetchTopContributors = async () => {
    try {
      setLoading(true);
      const response = await clientFetcher<{
        status: string;
        topContributors: TopContributor[];
      }>(`${process.env.NEXT_PUBLIC_DOMAIN_URL || "http://localhost:3001"}/api/user/top-contributors/${clubId}`);

      if (response?.topContributors) {
        setTopContributors(response.topContributors);
      }
    } catch (error) {
      console.error("Error fetching top contributors:", error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric"
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-hidden flex flex-col">
        <DialogHeader className="flex-shrink-0">
          <DialogTitle className="flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-500" />
            Top Contributors
            {clubName && (
              <Badge variant="secondary" className="ml-2">
                {clubName}
              </Badge>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900"></div>
            </div>
          ) : topContributors.length > 0 ? (
            <div className="space-y-4">
              {topContributors.map((contributor) => (
                <div
                  key={contributor.id}
                  className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  {/* Achievement Badge */}
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-white shadow-lg">
                      {contributor.Achievement.imageUrl ? (
                        <Image
                          src={contributor.Achievement.imageUrl}
                          alt={contributor.Achievement.name}
                          width={48}
                          height={48}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center text-xl"
                          style={{ 
                            backgroundColor: contributor.Achievement.color + "20", 
                            color: contributor.Achievement.color,
                            fontFamily: '"Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji", "EmojiOne Color", "Android Emoji", sans-serif'
                          }}
                        >
                          {contributor.Achievement.icon}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* User Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <UserAvatar
                        src={contributor.User.profileImageUrl}
                        alt={`${contributor.User.firstName} ${contributor.User.lastName}`}
                        className="w-8 h-8"
                      />
                      <div>
                        <h3 className="font-semibold text-gray-900 truncate">
                          {contributor.User.firstName} {contributor.User.lastName}
                        </h3>
                        <p className="text-sm text-gray-500">@{contributor.User.username}</p>
                      </div>
                    </div>
                    
                    {/* Achievement Details */}
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Badge variant="outline" className="text-xs">
                        {contributor.Achievement.name}
                      </Badge>
                      <span>•</span>
                      <span>Earned {formatDate(contributor.earnedAt)}</span>
                    </div>

                    {/* Stats */}
                    {contributor.metadata && (
                      <div className="flex gap-4 mt-2 text-xs text-gray-500">
                        {contributor.metadata.postsCount && (
                          <span>{contributor.metadata.postsCount} posts</span>
                        )}
                        {contributor.metadata.commentsCount && (
                          <span>{contributor.metadata.commentsCount} comments</span>
                        )}
                        {contributor.metadata.likesReceived && (
                          <span>{contributor.metadata.likesReceived} likes</span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Club Badge if applicable */}
                  {contributor.Club && (
                    <div className="flex-shrink-0">
                      <Badge variant="secondary" className="text-xs">
                        {contributor.Club.name}
                      </Badge>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Top Contributors Yet</h3>
              <p className="text-gray-500">
                Be the first to earn the Top Contributor achievement for this club!
              </p>
            </div>
          )}
        </div>

        <div className="flex-shrink-0 pt-4 border-t">
          <Button onClick={onClose} className="w-full">
            <X className="w-4 h-4 mr-2" />
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default TopContributorsModal;
