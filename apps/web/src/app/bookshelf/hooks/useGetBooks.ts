import { authFetcher } from "@/lib/fetcher";
import { Book } from "@/types/book";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/components/providers/AuthProvider";

export function useGetBooks({ enabled = true }: { enabled?: boolean } = {}) {
  const { user, isLoading } = useAuth();
  return useQuery({
    queryKey: ["books", user?.userId],
    queryFn: () => authFetcher<Book[]>("/books"),
    enabled: enabled && !isLoading && !!user,
  });
}
