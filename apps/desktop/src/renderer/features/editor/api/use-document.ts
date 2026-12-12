import { useQuery } from '@tanstack/react-query'

export const documentKey = (id: string) => ['document', id]

export function useDocument(id: string) {
  return useQuery({ queryKey: documentKey(id), queryFn: () => window.twig.readDocument(id) })
}
