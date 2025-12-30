import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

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
  status?: string;
  ai_analysis?: any;
}

export const topics = [
  "Inspirational",
  "Controversial",
  "Educational",
  "Emotional",
  "Entertaining",
  "Critical",
  "Relaxing",
  "Others"
];

// API functions
export const getVideos = async (params?: {
  topic?: string;
  region?: string;
  search?: string;
}): Promise<Video[]> => {
  try {
    const response = await apiClient.get('/api/videos', { params });
    // Ensure we always return an array
    const data = response.data;
    if (Array.isArray(data)) {
      return data;
    }
    console.warn('API returned non-array data:', data);
    return [];
  } catch (error) {
    console.error('Error fetching videos:', error);
    return [];
  }
};

export const getVideoById = async (id: string): Promise<Video | null> => {
  try {
    const response = await apiClient.get(`/api/videos/${id}`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching video ${id}:`, error);
    return null;
  }
};

export const createVideo = async (videoData: Omit<Video, 'id' | 'uploadDate' | 'view'>): Promise<Video | null> => {
  try {
    const response = await apiClient.post('/api/videos', videoData);
    return response.data;
  } catch (error) {
    console.error('Error creating video:', error);
    throw error;
  }
};

export const updateVideo = async (id: string, videoData: Partial<Video>): Promise<Video | null> => {
  try {
    const response = await apiClient.put(`/api/videos/${id}`, videoData);
    return response.data;
  } catch (error) {
    console.error(`Error updating video ${id}:`, error);
    throw error;
  }
};

export const deleteVideo = async (id: string): Promise<boolean> => {
  try {
    await apiClient.delete(`/api/videos/${id}`);
    return true;
  } catch (error) {
    console.error(`Error deleting video ${id}:`, error);
    return false;
  }
};

export const incrementViewCount = async (id: string): Promise<Video | null> => {
  try {
    const response = await apiClient.post(`/api/videos/${id}/view`);
    return response.data;
  } catch (error) {
    console.error(`Error incrementing view for video ${id}:`, error);
    return null;
  }
};

export const getStatistics = async (): Promise<any> => {
  try {
    const response = await apiClient.get('/api/statistics');
    return response.data;
  } catch (error) {
    console.error('Error fetching statistics:', error);
    return {
      total_videos: 0,
      total_views: 0,
      top_videos: [],
      topic_stats: []
    };
  }
};

export interface VideoSummary {
  video_id: string;
  summary: string;
  generated_at: string;
}

export const getVideoSummary = async (id: string): Promise<VideoSummary | null> => {
  try {
    const response = await apiClient.get(`/api/videos/${id}/summary`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching video summary ${id}:`, error);
    return null;
  }
};

export interface RelatedVideo extends Video {
  match_score: number;
  matching_topics: string[];
}

export interface RelatedVideosResponse {
  video_id: string;
  related_videos: RelatedVideo[];
  total_found: number;
}

export const getRelatedVideos = async (id: string, limit: number = 5): Promise<RelatedVideosResponse | null> => {
  try {
    const response = await apiClient.get(`/api/videos/${id}/related`, {
      params: { limit }
    });
    return response.data;
  } catch (error) {
    console.error(`Error fetching related videos for ${id}:`, error);
    return null;
  }
};

// User authentication and role management
export const syncUser = async (userId: string): Promise<any> => {
  try {
    const response = await apiClient.post('/api/users/sync', { id: userId });
    return response.data;
  } catch (error) {
    console.error('Error syncing user:', error);
    return null;
  }
};

export const getUserRole = async (userId: string): Promise<{ user_id: string; user_role: string; created_at: string } | null> => {
  try {
    const response = await apiClient.get(`/api/users/${userId}/role`);
    return response.data;
  } catch (error) {
    console.error(`Error fetching user role for ${userId}:`, error);
    return null;
  }
};
