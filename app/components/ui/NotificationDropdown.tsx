"use client";

import { useState, useEffect, useRef } from "react";
import { Bell, Settings, Eye, UserPlus, MessageCircle, Trophy, Heart, Reply, Flag, AlertTriangle, ShieldPlus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import clientFetcher from "@/lib/clientFetcher";
import Swal from "sweetalert2";

interface Notification {
  id: string;
  type: string;
  title: string;
  message: string;
  data: any;
  isRead: boolean;
  createdAt: string;
  User?: {
    id: string;
    firstName: string;
    lastName: string;
    username: string;
    profileImageUrl: string;
  };
}

interface NotificationDropdownProps {
  className?: string;
}

const NotificationDropdown = ({ className = "" }: NotificationDropdownProps) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Fetch notifications and unread count
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
    fetchUnreadCount();
  }, [isOpen]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await clientFetcher<{
        status: string;
        notifications: Notification[];
        totalCount: number;
      }>(`${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/user/notifications?limit=1000`);
      
      if (response?.notifications) {
        setNotifications(response.notifications);
      }
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUnreadCount = async () => {
    try {
      const response = await clientFetcher<{
        status: string;
        unreadCount: number;
      }>(`${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/user/notifications/unread-count`);
      
      if (response?.unreadCount !== undefined) {
        setUnreadCount(response.unreadCount);
      }
    } catch (error) {
      console.error("Error fetching unread count:", error);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/user/notifications/${notificationId}`,
        "DELETE"
      );
      
      // Remove notification from local state immediately
      setNotifications(prev => 
        prev.filter(notif => notif.id !== notificationId)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error("Error deleting notification:", error);
    }
  };

  const deleteAllNotifications = async () => {
    try {
      await clientFetcher(
        `${process.env.NEXT_PUBLIC_DOMAIN_URL}/api/user/notifications/delete-all`,
        "DELETE"
      );
      
      // Clear all notifications from the list
      setNotifications([]);
      setUnreadCount(0);
    } catch (error) {
      console.error("Error deleting all notifications:", error);
    }
  };


  const handleNotificationClick = async (notification: Notification) => {
    try {
      // DEBUG: Log notification structure
      console.log('Notification clicked:', {
        type: notification.type,
        data: notification.data,
        dataKeys: Object.keys(notification.data || {}),
        postId: notification.data?.postId
      });
      
      // Parse data if it's a string
      let notificationData = notification.data;
      if (typeof notificationData === 'string') {
        try {
          notificationData = JSON.parse(notificationData);
        } catch (e) {
          console.error('Failed to parse notification data:', e);
        }
      }
      
      // Types that require postId
      const requiresPostId = ['post_comment', 'post_like', 'comment_reply', 'comment_like', 'admin_warning'];
      
      // Check if notification requires postId but doesn't have it
      if (requiresPostId.includes(notification.type) && !notificationData?.postId) {
        console.warn('Missing postId for notification:', notification);
        await Swal.fire({
          icon: 'info',
          title: 'Outdated Notification',
          text: 'This notification is from before a system update and cannot be opened.',
          confirmButtonText: 'Delete This Notification',
          showCancelButton: true,
          cancelButtonText: 'Keep It'
        }).then((result) => {
          if (result.isConfirmed) {
            deleteNotification(notification.id);
          }
        });
        return;
      }
      
      const link = getNotificationLink(notification);
      
      // Additional safety check for invalid links
      if (link === '#' || !link) {
        console.warn('Invalid link for notification:', notification);
        return;
      }
      
      // Delete the notification instead of marking as read
      await deleteNotification(notification.id);
      
      // Navigate after deletion
      router.push(link);
      setIsOpen(false);
    } catch (error) {
      console.error('Error handling notification click:', error);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "profile_view":
        return <Eye className="w-4 h-4 text-blue-500" />;
      case "follow":
        return <UserPlus className="w-4 h-4 text-green-500" />;
      case "post_comment":
        return <MessageCircle className="w-4 h-4 text-blue-500" />;
      case "achievement":
        return <Trophy className="w-4 h-4 text-yellow-500" />;
      case "comment_reply":
        return <Reply className="w-4 h-4 text-purple-500" />;
      case "comment_like":
      case "post_like":
        return <Heart className="w-4 h-4 text-red-500" />;
      case "content_report":
        return <Flag className="w-4 h-4 text-orange-500" />;
      case "admin_warning":
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case "club_request":
        return <ShieldPlus className="w-4 h-4 text-orange-500" />;
      default:
        return <Bell className="w-4 h-4 text-gray-500" />;
    }
  };

  const getNotificationLink = (notification: Notification) => {
    switch (notification.type) {
      case "profile_view":
        return `/user/dashboard`;
      case "follow":
        return `/user/dashboard`;
      case "post_comment":
        return `/post/${notification.data?.postId}`;
      case "achievement":
        return `/user/dashboard`;
      case "comment_reply":
        return `/post/${notification.data?.postId}`;
      case "comment_like":
        return `/post/${notification.data?.postId}`;
      case "post_like":
        return `/post/${notification.data?.postId}`;
      case "content_report":
        return `/admin/reports`;
      case "club_request":
        return `/admin/club_requests`;
      case "admin_warning":
        if (!notification.data?.postId) return "#";
        return notification.data?.commentId
          ? `/post/${notification.data.postId}?highlightComment=${notification.data.commentId}`
          : `/post/${notification.data.postId}`;
      default:
        return "#";
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

    if (diffInSeconds < 60) return "Just now";
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
    if (diffInSeconds < 2592000) return `${Math.floor(diffInSeconds / 86400)}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={`relative ${className}`} ref={dropdownRef}>
      {/* Notification Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="relative p-2 text-gray-600 hover:text-gray-900 transition-colors"
      >
        <Bell className="w-6 h-6" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
            {unreadCount > 99 ? "99+" : unreadCount}
          </span>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div className="absolute right-0 sm:right-0 max-sm:right-auto max-sm:left-1/2 max-sm:-translate-x-1/2 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50 overflow-x-hidden">
          {/* Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Notifications</h3>
            <div className="flex items-center space-x-2">
              {unreadCount > 0 && (
                <button
                  onClick={deleteAllNotifications}
                  className="text-sm text-blue-600 hover:text-blue-800"
                >
                  Mark all read
                </button>
              )}
              <Link
                href="/user/settings"
                className="p-1 text-gray-400 hover:text-gray-600"
                onClick={() => setIsOpen(false)}
              >
                <Settings className="w-4 h-4" />
              </Link>
            </div>
          </div>

          {/* Notifications List */}
          <div className="max-h-96 overflow-y-auto overflow-x-hidden">
            {loading ? (
              <div className="p-4 text-center">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500 mx-auto"></div>
              </div>
            ) : notifications.length === 0 ? (
              <div className="p-4 text-center text-gray-500">
                No notifications yet
              </div>
            ) : (
              notifications.map((notification) => {
                return (
                  <div
                    key={notification.id}
                    className={`block p-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer ${
                      !notification.isRead ? "bg-blue-50" : ""
                    }`}
                    onClick={() => handleNotificationClick(notification)}
                  >
                  <div className="flex items-start space-x-3">
                    {/* Avatar or Icon */}
                    <div className="flex-shrink-0">
                      {notification.data?.viewerProfileImage || 
                       notification.data?.followerProfileImage || 
                       notification.data?.commenterProfileImage || 
                       notification.data?.likerProfileImage || 
                       notification.data?.replierProfileImage ? (
                        <div className="relative">
                          <Image
                            src={notification.data?.viewerProfileImage || 
                                  notification.data?.followerProfileImage || 
                                  notification.data?.commenterProfileImage || 
                                  notification.data?.likerProfileImage || 
                                  notification.data?.replierProfileImage}
                            alt="Profile"
                            width={40}
                            height={40}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                          <div className="absolute -top-1 -right-1 bg-white rounded-full p-1">
                            {getNotificationIcon(notification.type)}
                          </div>
                        </div>
                      ) : (
                        <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                          {getNotificationIcon(notification.type)}
                        </div>
                      )}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {notification.title}
                      </p>
                      <p className="text-sm text-gray-600 mt-1 break-words overflow-hidden text-ellipsis line-clamp-2">
                        {notification.message}
                      </p>
                      {notification.type === "admin_warning" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push("/rules");
                            setIsOpen(false);
                          }}
                          className="text-xs text-blue-600 hover:text-blue-800 hover:underline mt-1"
                        >
                          Read Community Rules &rarr;
                        </button>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {formatTimeAgo(notification.createdAt)}
                      </p>
                    </div>

                    {/* Unread indicator */}
                    {!notification.isRead && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0 mt-2"></div>
                    )}
                  </div>
                  </div>
                );
              })
            )}
          </div>

        </div>
      )}
    </div>
  );
};

export default NotificationDropdown;
