import { IconType } from "react-icons";

export type User = {
  id: string;
  firstName: string;
  middleName: string;
  lastName: string;
  username: string;
  email: string;
  profileImageUrl: string;
  coverPhotoUrl: string;
  role: "user" | "admin";
  status: "active" | "blocked";
  achievements: Achievement[];
  leaguesYouFollow: League[];
  clubsYouFollow: Club[];
  FannedClubs: Club[];
  hasSkippedClubPrompt: boolean;
  hasSeenProductTour: boolean;
  Followers: User[];
  Following: User[];
  lastAccess: string;
  createdAt: string;
  updatedAt: string;
  notificationPreferences?: {
    profileView: boolean;
    follow: boolean;
    postComment: boolean;
    achievement: boolean;
    commentReply: boolean;
    commentLike: boolean;
    postLike: boolean;
  };
};

export type Topic = Post;

export type TopicCardProp = {
  topic: Topic;
  isTrending?: boolean;
};

export type TopicPageData = {
  posts: number;
  followers: number;
  topContributors: User[];
  topics: Topic[];
};

export type Club = {
  id: string;
  name: string;
  topicCount: number;
  lastAccess: string;
  description: string;
  logo: string;
  backgroundImage: string;
  pinned?: boolean;
  followedByUser?: boolean;
};

export type League = {
  id: string;
  name: string;
  logo: string;
  description: string;
  clubCount: number;
  lastAccess: string;
  createdAt: string;
  memberCount: number;
  backgroundImage: string;
  pinned?: boolean;
  sortOrder?: number | null;
};

export type ClubRequest = {
  id: string;
  leagueName: string;
  clubName: string;
  status: "pending" | "approved" | "rejected";
  reviewedAt: string | null;
  createdAt: string;
  Requester: Pick<User, "id" | "firstName" | "lastName" | "username" | "profileImageUrl">;
  ReviewedByAdmin: Pick<User, "id" | "firstName" | "lastName" | "username" | "profileImageUrl"> | null;
};

export type LeagueData = {
  leagues: League[];
  status: string;
};

export type Advertisement = {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  linkUrl?: string;
  adType: 'topics_card' | 'sidebar_rectangle';
  targetAudience: 'all' | 'specific_clubs';
  targetClubIds?: string[];
  impressions: number;
  clicks: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  priority: number;
  createdAt: string;
  updatedAt: string;
};

export type ClubPageData = {
  clubs: Club[];
  league: League;
  user: User;
  relatedLeagues: League[];
};

export type LeftSidebarProps = {
  user: User;
};

export type DashboardPageData = {
  posts: number;
  followers: number;
  profileViews: User[];
  topics: Topic[];
  leaguesYouFollow: League[];
  clubsYouFollow: Club[];
};

export type ProfileHeaderProps = { user: User };

export type HeaderProps = { user: User };

export type LeftSidebarLinkProps = {
  href: string;
  text: string;
  isActive: boolean;
  icon: IconType;
};

export type Achievement = {
  name: string;
  image: string;
  description: string;
};

export type AchievementCardProps = {
  achievements: Achievement[];
};

export type Post = {
  id: string;
  title: string;
  content: string;
  images: string[];
  likes: number;
  shares: number;
  commentCount: number;
  link: string;
  user: User;
  createdAt: string;
  likedByUser: boolean;
  viewCount?: number;
  clubId?: string;
  club?: Club;
  pinned?: boolean;
};

export type BaseComment = {
  id: string;
  replyCount: number;
  likes: number;
  shares: number;
  user: User;
  replyTo?: User;
  content?: string;
  imageUrl?: string;
  audioUrl?: string;
  likedByUser: boolean;
  createdAt: string;
  updatedAt?: string;
  isDeleted?: boolean;
  rootCommentId?: string;
};

export type Comment = BaseComment & {
  replies?: BaseComment[];
};

export type CommentType = Comment;

export type TopConversationsData = {
  conversations: Post[];
};

export type PostCardProps = Post;
