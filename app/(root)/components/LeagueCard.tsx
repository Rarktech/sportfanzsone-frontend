import Image from "next/image";
import * as motion from "motion/react-client";
import { formatRelativeTime } from "@/lib/formatRelativeTime";

type LeagueCardProps = {
  leagueName: string;
  clubCount: number;
  lastActivity: string;
  description: string;
  logo: string;
  backgroundImage: string;
  isOtherFanszone?: boolean;
};

const LeagueCard = ({
  leagueName,
  clubCount,
  lastActivity,
  description,
  logo,
  backgroundImage,
  isOtherFanszone = false,
}: LeagueCardProps) => {
  return (
    <motion.div className="bg-white shadow-card hover:shadow-card-active hover:scale-102 rounded-3xl p-6 w-80 h-80 cursor-pointer transition-all duration-150 ease-in-out flex flex-col">
      <div
        className={`mb-4 shadow-card rounded-3xl px-5 py-6 h-24 flex items-center ${
          isOtherFanszone 
            ? 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white' 
            : 'text-white bg-cover bg-center'
        }`}
        style={!isOtherFanszone ? { backgroundImage: `url(${backgroundImage})` } : {}}
      >
        <h1 className="font-bold text-xl truncate">{leagueName}</h1>
      </div>
      {!isOtherFanszone && (
        <div className="flex justify-between items-center gap-3 mb-4">
          <div className="flex flex-col justify-center">
            <span className="text-gray-500 text-sm mb-1">CLUBS</span>
            <span className="font-bold text-lg">{clubCount}</span>
          </div>
          <div className="flex flex-col justify-center">
            <span className="text-gray-500 text-sm mb-1">LAST ACTIVITY</span>
            <span className="font-bold text-lg">{formatRelativeTime(lastActivity)}</span>
          </div>
        </div>
      )}
      <div className="flex flex-col justify-center flex-1">
        <span className="text-gray-500 text-sm mb-1">DESCRIPTION</span>
        <div className="flex justify-start items-start gap-3">
          <Image
            src={logo}
            width={200}
            height={200}
            alt="League logo"
            className="h-10 w-10 object-cover rounded-full flex-shrink-0"
          />
          <span className="text-sm line-clamp-4 overflow-hidden text-ellipsis break-words">
            {description}
          </span>
        </div>
      </div>
    </motion.div>
  );
};

export default LeagueCard;
