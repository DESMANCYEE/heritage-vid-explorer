import { Badge } from "@/components/ui/badge";
import { topics } from "@/data/mockVideos";

interface TopicFilterProps {
  selectedTopics: string[];
  onToggleTopic: (topic: string) => void;
}

export const TopicFilter = ({ selectedTopics, onToggleTopic }: TopicFilterProps) => {
  return (
    <div className="w-full">
      <h3 className="text-sm font-semibold text-foreground mb-3">Filter by Topic</h3>
      <div className="flex flex-wrap gap-2">
        {topics.map((topic) => {
          const isSelected = selectedTopics.includes(topic);
          return (
            <Badge
              key={topic}
              variant={isSelected ? "default" : "outline"}
              className="cursor-pointer transition-all hover:scale-105 px-4 py-2 text-sm"
              onClick={() => onToggleTopic(topic)}
            >
              {topic}
            </Badge>
          );
        })}
      </div>
    </div>
  );
};
