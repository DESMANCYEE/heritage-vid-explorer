import { useState } from "react";
import { Header } from "@/components/Header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Upload, Check } from "lucide-react";
import { topics } from "@/data/mockVideos";
import { toast } from "sonner";

const Admin = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    region: "",
    videoFile: null as File | null,
  });
  const [selectedTopics, setSelectedTopics] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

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
        <div className="max-w-3xl mx-auto">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Admin Panel</h1>
            <p className="text-muted-foreground">
              Upload and classify heritage videos for the BWM Video Bank
            </p>
          </div>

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
          </Card>

          {/* Info Card */}
          <Card className="mt-6 p-6 bg-muted/50">
            <h3 className="font-semibold mb-2 text-foreground">About Auto-Classification</h3>
            <p className="text-sm text-muted-foreground">
              Once uploaded, videos are automatically analyzed and classified into relevant heritage topics.
              The classification system uses content analysis to identify themes related to Architecture,
              Tradition, Conservation, and other heritage categories.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Admin;
