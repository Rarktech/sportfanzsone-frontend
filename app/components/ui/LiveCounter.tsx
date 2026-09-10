"use client";
import { useLiveStats } from '@/hooks/useLiveStats';

interface LiveCounterProps {
  className?: string;
  showTotal?: boolean;
}

const LiveCounter = ({ className = "", showTotal = false }: LiveCounterProps) => {
  const { stats, loading, formatNumber } = useLiveStats();

  if (loading || !stats) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className="animate-pulse bg-gray-200 h-4 w-32 rounded"></div>
      </div>
    );
  }

  return (
    <div className={`flex items-center gap-2 text-sm ${className}`}>
      <div className="flex items-center gap-1">
        <span className="text-green-500">🟢</span>
        <span className="text-gray-700">
          Active users: {formatNumber(stats.activeUsers || 0)}
        </span>
      </div>
      <span className="text-gray-400">|</span>
      <div className="flex items-center gap-1">
        <span className="text-yellow-500">🟡</span>
        <span className="text-gray-700">
          Guest users: {formatNumber(stats.guestUsers || 0)}
        </span>
      </div>
      {showTotal && (
        <>
          <span className="text-gray-400">|</span>
          <div className="flex items-center gap-1">
            <span className="text-blue-500">🔵</span>
            <span className="text-gray-700">
              Total: {formatNumber(stats.totalOnline || 0)}
            </span>
          </div>
        </>
      )}
    </div>
  );
};

export default LiveCounter;

