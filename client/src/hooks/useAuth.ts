import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { data: aluno, isLoading, error } = useQuery({
    queryKey: ["/api/aluno"],
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 minutes cache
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
