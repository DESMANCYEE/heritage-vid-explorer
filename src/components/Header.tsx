import { Link } from "react-router-dom";
import { Video, Upload, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SignedIn, SignedOut, SignInButton, UserButton } from "@clerk/clerk-react";
import { useUserRole } from "@/hooks/useUserRole";

export const Header = () => {
  const { isAdmin } = useUserRole();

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
          <Link to="/insights">
            <Button variant="ghost">Insights</Button>
          </Link>
          <SignedIn>
            {isAdmin && (
              <Link to="/admin">
                <Button variant="outline" className="gap-2">
                  <Upload className="h-4 w-4" />
                  Admin Panel
                </Button>
              </Link>
            )}
            {/* Circular profile button when signed in */}
            <UserButton afterSignOutUrl="/" />
          </SignedIn>
          <SignedOut>
            {/* Circular profile button when NOT signed in - opens Clerk modal */}
            <SignInButton mode="modal">
              <button className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-200 hover:bg-gray-300 transition-colors">
                <User className="h-6 w-6 text-gray-600" />
              </button>
            </SignInButton>
          </SignedOut>
        </nav>
      </div>
    </header>
  );
};
