import { useEffect, useState } from "react";
import { useUser } from "@clerk/clerk-react";
import { syncUser, getUserRole } from "@/lib/api";

export const useUserRole = () => {
  const { user, isLoaded } = useUser();
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const initializeUser = async () => {
      if (!isLoaded) {
        setIsLoading(true);
        return;
      }

      if (!user) {
        setUserRole(null);
        setIsAdmin(false);
        setIsLoading(false);
        return;
      }

      try {
        // Sync user to Supabase (creates if doesn't exist)
        await syncUser(user.id);

        // Get user role from Supabase
        const roleData = await getUserRole(user.id);
        
        if (roleData) {
          setUserRole(roleData.user_role);
          setIsAdmin(roleData.user_role === 'admin');
        } else {
          setUserRole('user');
          setIsAdmin(false);
        }
      } catch (error) {
        console.error('Error initializing user:', error);
        setUserRole('user');
        setIsAdmin(false);
      } finally {
        setIsLoading(false);
      }
    };

    initializeUser();
  }, [user, isLoaded]);

  return {
    user,
    userRole,
    isAdmin,
    isLoading: isLoading || !isLoaded
  };
};
