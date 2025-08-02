import { useQuery } from "@tanstack/react-query";
import { getToken } from "@/lib/authUtils";

export function useAuth() {
  const token = getToken();
  
  const { data: user, isLoading } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
    enabled: !!token,
  });

  return {
    user,
    isLoading: isLoading && !!token,
    isAuthenticated: !!user && !!token,
  };
}
