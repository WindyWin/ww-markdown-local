import { createIDBPersister } from '@/lib/idb-persister'
import { QueryClient } from '@tanstack/react-query'
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client'

export function getContext() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: {
        gcTime: 1000 * 60 * 60 * 24, // 24 hours
      },
    },
  })

  const persister = createIDBPersister()

  return {
    queryClient,
    persister,
  }
}

export function Provider({
  children,
  queryClient,
  persister,
}: {
  children: React.ReactNode
  queryClient: QueryClient
  persister: ReturnType<typeof createIDBPersister>
}) {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister }}
    >
      {children}
    </PersistQueryClientProvider>
  )
}
