import { MonacoEditor } from '@/components/Editor';
import { MarkdownPreview } from '@/components/Preview';
import { Button } from '@/components/ui/button';
import { ResizableHandle, ResizablePanel, ResizablePanelGroup } from '@/components/ui/resizable';
import { postSyncMessage, useSyncChannel } from '@/lib/broadcast';
import { getDocument } from '@/lib/db';
import { useDebounce } from '@/lib/hooks';
import { useUpdateDocument } from '@/lib/queries';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createFileRoute } from '@tanstack/react-router';
import { Share2 } from 'lucide-react';
import pako from 'pako';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';

export const Route = createFileRoute('/docs/$id')({
  component: DocRouteWrapper,
});

function DocRouteWrapper() {
  const { id } = Route.useParams();
  return <DocRoute key={id} />;
}

function DocRoute() {
  const { id } = Route.useParams();
  const { data: initialDoc, isLoading } = useQuery({
    queryKey: ['docs', 'detail', id],
    queryFn: () => getDocument(id),
  });
  const [docContent, setDocContent] = useState<string | undefined>(initialDoc?.content);
  const debouncedDoc = useDebounce(docContent, 500);
  const queryClient = useQueryClient();
  const isMounted = useRef(false);

  const mutation = useUpdateDocument();

  useSyncChannel((event) => {
    if (event.data.type === 'document-updated' && event.data.docId === initialDoc?.id) {
        toast('Document updated in another tab.', {
            action: {
                label: 'Reload',
                onClick: () => queryClient.invalidateQueries({ queryKey: ['docs', 'detail', initialDoc.id] }),
            }
        })
    }
  });

  useEffect(() => {
    if (initialDoc) {
      setDocContent(initialDoc.content);
    }
  }, [initialDoc]);

  useEffect(() => {
    if (initialDoc && typeof docContent === 'string' && debouncedDoc !== initialDoc.content) {
      mutation.mutate({ id: initialDoc.id, content: debouncedDoc });
    }
  }, [debouncedDoc, initialDoc, mutation, docContent]);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  const handleShare = () => {
    const compressed = pako.deflate(docContent || '', { to: 'string' });
    const encoded = btoa(compressed);
    const url = `${window.location.origin}/?data=${encodeURIComponent(encoded)}`;
    navigator.clipboard.writeText(url);
    toast('Share link copied to clipboard!');
  };

  if (isLoading) {
    return <div>Loading document...</div>;
  }

  if (!initialDoc) {
    return <div>Document not found</div>;
  }

  return (
    <div className='h-full flex flex-col'>
        <div className="p-2 border-b flex items-center justify-between">
            <h2 className="font-semibold">{initialDoc.name}</h2>
            <Button onClick={handleShare} size="sm" variant="outline">
                <Share2 className="h-4 w-4 mr-2" /> Share
            </Button>
        </div>
        <ResizablePanelGroup direction="horizontal" className="max-w-full h-full">
        <ResizablePanel defaultSize={50}>
            <MonacoEditor value={docContent} onChange={(v) => setDocContent(v || '')} />
        </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel defaultSize={50}>
        <MarkdownPreview content={debouncedDoc} />
      </ResizablePanel>
    </ResizablePanelGroup>
    </div>
  );
}