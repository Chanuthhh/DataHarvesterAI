import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes  
  });

  // If there's an error or loading takes too long, return demo user
  const demoUser = {
    id: "demo-user-123",
    email: "demo@adaptivelearn.com",
    firstName: "Demo",
    lastName: "User"
  };

  return {
    user: user || demoUser,
    isLoading: false, // Never show loading in demo mode
    isAuthenticated: true, // Always authenticated in demo mode
  };
}
