'use client';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { addDocument, addFolder, deleteDocument,deleteFolder, 
    getDocuments, 
    getFolders, updateDocument, updateFolder 
} from './db';

const docKeys = {
  all: ['docs'] as const,
  lists: () => [...docKeys.all, 'list'] as const,
  list: (folderId: string | null) => [...docKeys.lists(), { folderId }] as const,
  details: () => [...docKeys.all, 'detail'] as const,
  detail: (id: string) => [...docKeys.details(), id] as const,
};

export function useDocuments(folderId: string | null) {
  return useQuery({
    queryKey: docKeys.list(folderId),
    queryFn: () => getDocuments(folderId),
  });
}

export function useAddDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: addDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: docKeys.lists() });
    },
  });
}

export function useUpdateDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateDocument,
    onSuccess: (data) => {
        if (data) {
            queryClient.invalidateQueries({ queryKey: docKeys.list(data.folderId) });
            queryClient.setQueryData(docKeys.detail(data.id), data);
        }
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: docKeys.lists() });
    },
  });
}

// Folder queries and mutations

const folderKeys = {
    all: ['folders'] as const,
    lists: () => [...folderKeys.all, 'list'] as const,
    list: (parentId: string | null) => [...folderKeys.lists(), { parentId }] as const,
};

export function useFolders(parentId: string | null) {
    return useQuery({
        queryKey: folderKeys.list(parentId),
        queryFn: () => getFolders(parentId),
    });
}

export function useAddFolder() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: addFolder,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: folderKeys.lists() });
        },
    });
}

export function useUpdateFolder() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: updateFolder,
        onSuccess: (data) => {
            if (data) {
                queryClient.invalidateQueries({ queryKey: folderKeys.list(data.parentId) });
            }
        },
    });
}

export function useDeleteFolder() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: deleteFolder,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: folderKeys.lists() });
        },
    });
}
