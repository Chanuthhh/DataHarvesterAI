import { useQuery } from "@tanstack/react-query";
import { useState, useEffect } from "react";

export function useAuth() {
  const [storedEmail, setStoredEmail] = useState<string | null>(null);
  
  // Check localStorage on mount and when it changes
  useEffect(() => {
    const email = localStorage.getItem("userEmail");
    setStoredEmail(email);
    
    // Listen for storage changes
    const handleStorageChange = () => {
      const newEmail = localStorage.getItem("userEmail");
      setStoredEmail(newEmail);
    };
    
    window.addEventListener('storage', handleStorageChange);
    // Also listen for custom event in case of same-tab changes
    window.addEventListener('userEmailChanged', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('userEmailChanged', handleStorageChange);
    };
  }, []);
  
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
    staleTime: 5 * 60 * 1000, // 5 minutes
    gcTime: 10 * 60 * 1000, // 10 minutes  
  });

  // Create demo user with stored email
  const emailName = storedEmail ? storedEmail.split('@')[0] : "Learner";
  const capitalizedName = emailName.charAt(0).toUpperCase() + emailName.slice(1);
  
  const demoUser = {
    id: "demo-user-123",
    email: storedEmail || "learner@adaptivelearn.com",
    firstName: capitalizedName,
    lastName: ""
  };

  return {
    user: user || demoUser,
    isLoading: false, // Never show loading in demo mode
    isAuthenticated: true, // Always authenticated in demo mode
  };
}
