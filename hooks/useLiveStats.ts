import { useState, useEffect } from 'react';
import clientFetcher from '@/lib/clientFetcher';
import { getApiUrl } from '@/lib/apiConfig';

interface LiveStats {
  activeUsers: number;
  guestUsers: number;
  totalOnline: number;
  totalRegistered: number;
}

interface LiveStatsResponse {
  status: string;
  data: LiveStats;
}

export const useLiveStats = (refreshInterval: number = 30000) => {
  const [stats, setStats] = useState<LiveStats>({
    activeUsers: 0,
    guestUsers: 0,
    totalOnline: 0,
    totalRegistered: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchStats = async () => {
    try {
      setError(null);
      const apiUrl = getApiUrl("/api/live_stats");
      console.log('Fetching live stats from:', apiUrl);
      const response = await clientFetcher<LiveStatsResponse>(apiUrl);
      console.log('Live stats response received:', response);
      
      // Extract the data from the response
      if (response && response.status === 'success' && response.data) {
        setStats(response.data);
        console.log('Stats set to:', response.data);
      } else {
        console.error('Invalid response format:', response);
        setError('Invalid response format');
      }
    } catch (err) {
      console.error('Error fetching live stats:', err);
      setError('Failed to fetch live stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
    
    const interval = setInterval(fetchStats, refreshInterval);
    
    return () => clearInterval(interval);
  }, [refreshInterval]);

  const formatNumber = (num: number | undefined): string => {
    if (!num || num === undefined) return '0';
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  return {
    stats,
    loading,
    error,
    formatNumber,
    refetch: fetchStats
  };
};
