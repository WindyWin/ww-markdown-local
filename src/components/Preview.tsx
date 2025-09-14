import BaseMarkdownPreview from '@uiw/react-markdown-preview';
import { Maximize, Plus } from 'lucide-react';
import mermaid from "mermaid";
import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { getCodeString } from 'rehype-rewrite';
import { Dialog, DialogContent, DialogTrigger } from './ui/dialog';

const randomid = () => Number.parseInt(String(Math.random() * 1e15), 10).toString(36);

const Code = (props: any) => {
  const demoid = useRef(`dome${randomid()}`);
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [zoom, setZoom] = useState(1);
  const isMermaid = props.className && /^language-mermaid/.test(props.className.toLowerCase());
  const code = props.node?.children ? getCodeString(props.node.children) : props.children[0] || '';
  const [isFullScreen, setIsFullScreen] = useState(false);

  const reRender = useCallback(async () => {
    if (container && isMermaid && code) {
      try {
        const { svg } = await mermaid.render(demoid.current, code as string);
        container.innerHTML = svg;
      } catch (error) {
        container.innerHTML = String(error);
      }
    }
  }, [container, isMermaid, code]);

  useEffect(() => {
    reRender();
  }, [reRender]);

  const refElement = useCallback((node: HTMLDivElement) => {
    if (node !== null) {
      setContainer(node);
    }
  }, []);

  if (isMermaid) {
    return (
      <div className="relative">
        <Dialog>
          <DialogTrigger asChild>
            <button type="button" className="absolute top-2 right-2 p-1 rounded hover:bg-gray-700">
              <Maximize className="h-4 w-4" />
            </button>
          </DialogTrigger>
          <DialogContent className="w-full h-full max-w-none max-h-none">
            <div className="absolute top-2 right-2 flex gap-2">
              <button
                type="button"
                className="p-1 rounded hover:bg-gray-700"
                onClick={() => setZoom((z) => z + 0.1)}
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                className="p-1 rounded hover:bg-gray-700"
                onClick={() => setZoom((z) => Math.max(0.1, z - 0.1))}
              >
                <Minus className="h-4 w-4" />
              </button>
            </div>
            <div
              className="w-full h-full overflow-auto"
              style={{ transform: `scale(${zoom})` }}
              ref={(el) => {
                if (el && container) {
                  el.innerHTML = "";
                  el.append(container.cloneNode(true));
                }
              }}
            />
          </DialogContent>
        </Dialog>
        <Fragment>
          <code id={demoid.current} style={{ display: "none" }} />
          <div ref={refElement} data-name="mermaid" />
        </Fragment>
      </div>
    );
  }
  return <code {...props} />;
};

export function MarkdownPreview({ content }: { content: string }) {
  return (
    <div className='h-full' data-color-mode="dark">
        <BaseMarkdownPreview
         source={content}
         className='p-4 h-full overflow-y-auto'
         components={
          {
            code: Code
          }
         }
       />
    </div>
  );
}
