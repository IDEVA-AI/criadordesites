import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { data: aluno, isLoading, error } = useQuery({
    queryKey: ["/api/aluno"],
    retry: false,
    staleTime: 0, // Always check fresh
    refetchOnMount: true,
    refetchOnWindowFocus: true,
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
