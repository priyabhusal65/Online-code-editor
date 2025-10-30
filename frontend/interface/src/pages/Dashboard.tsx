// src/pages/Dashboard.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Plus, Trash2, FolderOpen, Code2, Users } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { projectsAPI, collaborationsAPI } from '@/utils/api';
import { isAuthenticated } from '@/utils/auth';
import { useToast } from '@/hooks/use-toast';

interface Project {
  id: string;
  title: string;
  createdAt: string;
}

const Dashboard = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [newProjectTitle, setNewProjectTitle] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [collabDialog, setCollabDialog] = useState<{ open: boolean; projectId: string | null }>({
    open: false,
    projectId: null,
  });
  const [collabUser, setCollabUser] = useState('');
  const [collabRole, setCollabRole] = useState('editor');
  const [isLoading, setIsLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (!isAuthenticated()) {
      navigate('/login');
      return;
    }
    loadProjects();
  }, [navigate]);

 const loadProjects = async () => {
  try {
    const data = await projectsAPI.getAll(); // returns array of projects
    setProjects(data);
  } catch (error: any) {
    toast({
      title: 'Failed to load projects',
      description: error.message,
      variant: 'destructive',
    });
  } finally {
    setIsLoading(false);
  }
};


  const handleCreateProject = async () => {
    if (!newProjectTitle.trim()) return;
    try {
      const data = await projectsAPI.create(newProjectTitle);
      setProjects([...projects, data.project]);
      setNewProjectTitle('');
      setIsDialogOpen(false);
      toast({
        title: 'Project created',
        description: `"${data.project.title}" created successfully`,
      });
      navigate(`/editor/${data.project.id}`);
    } catch (error: any) {
      toast({
        title: 'Failed to create project',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleDeleteProject = async (id: string, title: string) => {
    if (!confirm(`Are you sure you want to delete "${title}"?`)) return;
    try {
      await projectsAPI.delete(id);
      setProjects(projects.filter((p) => p.id !== id));
      toast({
        title: 'Deleted',
        description: `"${title}" has been deleted.`,
      });
    } catch (error: any) {
      toast({
        title: 'Failed to delete project',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  const handleOpenProject = (id: string) => {
    navigate(`/editor/${id}`);
  };

  const handleAddCollaborator = async () => {
    if (!collabUser.trim() || !collabDialog.projectId) return;
    try {
      await collaborationsAPI.addCollaborator(collabDialog.projectId, collabUser, collabRole);
      toast({
        title: 'Collaborator added',
        description: `${collabUser} added as ${collabRole}`,
      });
      setCollabDialog({ open: false, projectId: null });
      setCollabUser('');
    } catch (error: any) {
      toast({
        title: 'Failed to add collaborator',
        description: error.message,
        variant: 'destructive',
      });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold mb-2">My Projects</h1>
            <p className="text-muted-foreground">Create, share, and manage your projects</p>
          </div>

          {/* New Project Dialog */}
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button><Plus className="mr-2 h-4 w-4" /> New Project</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Project</DialogTitle>
              </DialogHeader>
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                value={newProjectTitle}
                onChange={(e) => setNewProjectTitle(e.target.value)}
                placeholder="My Awesome Project"
              />
              <Button className="w-full mt-4" onClick={handleCreateProject}>Create</Button>
            </DialogContent>
          </Dialog>
        </div>

        {isLoading ? (
          <p className="text-center text-muted-foreground">Loading...</p>
        ) : projects.length === 0 ? (
          <div className="text-center py-12">
            <Code2 className="mx-auto mb-4 h-12 w-12 text-muted-foreground" />
            <p>No projects yet</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {projects.map((project) => (
              <Card key={project.id}>
                <CardHeader>
                  <CardTitle>{project.title}</CardTitle>
                  <CardDescription>
                    Created {new Date(project.createdAt).toLocaleDateString()}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex gap-2">
                  <Button onClick={() => handleOpenProject(project.id)} className="flex-1">
                    <FolderOpen className="h-4 w-4 mr-2" /> Open
                  </Button>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setCollabDialog({ open: true, projectId: project.id })}
                  >
                    <Users className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="destructive"
                    size="icon"
                    onClick={() => handleDeleteProject(project.id, project.title)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Collaborate Dialog */}
      <Dialog open={collabDialog.open} onOpenChange={(open) => setCollabDialog({ open, projectId: collabDialog.projectId })}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Collaborator</DialogTitle>
          </DialogHeader>
          <Label htmlFor="user">Collaborator (username or email)</Label>
          <Input
            id="user"
            value={collabUser}
            onChange={(e) => setCollabUser(e.target.value)}
            placeholder="Enter collaborator username or email"
          />
          <Label htmlFor="role">Role</Label>
          <select
            id="role"
            className="w-full border rounded-md p-2"
            value={collabRole}
            onChange={(e) => setCollabRole(e.target.value)}
          >
            <option value="editor">Editor</option>
            <option value="viewer">Viewer</option>
          </select>
          <Button className="w-full mt-4" onClick={handleAddCollaborator}>
            Add Collaborator
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Dashboard;
