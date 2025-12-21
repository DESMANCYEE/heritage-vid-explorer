import { Header } from "@/components/Header";
import { Card } from "@/components/ui/card";
import { Activity } from "lucide-react";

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

const Insights = () => {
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
          {sentimentData.map((item, index) => (
            <Card key={index} className="p-6">
              <div className="space-y-4">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-lg font-semibold">{item.video}</h3>
                    <p className="text-sm text-muted-foreground mt-1">
                      Overall emotion: <span className="font-medium text-primary">{item.emotion}</span>
                    </p>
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

                {/* Keywords */}
                <div className="flex flex-wrap gap-2 pt-2">
                  {item.keywords.map((keyword, kidx) => (
                    <span
                      key={kidx}
                      className="px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                    >
                      {keyword}
                    </span>
                  ))}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </main>
    </div>
  );
};

export default Insights;
