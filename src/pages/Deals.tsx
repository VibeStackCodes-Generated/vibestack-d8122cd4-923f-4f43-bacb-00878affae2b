import { useState, useMemo } from 'react';
import { Plus, MoreHorizontal, Trash2, Pencil, GripVertical } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useDeals } from '@/hooks/useCRM';
import { DEAL_STAGES, DealStage, Deal } from '@/lib/types';
import * as store from '@/lib/store';
import DealDialog from '@/components/DealDialog';
import { toast } from 'sonner';

function DealCard({ deal, onEdit, onDelete, onStageChange }: {
  deal: Deal;
  onEdit: () => void;
  onDelete: () => void;
  onStageChange: (stage: DealStage) => void;
}) {
  const contact = store.getContact(deal.contactId);

  return (
    <Card className="shadow-sm transition-shadow hover:shadow-md">
      <CardContent className="p-3">
        <div className="flex items-start justify-between">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{deal.title}</p>
            {contact && <p className="truncate text-xs text-muted-foreground">{contact.name}</p>}
            <p className="mt-1 text-sm font-semibold text-primary">${deal.value.toLocaleString()}</p>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 shrink-0">
                <MoreHorizontal className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Pencil className="mr-2 h-3.5 w-3.5" /> Edit
              </DropdownMenuItem>
              {DEAL_STAGES.filter(s => s.key !== deal.stage).map(s => (
                <DropdownMenuItem key={s.key} onClick={() => onStageChange(s.key)}>
                  Move to {s.label}
                </DropdownMenuItem>
              ))}
              <DropdownMenuItem className="text-destructive" onClick={onDelete}>
                <Trash2 className="mr-2 h-3.5 w-3.5" /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Deals() {
  const { deals, save, updateStage, remove } = useDeals();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Deal | undefined>(undefined);
  const [defaultStage, setDefaultStage] = useState<DealStage>('lead');

  const columns = useMemo(() => {
    return DEAL_STAGES.map(stage => ({
      ...stage,
      deals: deals.filter(d => d.stage === stage.key),
      total: deals.filter(d => d.stage === stage.key).reduce((s, d) => s + d.value, 0),
    }));
  }, [deals]);

  const handleSave = (data: any) => {
    save(data);
    toast.success(data.id ? 'Deal updated' : 'Deal created');
  };

  const handleDelete = (id: string) => {
    remove(id);
    toast.success('Deal deleted');
  };

  const handleDragStart = (e: React.DragEvent, dealId: string) => {
    e.dataTransfer.setData('dealId', dealId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDrop = (e: React.DragEvent, stage: DealStage) => {
    e.preventDefault();
    const dealId = e.dataTransfer.getData('dealId');
    if (dealId) {
      updateStage(dealId, stage);
      toast.success('Deal moved');
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Deals</h1>
          <p className="text-sm text-muted-foreground">{deals.length} total &middot; ${deals.reduce((s, d) => s + d.value, 0).toLocaleString()} pipeline</p>
        </div>
        <Button size="sm" onClick={() => { setEditing(undefined); setDefaultStage('lead'); setDialogOpen(true); }}>
          <Plus className="mr-1.5 h-4 w-4" /> Add deal
        </Button>
      </div>

      {/* Kanban board */}
      <div className="flex gap-3 overflow-x-auto pb-4">
        {columns.map(col => (
          <div
            key={col.key}
            className="flex w-64 shrink-0 flex-col rounded-lg bg-muted/50 sm:w-56 lg:flex-1"
            onDrop={e => handleDrop(e, col.key)}
            onDragOver={handleDragOver}
          >
            <div className="flex items-center justify-between px-3 py-2.5">
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className={`text-xs ${col.color}`}>
                  {col.label}
                </Badge>
                <span className="text-xs text-muted-foreground">{col.deals.length}</span>
              </div>
              <span className="text-xs font-medium text-muted-foreground">${(col.total / 1000).toFixed(0)}k</span>
            </div>
            <div className="flex flex-1 flex-col gap-2 px-2 pb-2">
              {col.deals.map(deal => (
                <div
                  key={deal.id}
                  draggable
                  onDragStart={e => handleDragStart(e, deal.id)}
                  className="cursor-grab active:cursor-grabbing"
                >
                  <DealCard
                    deal={deal}
                    onEdit={() => { setEditing(deal); setDialogOpen(true); }}
                    onDelete={() => handleDelete(deal.id)}
                    onStageChange={stage => { updateStage(deal.id, stage); toast.success('Deal moved'); }}
                  />
                </div>
              ))}
              <button
                onClick={() => { setEditing(undefined); setDefaultStage(col.key); setDialogOpen(true); }}
                className="flex items-center justify-center gap-1 rounded-lg border border-dashed border-border/60 py-2 text-xs text-muted-foreground transition-colors hover:border-border hover:bg-white"
              >
                <Plus className="h-3 w-3" /> Add
              </button>
            </div>
          </div>
        ))}
      </div>

      <DealDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        deal={editing}
        defaultStage={defaultStage}
        onSave={handleSave}
      />
    </div>
  );
}
