import { useEffect, useRef, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ArrowLeft, MapPin, Calendar, Clock, Sparkles, Loader2 } from "lucide-react";
import { useVideos } from "@/hooks/useVideos";
import { incrementViewCount, Video, getVideoSummary, VideoSummary, getRelatedVideos, RelatedVideo } from "@/lib/api";
import { useQueryClient } from "@tanstack/react-query";

// Helper function to convert YouTube URL to embed format
const getEmbedUrl = (url: string): string => {
  if (!url) return "";
  
  // Already an embed URL
  if (url.includes("youtube.com/embed/")) {
    return url;
  }
  
  // Extract video ID from various YouTube URL formats
  let videoId = "";
  
  // Format: https://www.youtube.com/watch?v=VIDEO_ID
  if (url.includes("youtube.com/watch")) {
    const urlParams = new URLSearchParams(url.split("?")[1]);
    videoId = urlParams.get("v") || "";
  }
  // Format: https://youtu.be/VIDEO_ID
  else if (url.includes("youtu.be/")) {
    videoId = url.split("youtu.be/")[1].split("?")[0];
  }
  // Format: https://www.youtube.com/v/VIDEO_ID
  else if (url.includes("youtube.com/v/")) {
    videoId = url.split("/v/")[1].split("?")[0];
  }
  
  // Return embed URL if we found a video ID
  if (videoId) {
    return `https://www.youtube.com/embed/${videoId}`;
  }
  
  // For non-YouTube URLs, return as-is
  return url;
};

const VideoDetail = () => {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const hasIncremented = useRef(false);
  const { data: videos = [], isLoading, error } = useVideos() as { data: Video[], isLoading: boolean, error: any };
  const video = videos.find((v) => v.id === id);
  
  const [summary, setSummary] = useState<VideoSummary | null>(null);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [relatedVideos, setRelatedVideos] = useState<RelatedVideo[]>([]);
  const [isRelatedLoading, setIsRelatedLoading] = useState(false);

  useEffect(() => {
    if (!video || !id || hasIncremented.current) return;
    hasIncremented.current = true;

    const incrementView = async () => {
      const result = await incrementViewCount(id);
      if (result) {
        queryClient.invalidateQueries({ queryKey: ["videos"] });
      } else {
        console.error("Failed to increment view");
      }
    };

    incrementView();
  }, [video, id, queryClient]);

  // Fetch AI summary
  useEffect(() => {
    if (!id) return;
    
    const fetchSummary = async () => {
      setIsSummaryLoading(true);
      const summaryData = await getVideoSummary(id);
      setSummary(summaryData);
      setIsSummaryLoading(false);
    };
    
    fetchSummary();
  }, [id]);

  // Fetch related videos
  useEffect(() => {
    if (!id) return;
    
    const fetchRelated = async () => {
      setIsRelatedLoading(true);
      const relatedData = await getRelatedVideos(id, 5);
      if (relatedData) {
        setRelatedVideos(relatedData.related_videos);
      }
      setIsRelatedLoading(false);
    };
    
    fetchRelated();
  }, [id]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-16 text-center">
          <p className="text-lg text-muted-foreground">Loading video...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-16 text-center">
          <h1 className="text-3xl font-bold mb-4">Error</h1>
          <p className="text-lg text-red-500 mb-4">{error.message}</p>
          <Link to="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (!video) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-16 text-center">
          <h1 className="text-3xl font-bold mb-4">Video Not Found</h1>
          <Link to="/">
            <Button>Back to Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container py-8">
        <Link to="/">
          <Button variant="ghost" className="mb-6 gap-2">
            <ArrowLeft className="h-4 w-4" />
            Back to Videos
          </Button>
        </Link>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Video Player */}
          <div className="lg:col-span-2">
            <div className="aspect-video w-full bg-muted rounded-lg overflow-hidden mb-6 shadow-elevated">
              <iframe
                src={getEmbedUrl(video.videoUrl)}
                title={video.title}
                className="w-full h-full"
                allowFullScreen
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              />
            </div>

            <h1 className="text-3xl font-bold mb-4 text-foreground">
              {video.title}
            </h1>

            <div className="flex flex-wrap gap-4 mb-6 text-sm text-muted-foreground">
              {video.region && (
                <div className="flex items-center gap-1">
                  <MapPin className="h-4 w-4" />
                  {video.region}
                </div>
              )}
              <div className="flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                {new Date(video.uploadDate).toLocaleDateString()}
              </div>
              {video.duration && (
                <div className="flex items-center gap-1">
                  <Clock className="h-4 w-4" />
                  {video.duration}
                </div>
              )}
            </div>

            <div className="prose max-w-none mb-8">
              <h2 className="text-xl font-semibold mb-3 text-foreground">Description</h2>
              <p className="text-muted-foreground leading-relaxed">
                {video.description}
              </p>
            </div>

            {/* Related Videos Section */}
            <div className="mt-12">
              <h2 className="text-2xl font-semibold mb-6 text-foreground">Suggested Videos</h2>
              {isRelatedLoading ? (
                <div className="flex items-center justify-center py-12">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : relatedVideos.length > 0 ? (
                <div className="grid md:grid-cols-2 gap-6">
                  {relatedVideos.map((relatedVideo) => (
                    <Link key={relatedVideo.id} to={`/video/${relatedVideo.id}`}>
                      <Card className="overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
                        <div className="aspect-video w-full bg-muted relative">
                          {relatedVideo.thumbnail ? (
                            <img 
                              src={relatedVideo.thumbnail} 
                              alt={relatedVideo.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
                              <span className="text-4xl">🎥</span>
                            </div>
                          )}
                          {relatedVideo.duration && (
                            <div className="absolute bottom-2 right-2 bg-black/80 text-white px-2 py-1 rounded text-xs">
                              {relatedVideo.duration}
                            </div>
                          )}
                        </div>
                        <div className="p-4">
                          <h3 className="font-semibold text-base mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                            {relatedVideo.title}
                          </h3>
                          <div className="flex flex-wrap gap-1 mb-2">
                            {relatedVideo.matching_topics.slice(0, 3).map((topic) => (
                              <Badge key={topic} variant="secondary" className="text-xs">
                                {topic}
                              </Badge>
                            ))}
                          </div>
                          <p className="text-xs text-muted-foreground">
                            {relatedVideo.match_score} matching topic{relatedVideo.match_score > 1 ? 's' : ''}
                          </p>
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-muted-foreground">
                    No related videos found. This video may not have topics assigned yet.
                  </p>
                </Card>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1 space-y-6">
            {/* AI Summary Card */}
            <Card className="p-6 shadow-soft">
              <div className="flex items-center gap-2 mb-4">
                <Sparkles className="h-5 w-5 text-primary" />
                <h3 className="text-lg font-semibold text-card-foreground">
                  AI Summary
                </h3>
              </div>
              {isSummaryLoading ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="h-6 w-6 animate-spin text-primary" />
                </div>
              ) : summary ? (
                <div className="text-sm text-muted-foreground leading-relaxed">
                  {summary.summary}
                </div>
              ) : (
                <div className="text-sm text-muted-foreground italic">
                  AI summary is not available for this video. Please ensure the Gemini API key is configured.
                </div>
              )}
            </Card>

            {/* Video Details Card */}
            <Card className="p-6 shadow-soft sticky top-20">
              <h3 className="text-lg font-semibold mb-4 text-card-foreground">
                Topics
              </h3>
              <div className="flex flex-wrap gap-2 mb-6">
                {video.topics && video.topics.length > 0 ? (
                  video.topics.map((topic) => (
                    <Badge key={topic} variant="default">
                      {topic}
                    </Badge>
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground italic">No topics assigned</p>
                )}
              </div>

              <h3 className="text-lg font-semibold mb-4 text-card-foreground">
                About This Video
              </h3>
              <div className="space-y-3 text-sm text-muted-foreground">
                <div>
                  <span className="font-medium text-card-foreground">Video ID:</span> {video.id}
                </div>
                <div>
                  <span className="font-medium text-card-foreground">Upload Date:</span>{" "}
                  {new Date(video.uploadDate).toLocaleDateString("en-MY", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })}
                </div>
                {video.duration && (
                  <div>
                    <span className="font-medium text-card-foreground">Duration:</span> {video.duration}
                  </div>
                )}
                {video.region && (
                  <div>
                    <span className="font-medium text-card-foreground">Region:</span> {video.region}
                  </div>
                )}
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoDetail;
