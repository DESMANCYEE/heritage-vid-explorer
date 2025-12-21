import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Check, BarChart3, TrendingUp, Video as VideoIcon, Loader2, ShieldAlert } from "lucide-react";
import { topics, createVideo, type Video } from "@/lib/api";
import { useVideos } from "@/hooks/useVideos";
import { useUserRole } from "@/hooks/useUserRole";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

const Admin = () => {
  const navigate = useNavigate();
  const { isAdmin, isLoading: isRoleLoading } = useUserRole();
  const { data: videos = [] } = useVideos() as { data: Video[] };
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    region: "",
    videoUrl: "",
    duration: "",
    thumbnail: "",
  });
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isFetchingMetadata, setIsFetchingMetadata] = useState(false);
  const [isMetadataFetched, setIsMetadataFetched] = useState(false);
  const videosWithViews = videos
    .map((video) => ({
      ...video,
      views: typeof video.view === "number" ? video.view : 0,
    }))
    .sort((a, b) => b.views - a.views);

  const totalViews = videosWithViews.reduce((sum, video) => sum + (video.views || 0), 0);

  const topVideos = videosWithViews.slice(0, 5);

  const topicStats = topics.map((topic) => ({
    name: topic,
    views: videosWithViews
      .filter((video) => Array.isArray(video.topics) && video.topics.includes(topic))
      .reduce((sum, video) => sum + (video.views || 0), 0),
  }));

  const handleTopicToggle = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const fetchYouTubeMetadata = async (url: string) => {
    setIsFetchingMetadata(true);
    try {
      // Extract YouTube video ID
      let videoId = "";
      if (url.includes("youtube.com/watch")) {
        const urlParams = new URLSearchParams(url.split("?")[1]);
        videoId = urlParams.get("v") || "";
      } else if (url.includes("youtu.be/")) {
        videoId = url.split("youtu.be/")[1].split("?")[0];
      }

      if (videoId) {
        // Fetch oEmbed data for title and author
        const oembedResponse = await fetch(`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`);
        
        if (oembedResponse.ok) {
          const data = await oembedResponse.json();
          
          // Fetch view count from noembed (includes view stats)
          let viewCount = 0;
          try {
            const noembedResponse = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${videoId}`);
            if (noembedResponse.ok) {
              const noembedData = await noembedResponse.json();
              // noembed sometimes includes view count in metadata
              if (noembedData.view_count) {
                viewCount = noembedData.view_count;
              }
            }
          } catch (e) {
            console.log("Could not fetch view count from noembed");
          }
          
          setFormData(prev => ({
            ...prev,
            title: data.title || "",
            description: `By ${data.author_name || "Unknown Creator"}`,
            duration: "",
            thumbnail: `https://img.youtube.com/vi/${videoId}/maxresdefault.jpg`,
          }));
          setIsMetadataFetched(true);
          toast.success(`Video metadata fetched!${viewCount > 0 ? ` Views: ${viewCount.toLocaleString()}` : ''}`);
        } else {
          toast.error("Could not fetch video metadata. Please enter manually.");
          setIsMetadataFetched(true);
        }
      } else {
        toast.info("Non-YouTube URL detected. Please enter title and description manually.");
        setIsMetadataFetched(true);
      }
    } catch (error) {
      toast.error("Could not fetch video metadata. Please enter manually.");
      setIsMetadataFetched(true);
    }
    setIsFetchingMetadata(false);
  };

  const handleVideoUrlChange = (url: string) => {
    setFormData({ ...formData, videoUrl: url });
    setIsMetadataFetched(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.videoUrl) {
      toast.error("Please fill in required fields");
      return;
    }

    setIsUploading(true);
    try {
      const videoData = {
        title: formData.title,
        description: formData.description,
        thumbnail: formData.thumbnail || "",
        videoUrl: formData.videoUrl,
        topics: selectedTopics,
        region: formData.region || undefined,
        duration: formData.duration || undefined,
      };

      await createVideo(videoData);

      toast.success("Video saved successfully", {
        description: "Your video has been added to the database.",
      });

      // Refresh videos list
      queryClient.invalidateQueries({ queryKey: ["videos"] });
    } catch (err: any) {
      console.error("Error saving video:", err);
      toast.error("Failed to save video", {
        description: err?.message ?? "Please try again.",
      });
      setIsUploading(false);
      return;
    }

    // Reset form
    setFormData({
      title: "",
      description: "",
      region: "",
      videoUrl: "",
      duration: "",
      thumbnail: "",
    });
    setSelectedTopics([]);
    setIsUploading(false);
    setIsMetadataFetched(false);
  };

  // Check if user is loading or not admin
  if (isRoleLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-16 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-primary mx-auto mb-4" />
            <p className="text-lg text-muted-foreground">Checking permissions...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container py-16">
          <Card className="max-w-2xl mx-auto p-12 text-center">
            <ShieldAlert className="h-16 w-16 text-destructive mx-auto mb-4" />
            <h1 className="text-3xl font-bold mb-4">Access Denied</h1>
            <p className="text-lg text-muted-foreground mb-6">
              You do not have permission to access the Admin Panel. This area is restricted to administrators only.
            </p>
            <Button onClick={() => navigate('/')} size="lg">
              Return to Home
            </Button>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container py-8">
        <div className="max-w-6xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Admin Panel</h1>
            <p className="text-muted-foreground">
              Manage and upload heritage videos for the BWM Video Bank
            </p>
          </div>

          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="overview" className="gap-2">
                <BarChart3 className="h-4 w-4" />
                Overview
              </TabsTrigger>
              <TabsTrigger value="upload" className="gap-2">
                <Upload className="h-4 w-4" />
                Upload Video
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              {/* Stats Cards */}
              <div className="grid md:grid-cols-3 gap-6">
                <Card className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-primary/10">
                      <VideoIcon className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Videos</p>
                      <p className="text-2xl font-bold">{videos.length}</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-accent/50">
                      <TrendingUp className="h-6 w-6 text-accent-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Total Views</p>
                      <p className="text-2xl font-bold">{totalViews}</p>
                    </div>
                  </div>
                </Card>

                <Card className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 rounded-lg bg-secondary/50">
                      <BarChart3 className="h-6 w-6 text-secondary-foreground" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Active Topics</p>
                      <p className="text-2xl font-bold">{topics.length}</p>
                    </div>
                  </div>
                </Card>
              </div>

              {/* Charts */}
              <div className="grid lg:grid-cols-2 gap-6">
                {/* Topic Views Chart */}
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Views by Topic</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topicStats}>
                      <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                      <XAxis 
                        dataKey="name" 
                        angle={-45}
                        textAnchor="end"
                        height={100}
                        className="text-xs"
                      />
                      <YAxis />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '0.5rem'
                        }}
                      />
                      <Bar dataKey="views" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Card>

                {/* Top Videos */}
                <Card className="p-6">
                  <h3 className="text-lg font-semibold mb-4">Most Viewed Videos</h3>
                  <div className="space-y-4">
                    {topVideos.map((video, index) => (
                      <div key={video.id} className="flex items-center gap-3">
                        <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-bold text-primary">
                          {index + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium truncate">{video.title}</p>
                          <p className="text-xs text-muted-foreground">{video.region}</p>
                        </div>
                        <div className="text-sm font-semibold">{video.views} views</div>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              {/* Upload Button */}
              <Card className="p-6 bg-gradient-to-br from-primary/5 to-accent/5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-lg font-semibold mb-1">Ready to upload new content?</h3>
                    <p className="text-sm text-muted-foreground">
                      Add heritage videos to expand the collection
                    </p>
                  </div>
                  <Button size="lg" onClick={() => {
                    const uploadTab = document.querySelector('[value="upload"]') as HTMLElement;
                    uploadTab?.click();
                  }}>
                    <Upload className="h-4 w-4 mr-2" />
                    Upload Video
                  </Button>
                </div>
              </Card>
            </TabsContent>

            {/* Upload Tab */}
            <TabsContent value="upload">
              <Card className="p-6 shadow-elevated">
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Video URL */}
                  <div className="space-y-2">
                    <Label htmlFor="videoUrl">Video URL *</Label>
                    <div className="flex gap-2">
                      <Input
                        id="videoUrl"
                        type="url"
                        placeholder="https://www.youtube.com/watch?v=... or YouTube URL"
                        value={formData.videoUrl}
                        onChange={(e) => handleVideoUrlChange(e.target.value)}
                        required
                        className="flex-1"
                      />
                      <Button
                        type="button"
                        onClick={() => fetchYouTubeMetadata(formData.videoUrl)}
                        disabled={!formData.videoUrl || isFetchingMetadata}
                      >
                        {isFetchingMetadata ? "Fetching..." : "Fetch Info"}
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Paste YouTube URL and click "Fetch Info" to auto-fill title and description
                    </p>
                  </div>

                  {/* Title */}
                  <div className="space-y-2">
                    <Label htmlFor="title">Video Title *</Label>
                    <Input
                      id="title"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="Enter video title"
                      required
                      disabled={!isMetadataFetched}
                    />
                    {!isMetadataFetched && (
                      <p className="text-xs text-amber-600">
                        Locked - Click "Fetch Info" to unlock
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  <div className="space-y-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Enter video description"
                      rows={4}
                      disabled={!isMetadataFetched}
                    />
                    {!isMetadataFetched && (
                      <p className="text-xs text-amber-600">
                        Locked - Click "Fetch Info" to unlock
                      </p>
                    )}
                  </div>

                  {/* Duration */}
                  <div className="space-y-2">
                    <Label htmlFor="duration">Duration (MM:SS)</Label>
                    <Input
                      id="duration"
                      value={formData.duration}
                      onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
                      placeholder="e.g., 3:45 or 12:30"
                    />
                    <p className="text-xs text-muted-foreground">
                      Enter video duration in minutes:seconds format
                    </p>
                  </div>

                  {/* Region */}
                  <div className="space-y-2">
                    <Label htmlFor="region">Region</Label>
                    <Input
                      id="region"
                      value={formData.region}
                      onChange={(e) => setFormData({ ...formData, region: e.target.value })}
                      placeholder="e.g., Penang, Sabah, Melaka"
                    />
                  </div>

                  {/* Topic Classification */}
                  <div className="space-y-2">
                    <Label>Topics (Auto-classification enabled)</Label>
                    <p className="text-xs text-muted-foreground mb-3">
                      Select topics manually or let the system classify automatically after upload
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {topics.map((topic) => (
                        <Badge
                          key={topic}
                          variant={selectedTopics.includes(topic) ? "default" : "outline"}
                          className="cursor-pointer transition-all hover:scale-105"
                          onClick={() => handleTopicToggle(topic)}
                        >
                          {selectedTopics.includes(topic) && <Check className="h-3 w-3 mr-1" />}
                          {topic}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {/* Submit */}
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full gap-2"
                    disabled={isUploading}
                  >
                    {isUploading ? (
                      <>Uploading & Classifying...</>
                    ) : (
                      <>
                        <Upload className="h-4 w-4" />
                        Upload Video
                      </>
                    )}
                  </Button>
                </form>

                {/* Info Card */}
                <Card className="mt-6 p-6 bg-muted/50 border-0">
                  <h3 className="font-semibold mb-2 text-foreground">About Auto-Classification</h3>
                  <p className="text-sm text-muted-foreground">
                    Once uploaded, videos are automatically analyzed and classified into relevant heritage topics.
                    The classification system uses content analysis to identify themes related to Architecture,
                    Tradition, Conservation, and other heritage categories.
                  </p>
                </Card>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default Admin;
