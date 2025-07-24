import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { data: aluno, isLoading, error } = useQuery({
    queryKey: ["/api/aluno"],
    retry: false,
    staleTime: 0, // No cache to avoid stale state issues
    refetchOnMount: true,
    refetchOnWindowFocus: false,
  });



  // More robust authentication check
  const isAuthenticated = !isLoading && !!aluno && !error;

  return {
    aluno,
    user: aluno, // Keep for compatibility
    isLoading,
    isAuthenticated,
    error,
  };
}
