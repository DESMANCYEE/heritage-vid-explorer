import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Clock, MapPin } from "lucide-react";
import { Video } from "@/data/mockVideos";

interface VideoCardProps {
  video: Video;
}

export const VideoCard = ({ video }: VideoCardProps) => {
  return (
    <Link to={`/video/${video.id}`}>
      <Card className="overflow-hidden hover:shadow-elevated transition-all duration-300 hover:-translate-y-1 cursor-pointer">
        <div className="aspect-video relative overflow-hidden bg-muted">
          <img
            src={video.thumbnail}
            alt={video.title}
            className="object-cover w-full h-full transition-transform duration-300 hover:scale-105"
          />
          <div className="absolute bottom-2 right-2 bg-black/70 text-white px-2 py-1 rounded text-xs flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {video.duration}
          </div>
        </div>
        <div className="p-4">
          <h3 className="font-semibold text-lg mb-2 text-foreground line-clamp-2">
            {video.title}
          </h3>
          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
            {video.description}
          </p>
          {video.region && (
            <div className="flex items-center gap-1 text-xs text-muted-foreground mb-3">
              <MapPin className="h-3 w-3" />
              {video.region}
            </div>
          )}
          <div className="flex flex-wrap gap-1">
            {video.topics.slice(0, 3).map((topic) => (
              <Badge key={topic} variant="secondary" className="text-xs">
                {topic}
              </Badge>
            ))}
            {video.topics.length > 3 && (
              <Badge variant="secondary" className="text-xs">
                +{video.topics.length - 3}
              </Badge>
            )}
          </div>
        </div>
      </Card>
    </Link>
  );
};
