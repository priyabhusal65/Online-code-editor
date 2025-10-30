import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { RotateCcw } from 'lucide-react';
import Navbar from '@/components/Navbar';
import CodePanel from '@/components/CodePanel';
import Preview from '@/components/Preview';
import { filesAPI, collaborationsAPI } from '@/utils/api';
import { isAuthenticated, getCurrentUser } from '@/utils/auth';
import { useToast } from '@/hooks/use-toast';

interface FileData {
  id: string;
  type: 'html' | 'css' | 'js';
  code: string;
}

const Editor = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const [files, setFiles] = useState<FileData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [role, setRole] = useState<'editor' | 'viewer'>('editor');
  const navigate = useNavigate();
  const { toast } = useToast();

  // Load files
  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }
    if (projectId) loadFiles();
  }, [projectId, navigate]);

  // Load collaborator role
useEffect(() => {
  if (!projectId) return;
  const currentUser = getCurrentUser();
  collaborationsAPI.getCollaborators(projectId)
    .then(collabs => {
      const me = collabs.find(c => c.id === currentUser.id);
      if (me) setRole(me.role as 'editor' | 'viewer');
    })
    .catch(err => console.error('Failed to fetch collaborator role:', err));
}, [projectId]);


  const loadFiles = async () => {
    try {
      const data = await filesAPI.getByProject(projectId!);
      setFiles(data.files || []);
    } catch (error: any) {
      toast({
        title: 'Failed to load files',
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveFile = async (fileId: string, code: string) => {
    if (role === 'viewer') return; // viewers cannot save
    if (!fileId) {
      toast({
        title: 'Cannot save file',
        description: 'File ID missing',
        variant: 'destructive',
      });
      return;
    }

    try {
      const updatedFile = await filesAPI.update(fileId, code);
      setFiles(files.map(f => f.id === fileId ? updatedFile.file : f));
      toast({ title: 'Saved', description: 'File saved successfully' });
    } catch (error: any) {
      toast({
        title: 'Save failed',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleResetFiles = async () => {
    if (role === 'viewer') return; // viewers cannot reset
    if (!confirm('Reset all files to default?')) return;
    try {
      const data = await filesAPI.resetToDefault(projectId!);
      setFiles(data.files || []);
      toast({
        title: 'Files reset',
        description: 'All files have been reset to default',
      });
    } catch (error: any) {
      toast({
        title: 'Failed to reset files',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const getFileCode = (type: 'html' | 'css' | 'js') =>
    files.find(f => f.type === type)?.code || '';

  const getFileId = (type: 'html' | 'css' | 'js') =>
    files.find(f => f.type === type)?.id || '';

  if (isLoading) return <div className="min-h-screen"><Navbar /><p>Loading editor...</p></div>;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      <div className="flex-1 container mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold">Code Editor</h1>
          <Button variant="outline" onClick={handleResetFiles} disabled={role === 'viewer'}>
            <RotateCcw className="h-4 w-4 mr-2" />
            Reset to Default
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[calc(100vh-12rem)]">
          <div className="flex flex-col gap-4">
            <CodePanel
              language="html"
              initialContent={getFileCode('html')}
              onSave={code => handleSaveFile(getFileId('html'), code)}
              disabled={role === 'viewer'}
            />
            <CodePanel
              language="css"
              initialContent={getFileCode('css')}
              onSave={code => handleSaveFile(getFileId('css'), code)}
              disabled={role === 'viewer'}
            />
            <CodePanel
              language="js"
              initialContent={getFileCode('js')}
              onSave={code => handleSaveFile(getFileId('js'), code)}
              disabled={role === 'viewer'}
            />
          </div>

          <Preview
            html={getFileCode('html')}
            css={getFileCode('css')}
            js={getFileCode('js')}
          />
        </div>
      </div>
    </div>
  );
};

export default Editor;
