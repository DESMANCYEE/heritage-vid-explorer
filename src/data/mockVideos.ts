import { supabase } from '@/lib/supabase';

export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  topics: string[];
  region?: string;
  duration?: string;
  uploadDate: string;
  view?: number;
}

export const topics = [
  "Architecture",
  "Tradition",
  "Conservation",
  "Modernization",
  "Community",
  "Identity",
  "Memory",
  "Regional Heritage"
];

export const getVideos = async (): Promise<Video[]> => {
  const { data, error } = await supabase
    .from('videos')
    .select('*');

  if (error) {
    console.error('Error fetching videos:', error);
    return [];
  }

  return data || [];
};

// For backward compatibility, keep mockVideos but make it async
export const mockVideos: Video[] = []; // This will be replaced by fetched data
