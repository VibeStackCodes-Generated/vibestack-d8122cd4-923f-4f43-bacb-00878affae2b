import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Deal, DealStage, DEAL_STAGES, Contact } from '@/lib/types';
import * as store from '@/lib/store';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  deal?: Deal;
  defaultStage?: DealStage;
  onSave: (data: { title: string; value: number; stage: DealStage; contactId: string; id?: string }) => void;
}

export default function DealDialog({ open, onOpenChange, deal, defaultStage, onSave }: Props) {
  const [title, setTitle] = useState('');
  const [value, setValue] = useState('');
  const [stage, setStage] = useState<DealStage>('lead');
  const [contactId, setContactId] = useState('');
  const [contacts, setContacts] = useState<Contact[]>([]);

  useEffect(() => {
    setContacts(store.getContacts());
    if (deal) {
      setTitle(deal.title);
      setValue(deal.value.toString());
      setStage(deal.stage);
      setContactId(deal.contactId);
    } else {
      setTitle('');
      setValue('');
      setStage(defaultStage || 'lead');
      setContactId('');
    }
  }, [deal, defaultStage, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ title, value: parseFloat(value) || 0, stage, contactId, id: deal?.id });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base">{deal ? 'Edit deal' : 'New deal'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label className="text-xs">Deal title</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} placeholder="Website redesign" required />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Value ($)</Label>
              <Input type="number" value={value} onChange={e => setValue(e.target.value)} placeholder="10000" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Stage</Label>
              <Select value={stage} onValueChange={v => setStage(v as DealStage)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {DEAL_STAGES.map(s => (
                    <SelectItem key={s.key} value={s.key}>{s.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-1.5">
            <Label className="text-xs">Contact</Label>
            <Select value={contactId} onValueChange={setContactId}>
              <SelectTrigger><SelectValue placeholder="Select a contact" /></SelectTrigger>
              <SelectContent>
                {contacts.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit">{deal ? 'Save changes' : 'Create deal'}</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
