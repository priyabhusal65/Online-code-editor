import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Save } from 'lucide-react';

interface CodePanelProps {
  language: 'html' | 'css' | 'js';
  initialContent: string;
  onSave: (content: string) => Promise<void>;
  disabled?: boolean;
}

const CodePanel = ({
  language,
  initialContent,
  onSave,
  disabled = false,
}: CodePanelProps) => {
  const [content, setContent] = useState(initialContent);
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);

  useEffect(() => {
    setContent(initialContent);
  }, []); // run only once on mount

  useEffect(() => {
    if (!disabled && content !== initialContent) {
      const timer = setTimeout(() => handleSave(), 2000);
      return () => clearTimeout(timer);
    }
  }, [content]);

  const handleSave = async () => {
    if (isSaving || disabled) return;
    setIsSaving(true);
    try {
      await onSave(content);
      setLastSaved(new Date());
    } finally {
      setIsSaving(false);
    }
  };

  const label =
    language === 'html' ? 'HTML' : language === 'css' ? 'CSS' : 'JavaScript';

  return (
    <div className="flex flex-col h-full bg-editor-panel border border-border rounded-lg overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2 bg-card border-b border-border">
        <span className="text-sm font-semibold text-foreground">{label}</span>
        <div className="flex items-center gap-2">
          {lastSaved && (
            <span className="text-xs text-muted-foreground">
              Saved {lastSaved.toLocaleTimeString()}
            </span>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSave}
            disabled={isSaving || disabled}
            className="h-7 px-2"
          >
            <Save className="h-3 w-3 mr-1" />
            {isSaving ? 'Saving...' : 'Save'}
          </Button>
        </div>
      </div>

      {/* ✅ FIXED TEXTAREA */}
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)} // remove the disabled check here
        className={`flex-1 w-full p-4 font-mono text-sm resize-none focus:outline-none ${
          disabled
            ? 'bg-gray-800 cursor-not-allowed text-gray-400'
            : 'bg-gray-900 text-white'
        }`}
        spellCheck={false}
        placeholder={`Write your ${label} code here...`}
        readOnly={disabled} // keep only if you truly want read-only mode
      />
    </div>
  );
};

export default CodePanel;
