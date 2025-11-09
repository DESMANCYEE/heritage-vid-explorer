import { Link } from "react-router-dom";
import { Video, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";

export const Header = () => {
  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-hero">
            <Video className="h-6 w-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-foreground">BWM Video Bank</h1>
            <p className="text-xs text-muted-foreground">Badan Warisan Malaysia</p>
          </div>
        </Link>

        <nav className="flex items-center gap-4">
          <Link to="/">
            <Button variant="ghost">Browse Videos</Button>
          </Link>
          <Link to="/admin">
            <Button variant="outline" className="gap-2">
              <Upload className="h-4 w-4" />
              Admin Panel
            </Button>
          </Link>
        </nav>
      </div>
    </header>
  );
};
