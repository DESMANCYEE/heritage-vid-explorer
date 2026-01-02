import { useQuery } from '@tanstack/react-query';
import { getVideos } from '@/lib/api';

export const useVideos = () => {
  return useQuery({
    queryKey: ['videos'],
    queryFn: () => getVideos(),
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
};