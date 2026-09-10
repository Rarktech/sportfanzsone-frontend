import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/app/components/ui/avatar";
import { User } from "@/types";

type UserAvatarType = {
  user?: User;
  alt?: string;
  src?: string;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
};

function getColorFromString(str: string) {
  if (!str || str.length === 0) return "hsl(0, 0%, 80%)";
  
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue = hash % 360;
  return `hsl(${hue}, 70%, 80%)`;
}

const UserAvatar = ({ user, alt, src, className, size = "md" }: UserAvatarType) => {
  // Determine the display name and image source
  const displayName = user 
    ? `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.username || 'User'
    : alt || 'User';
  
  const imageSrc = user?.profileImageUrl || src;
  
  // Size classes
  const sizeClasses = {
    sm: "w-8 h-8",
    md: "w-12 h-12", 
    lg: "w-16 h-16",
    xl: "w-24 h-24"
  };

  const fallbackColor = getColorFromString(displayName);

  return (
    <Avatar className={`${sizeClasses[size]} ${className || ''}`}>
      <AvatarImage src={imageSrc} className="object-cover" />
      <AvatarFallback
        className="w-full h-full"
        style={{ backgroundColor: fallbackColor, color: "#000" }}
      >
        {displayName.charAt(0).toUpperCase()}
      </AvatarFallback>
    </Avatar>
  );
};
export default UserAvatar;
