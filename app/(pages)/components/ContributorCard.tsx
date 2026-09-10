import { User } from "@/types";
import UserAvatar from "@/app/components/ui/UserAvatar";
import Link from "next/link";

const ContributorCard = ({
  user
}: { user: User }) => {
  const { id, firstName, lastName, username, profileImageUrl } = user;
  
  return (
    <Link
      href={`/account/@${username}`}
      key={id}
      className="flex items-center flex-col gap-2 hover:from-blue-50 hover:to-indigo-50 hover:text-blue-700 hover:bg-blue-700/10 transition-colors duration-200 rounded-lg text-gray-800 font-semibold p-2"
    >
      <UserAvatar
        src={profileImageUrl}
        alt={`${firstName?.[0]}${lastName?.[0]}`}
        className="h-12 w-12 object-cover rounded-full"
      />
      <span className="text-xs text-center font-semibold inline-block w-16 truncate">
        {firstName}
      </span>
    </Link>
  );
};

export default ContributorCard;
