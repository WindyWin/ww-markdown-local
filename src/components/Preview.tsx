import MDEditor from '@uiw/react-md-editor';

export function MarkdownPreview({ content }: { content: string }) {
  return (
    <div className='h-full' data-color-mode="dark">
      <MDEditor.Markdown source={content} className='p-4' style={{ height: '100%' }} />
    </div>
  );
}
