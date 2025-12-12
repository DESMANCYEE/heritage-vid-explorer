import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Check, BarChart3, TrendingUp, Video, Activity } from "lucide-react";
import { topics } from "@/data/mockVideos";
import { useVideos } from "@/hooks/useVideos";
import { toast } from "sonner";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

// Mock statistics data
const topicStats = topics.map((topic) => ({
  name: topic,
  views: Math.floor(Math.random() * 100) + 50,
})).sort((a, b) => b.views - a.views);

const sentimentData = [
  { 
    video: "George Town Heritage Conservation", 
    sentiments: { positive: 65, neutral: 25, negative: 10 },
    keywords: ["pride", "appreciation", "concern"],
    emotion: "Hopeful"
  },
  { 
    video: "Traditional Malay Architecture", 
    sentiments: { positive: 80, neutral: 15, negative: 5 },
    keywords: ["admiration", "nostalgia", "respect"],
    emotion: "Nostalgic"
  },
  { 
    video: "Sabah Cultural Traditions", 
    sentiments: { positive: 75, neutral: 20, negative: 5 },
    keywords: ["celebration", "unity", "heritage"],
    emotion: "Joyful"
  },
  { 
    video: "Community Heritage Initiatives", 
    sentiments: { positive: 70, neutral: 25, negative: 5 },
    keywords: ["determination", "community", "preservation"],
    emotion: "Inspired"
  },
  { 
    video: "Modernization and Urban Heritage", 
    sentiments: { positive: 40, neutral: 35, negative: 25 },
    keywords: ["tension", "balance", "progress"],
    emotion: "Contemplative"
  },
];

const Admin = () => {
  const { data: videos = [] } = useVideos();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    region: "",
    videoFile: null as File | null,
  });
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const topVideos = videos
    .map((video) => ({
      ...video,
      views: Math.floor(Math.random() * 500) + 100,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, 5);

  const handleTopicToggle = (topic: string) => {
    setSelectedTopics((prev) =>
      prev.includes(topic) ? prev.filter((t) => t !== topic) : [...prev, topic]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.videoFile) {
      toast.error("Please fill in required fields");
      return;
    }

    setIsUploading(true);
    
    // Simulate upload process
    await new Promise((resolve) => setTimeout(resolve, 2000));
    
    toast.success("Video uploaded successfully! Classification in progress...", {
      description: "Your video will be available shortly.",
    });

    // Reset form
    setFormData({
      title: "",
      description: "",
      region: "",
      videoFile: null,
    });
    setSelectedTopics([]);
    setIsUploading(false);
  };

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
                      <Video className="h-6 w-6 text-primary" />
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
                      <p className="text-2xl font-bold">
                        {topVideos.reduce((sum, v) => sum + v.views, 0)}
                      </p>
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

              {/* Sentiment Insights Section */}
              <Card className="p-6">
                <div className="flex items-center gap-2 mb-6">
                  <Activity className="h-5 w-5 text-primary" />
                  <h3 className="text-lg font-semibold">Sentiment Insights</h3>
                </div>
                <p className="text-sm text-muted-foreground mb-6">
                  Emotional analysis from video content and viewer discussions
                </p>
                <div className="space-y-6">
                  {sentimentData.map((item, index) => (
                    <div key={index} className="border-b border-border/30 last:border-0 pb-6 last:pb-0">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-medium text-foreground">{item.video}</h4>
                          <p className="text-sm text-muted-foreground mt-1">
                            Overall emotion: <span className="font-semibold text-primary">{item.emotion}</span>
                          </p>
                        </div>
                      </div>
                      
                      {/* Sentiment bars */}
                      <div className="space-y-2 mb-3">
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground w-16">Positive</span>
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-emerald-500" 
                              style={{ width: `${item.sentiments.positive}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-foreground w-10 text-right">
                            {item.sentiments.positive}%
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground w-16">Neutral</span>
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-amber-500" 
                              style={{ width: `${item.sentiments.neutral}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-foreground w-10 text-right">
                            {item.sentiments.neutral}%
                          </span>
                        </div>
                        
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-muted-foreground w-16">Negative</span>
                          <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-rose-500" 
                              style={{ width: `${item.sentiments.negative}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium text-foreground w-10 text-right">
                            {item.sentiments.negative}%
                          </span>
                        </div>
                      </div>

                      {/* Keywords */}
                      <div className="flex flex-wrap gap-2">
                        {item.keywords.map((keyword, i) => (
                          <span 
                            key={i}
                            className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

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
                  {/* Video Upload */}
                  <div className="space-y-2">
                    <Label htmlFor="video">Video File *</Label>
                    <div className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer">
                      <Input
                        id="video"
                        type="file"
                        accept="video/mp4,video/quicktime"
                        className="hidden"
                        onChange={(e) =>
                          setFormData({ ...formData, videoFile: e.target.files?.[0] || null })
                        }
                      />
                      <label htmlFor="video" className="cursor-pointer">
                        <Upload className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                        {formData.videoFile ? (
                          <p className="text-sm font-medium text-foreground">
                            {formData.videoFile.name}
                          </p>
                        ) : (
                          <>
                            <p className="text-sm font-medium text-foreground mb-1">
                              Click to upload video
                            </p>
                            <p className="text-xs text-muted-foreground">MP4 or MOV (max 500MB)</p>
                          </>
                        )}
                      </label>
                    </div>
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
                    />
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
                    />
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
