import Editor from '@monaco-editor/react';

export function MonacoEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string | undefined) => void;
}) {
  return (
    <Editor
      height="100vh"
      defaultLanguage="markdown"
      value={value}
      onChange={onChange}
      theme="vs-dark"
    />
  );
}
