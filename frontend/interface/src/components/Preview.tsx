import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { RefreshCw } from 'lucide-react';

interface PreviewProps { html: string; css: string; js: string; }

const Preview = ({ html, css, js }: PreviewProps) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useEffect(() => { updatePreview(); }, [html, css, js]);

  const updatePreview = () => {
    const iframe = iframeRef.current;
    if (!iframe || !iframe.contentDocument) return;

    iframe.contentDocument.open();
    iframe.contentDocument.write(`
      <!DOCTYPE html>
      <html>
        <head><style>${css}</style></head>
        <body>${html}<script>${js}</script></body>
      </html>
    `);
    iframe.contentDocument.close();
  };

  return (
    <div className="flex flex-col h-full bg-editor-panel border border-border rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border">
        <span className="text-sm font-semibold text-foreground">Preview</span>
        <Button variant="ghost" size="sm" onClick={updatePreview} className="h-7 px-2">
          <RefreshCw className="h-3 w-3 mr-1" /> Refresh
        </Button>
      </div>
      <iframe
        ref={iframeRef}
        className="flex-1 w-full bg-white"
        title="Preview"
        sandbox="allow-scripts allow-same-origin"
      />
    </div>
  );
};

export default Preview;
