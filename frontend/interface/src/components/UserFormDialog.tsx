import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';

interface UserFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: {
    id: string;
    username: string;
    email: string;
    isAdmin: boolean;
    active: boolean;
  };
  onSubmit: (data: {
    username: string;
    email: string;
    password?: string;
    isAdmin?: boolean;
    active?: boolean;
  }) => Promise<void>;
  isLoading?: boolean;
}

const UserFormDialog = ({ open, onOpenChange, user, onSubmit, isLoading }: UserFormDialogProps) => {
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [password, setPassword] = useState('');
  const [isAdmin, setIsAdmin] = useState(user?.isAdmin || false);
  const [active, setActive] = useState(user?.active ?? true);

  useEffect(() => {
    setUsername(user?.username || '');
    setEmail(user?.email || '');
    setIsAdmin(user?.isAdmin || false);
    setActive(user?.active ?? true);
    setPassword('');
  }, [user, open]);

  const handleSubmit = async () => {
    await onSubmit({
      username,
      email,
      password: password || undefined, // send password only if filled
      isAdmin,
      active,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{user ? 'Update User' : 'Create User'}</DialogTitle>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <Input
            placeholder="Username"
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
          <Input
            placeholder="Email"
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
          />
          <Input
            placeholder="Password"
            type="password"
            value={password}
            onChange={e => setPassword(e.target.value)}
          />

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Checkbox checked={isAdmin} onCheckedChange={val => setIsAdmin(!!val)} />
              <span>Admin</span>
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox checked={active} onCheckedChange={val => setActive(!!val)} />
              <span>Active</span>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button onClick={handleSubmit} disabled={isLoading}>
            {isLoading ? 'Saving...' : user ? 'Update' : 'Create'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default UserFormDialog;
