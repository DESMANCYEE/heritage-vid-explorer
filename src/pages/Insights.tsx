import { Header } from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Activity } from "lucide-react";
import { useEffect, useState } from "react";
import { getVideos } from "@/lib/api";

interface SentimentData {
  video: string;
  sentiments: { positive: number; neutral: number; negative: number };
  categories: string[];
  summary: string;
}

const Insights = () => {
  const [sentimentData, setSentimentData] = useState<SentimentData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSentimentData = async () => {
      try {
        const videos = await getVideos();
        
        // Ensure videos is an array before processing
        if (!Array.isArray(videos)) {
          console.error('Videos is not an array:', videos);
          setLoading(false);
          return;
        }
        
        const processedData = videos
          .filter((video: any) => video.ai_analysis)
          .map((video: any) => {
            let aiAnalysis;
            
            // Parse ai_analysis if it's a string
            if (typeof video.ai_analysis === 'string') {
              try {
                aiAnalysis = JSON.parse(video.ai_analysis);
              } catch (e) {
                console.error('Error parsing ai_analysis:', e);
                return null;
              }
            } else {
              aiAnalysis = video.ai_analysis;
            }

            // Extract sentiment breakdown
            const sentiment = aiAnalysis?.sentiment_breakdown || {};
            const positive = Math.round((sentiment.positive || 0) * 100);
            const neutral = Math.round((sentiment.neutral || 0) * 100);
            const negative = Math.round((sentiment.negative || 0) * 100);

            return {
              video: video.title || 'Untitled Video',
              sentiments: {
                positive,
                neutral,
                negative
              },
              categories: aiAnalysis?.categories || [],
              summary: aiAnalysis?.summary || ''
            };
          })
          .filter(Boolean); // Remove null entries

        setSentimentData(processedData);
      } catch (error) {
        console.error('Error fetching sentiment data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSentimentData();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <main className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <p className="text-muted-foreground">Loading insights...</p>
          </div>
        </main>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Activity className="h-8 w-8 text-primary" />
            <h1 className="text-3xl font-bold">Sentiment Insights</h1>
          </div>
          <p className="text-muted-foreground">
            Emotional analysis from video content and viewer discussions
          </p>
        </div>

        <div className="space-y-6">
          {sentimentData.length === 0 ? (
            <Card className="p-6">
              <p className="text-center text-muted-foreground">
                No sentiment data available. Videos need to be processed by the AI worker first.
              </p>
            </Card>
          ) : (
            sentimentData.map((item, index) => (
              <Card key={index} className="p-6">
                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-semibold">{item.video}</h3>
                      {item.summary && (
                        <p className="text-sm text-muted-foreground mt-2 max-w-3xl">
                          {item.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Sentiment bars */}
                  <div className="space-y-3">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Positive</span>
                        <span className="font-medium">{item.sentiments.positive}%</span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-green-500 transition-all duration-500"
                          style={{ width: `${item.sentiments.positive}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Neutral</span>
                        <span className="font-medium">{item.sentiments.neutral}%</span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-yellow-500 transition-all duration-500"
                          style={{ width: `${item.sentiments.neutral}%` }}
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">Negative</span>
                        <span className="font-medium">{item.sentiments.negative}%</span>
                      </div>
                      <div className="h-2 bg-secondary rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-red-500 transition-all duration-500"
                          style={{ width: `${item.sentiments.negative}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Categories */}
                  {item.categories.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {item.categories.map((category, cidx) => (
                        <span
                          key={cidx}
                          className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                        >
                          {category}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default Insights;
