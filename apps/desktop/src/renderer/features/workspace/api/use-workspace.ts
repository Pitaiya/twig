import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

import type { Snapshot } from '../../../../shared/api'

const key = ['workspace']

/** The opened repositories and their graph, as the main process reads them. */
export function useWorkspace() {
  return useQuery({ queryKey: key, queryFn: () => window.twig.getWorkspace() })
}

function useChange<T>(change: (input: T) => Promise<Snapshot>) {
  const client = useQueryClient()
  return useMutation({
    mutationFn: change,
    onSuccess: (snapshot) => client.setQueryData(key, snapshot)
  })
}

export function useAddRepository() {
  return useChange<void>(() => window.twig.addRepository())
}

export function useRemoveRepository() {
  return useChange((repository: string) => window.twig.removeRepository(repository))
}
