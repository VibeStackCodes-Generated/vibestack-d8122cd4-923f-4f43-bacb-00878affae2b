import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Building2, MoreHorizontal, Trash2, Pencil } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useContacts } from '@/hooks/useCRM';
import ContactDialog from '@/components/ContactDialog';
import { toast } from 'sonner';

export default function Contacts() {
  const { contacts, save, remove } = useContacts();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<any>(undefined);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    if (!search) return contacts;
    const q = search.toLowerCase();
    return contacts.filter(
      c => c.name.toLowerCase().includes(q) || c.company.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
    );
  }, [contacts, search]);

  const handleSave = (data: any) => {
    save(data);
    toast.success(data.id ? 'Contact updated' : 'Contact added');
  };

  const handleDelete = (id: string, name: string) => {
    remove(id);
    toast.success(`${name} deleted`);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Contacts</h1>
          <p className="text-sm text-muted-foreground">{contacts.length} total</p>
        </div>
        <Button size="sm" onClick={() => { setEditing(undefined); setDialogOpen(true); }}>
          <Plus className="mr-1.5 h-4 w-4" /> Add contact
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search contacts..."
          value={search}
          onChange={e => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      <div className="space-y-2">
        {filtered.length === 0 && (
          <Card className="shadow-sm">
            <CardContent className="py-12 text-center">
              <p className="text-sm text-muted-foreground">No contacts found</p>
            </CardContent>
          </Card>
        )}
        {filtered.map(contact => (
          <Card
            key={contact.id}
            className="cursor-pointer shadow-sm transition-shadow hover:shadow-md"
            onClick={() => navigate(`/contacts/${contact.id}`)}
          >
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-medium text-primary">
                  {contact.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{contact.name}</p>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    {contact.company && (
                      <span className="flex items-center gap-1 truncate">
                        <Building2 className="h-3 w-3" />
                        {contact.company}
                      </span>
                    )}
                    {contact.email && <span className="hidden truncate sm:block">{contact.email}</span>}
                  </div>
                </div>
              </div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild onClick={e => e.stopPropagation()}>
                  <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
                    <MoreHorizontal className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem onClick={e => { e.stopPropagation(); setEditing(contact); setDialogOpen(true); }}>
                    <Pencil className="mr-2 h-3.5 w-3.5" /> Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem className="text-destructive" onClick={e => { e.stopPropagation(); handleDelete(contact.id, contact.name); }}>
                    <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </CardContent>
          </Card>
        ))}
      </div>

      <ContactDialog open={dialogOpen} onOpenChange={setDialogOpen} contact={editing} onSave={handleSave} />
    </div>
  );
}
