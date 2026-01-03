import { useState, useMemo } from "react";
import { Header } from "@/components/Header";
import { SearchBar } from "@/components/SearchBar";
import { TopicFilter } from "@/components/TopicFilter";
import { VideoCard } from "@/components/VideoCard";
import { useVideos } from "@/hooks/useVideos";

const Index = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);

  const { data: videos, isLoading, error } = useVideos();

  const handleToggleTopic = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic)
        ? prev.filter((t) => t !== topic)
        : [...prev, topic]
    );
  };

  const filteredVideos = useMemo(() => {
    // Ensure videos is an array before filtering
    if (!videos || !Array.isArray(videos)) {
      return [];
    }
    return videos.filter((video) => {
      const matchesSearch =
        searchQuery === "" ||
        video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        video.region?.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesTopics =
        selectedTopics.length === 0 ||
        selectedTopics.some((topic) => video.topics.includes(topic));

      return matchesSearch && matchesTopics;
    });
  }, [searchQuery, selectedTopics, videos]);

  return (
    <div className="min-h-screen bg-[#FFF8E7]">
      <Header />
      
      {/* Hero Section */}
      <section 
        className="relative text-primary-foreground py-12 md:py-16 bg-cover bg-center"
        style={{
          backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.5), rgba(0, 0, 0, 0.5)), url(/search-bg.png)',
          backgroundSize: 'cover',
          backgroundPosition: 'center'
        }}
      >
        <div className="container relative z-10">
          <h1 className="text-3xl md:text-5xl font-bold mb-4 text-center text-white">
            Malaysian Heritage Video Archive
          </h1>
          <p className="text-lg md:text-xl text-center mb-8 opacity-90 max-w-3xl mx-auto text-white">
            Discover and explore Malaysia's rich cultural heritage through curated video content
          </p>
          <div className="flex justify-center">
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
          </div>
        </div>
      </section>

      {/* Filter and Content Section */}
      <section className="container py-8">
        <TopicFilter
          selectedTopics={selectedTopics}
          onToggleTopic={handleToggleTopic}
        />
      </section>

      {/* Video Grid */}
      <section className="container pb-16">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-foreground">
            {isLoading ? "Loading videos..." : `${filteredVideos.length} ${filteredVideos.length === 1 ? "Video" : "Videos"} Found`}
          </h2>
        </div>
        
        {isLoading ? (
          <div className="text-center py-16">
            <p className="text-lg text-muted-foreground">
              Loading videos...
            </p>
          </div>
        ) : error ? (
          <div className="text-center py-16">
            <p className="text-lg text-red-500">
              Error loading videos: {error.message}
            </p>
          </div>
        ) : filteredVideos.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-lg text-muted-foreground">
              No videos found matching your search criteria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredVideos.map((video) => (
              <VideoCard key={video.id} video={video} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default Index;
