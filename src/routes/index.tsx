import { useAddDocument } from '@/lib/queries';
import { createFileRoute, useNavigate } from '@tanstack/react-router';
import pako from 'pako';
import { useEffect } from 'react';
import { z } from 'zod';

const homeSearchSchema = z.object({
  data: z.string().optional(),
});

export const Route = createFileRoute('/')({
  validateSearch: homeSearchSchema,
  component: HomeComponent,
});

function HomeComponent() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const addDocument = useAddDocument();

  useEffect(() => {
    const processData = async () => {
      if (search.data) {
        try {
          const decoded = atob(search.data);
          const decompressed = pako.inflate(decoded, { to: 'string' });

          const newDoc = await addDocument.mutateAsync({
            name: 'Shared Document',
            content: decompressed,
            folderId: '',
          });

          // Navigate to the new document, replacing the history
          navigate({
            to: '/docs/$id',
            params: { id: newDoc.id },
            replace: true,
          });
        } catch (error) {
          console.error('Failed to process shared data:', error);
          // Silently redirect to home on error
          navigate({ to: '/', replace: true });
        }
      }
    };

    processData();
  }, [search.data, addDocument, navigate]);

  if (search.data) {
    return <div>Processing shared document...</div>;
  }

  return (
    <div className="p-2">
      <h3>Welcome to the TanStack Starter!</h3>
      <p>
        This is a simple starter project for TanStack Router, React Query, and
        Vite.
      </p>
    </div>
  );
}
