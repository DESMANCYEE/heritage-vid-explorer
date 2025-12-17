import { useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import { Header } from "@/components/Header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ArrowLeft, MapPin, Calendar, Clock } from "lucide-react";
import { useVideos } from "@/hooks/useVideos";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";

const VideoDetail = () => {
  const { id } = useParams();
  const queryClient = useQueryClient();
  const hasIncremented = useRef(false);
  const { data: videos = [], isLoading, error } = useVideos();
  const video = videos.find((v) => v.id === id);

  useEffect(() => {
    if (!video || !id || hasIncremented.current) return;
    hasIncremented.current = true;

    const incrementView = async () => {
      const current = typeof video.view === "number" ? video.view : 0;
      const { error: updateError } = await supabase
        .from("videos")
        .update({ view: current + 1 })
        .eq("id", id);

      if (!updateError) {
        queryClient.invalidateQueries({ queryKey: ["videos"] });
      } else {
        console.error("Failed to increment view", updateError);
      }
    };

    incrementView();
  }, [video, id, queryClient]);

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
                src={video.videoUrl}
                title={video.title}
                className="w-full h-full"
                allowFullScreen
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
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                {video.duration}
              </div>
            </div>

            <div className="prose max-w-none">
              <h2 className="text-xl font-semibold mb-3 text-foreground">Description</h2>
              <p className="text-muted-foreground leading-relaxed">
                {video.description}
              </p>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-card border rounded-lg p-6 shadow-soft sticky top-20">
              <h3 className="text-lg font-semibold mb-4 text-card-foreground">
                Topics
              </h3>
              <div className="flex flex-wrap gap-2 mb-6">
                {video.topics.map((topic) => (
                  <Badge key={topic} variant="default">
                    {topic}
                  </Badge>
                ))}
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
                <div>
                  <span className="font-medium text-card-foreground">Duration:</span> {video.duration}
                </div>
                {video.region && (
                  <div>
                    <span className="font-medium text-card-foreground">Region:</span> {video.region}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default VideoDetail;
