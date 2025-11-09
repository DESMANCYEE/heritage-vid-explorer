export interface Video {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  videoUrl: string;
  topics: string[];
  region?: string;
  uploadDate: string;
  duration: string;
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

export const mockVideos: Video[] = [
  {
    id: "1",
    title: "Traditional Malay Architecture",
    description: "Exploring the intricate designs of traditional Malay houses with elevated structures and wooden craftsmanship",
    thumbnail: "https://images.unsplash.com/photo-1582407947304-fd86f028f716?w=800&h=450&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    topics: ["Architecture", "Tradition"],
    region: "Peninsular Malaysia",
    uploadDate: "2024-01-15",
    duration: "8:45"
  },
  {
    id: "2",
    title: "George Town Heritage Conservation",
    description: "Documentary on the UNESCO World Heritage Site conservation efforts in George Town, Penang",
    thumbnail: "https://images.unsplash.com/photo-1583417267826-aebc4d1542e1?w=800&h=450&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    topics: ["Conservation", "Architecture", "Regional Heritage"],
    region: "Penang",
    uploadDate: "2024-02-20",
    duration: "12:30"
  },
  {
    id: "3",
    title: "Modernization and Urban Heritage",
    description: "How modern development impacts and coexists with heritage buildings in Kuala Lumpur",
    thumbnail: "https://images.unsplash.com/photo-1596422846543-75c6fc197f07?w=800&h=450&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    topics: ["Modernization", "Architecture"],
    region: "Kuala Lumpur",
    uploadDate: "2024-03-10",
    duration: "10:15"
  },
  {
    id: "4",
    title: "Community Heritage Initiatives",
    description: "Local communities preserving their cultural heritage through grassroots movements",
    thumbnail: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?w=800&h=450&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    topics: ["Community", "Identity", "Memory"],
    region: "Melaka",
    uploadDate: "2024-03-25",
    duration: "15:20"
  },
  {
    id: "5",
    title: "Sabah Cultural Traditions",
    description: "Indigenous cultural practices and traditional ceremonies of Sabah's ethnic communities",
    thumbnail: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&h=450&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    topics: ["Tradition", "Identity", "Regional Heritage"],
    region: "Sabah",
    uploadDate: "2024-04-05",
    duration: "18:40"
  },
  {
    id: "6",
    title: "Living Heritage: Craft Traditions",
    description: "Master craftsmen keeping alive traditional Malaysian handicrafts and techniques",
    thumbnail: "https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=800&h=450&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    topics: ["Tradition", "Memory", "Community"],
    region: "Terengganu",
    uploadDate: "2024-04-18",
    duration: "14:25"
  },
  {
    id: "7",
    title: "Conservation Techniques for Heritage Buildings",
    description: "Technical approaches and best practices in heritage building restoration and maintenance",
    thumbnail: "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=800&h=450&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    topics: ["Conservation", "Architecture"],
    region: "Ipoh",
    uploadDate: "2024-05-02",
    duration: "11:55"
  },
  {
    id: "8",
    title: "Sarawak Longhouse Heritage",
    description: "The architectural and social significance of traditional longhouses in Sarawak",
    thumbnail: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=800&h=450&fit=crop",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    topics: ["Architecture", "Tradition", "Regional Heritage"],
    region: "Sarawak",
    uploadDate: "2024-05-15",
    duration: "16:10"
  }
];
