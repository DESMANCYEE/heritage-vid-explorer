// This file is kept for backward compatibility
// All video data now comes from the backend API via src/lib/api.ts

import type { Video } from '@/lib/api';

export type { Video };
export { topics, getVideos } from '@/lib/api';

// For backward compatibility, keep mockVideos but make it empty
export const mockVideos: Video[] = [];

