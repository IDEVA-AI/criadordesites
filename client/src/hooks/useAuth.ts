import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { data: aluno, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
  });

  return {
    aluno,
    user: aluno, // Keep for compatibility
    isLoading,
    isAuthenticated: !!aluno && !error,
  };
}
