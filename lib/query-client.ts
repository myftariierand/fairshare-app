import { QueryClient } from '@tanstack/react-query'

// Shared outside React too, so notification actions handled in the background can refresh data
export const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
})
