import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, Calendar, Building2, Plus, Trash2, Pencil, DollarSign } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import * as store from '@/lib/store';
import { useContacts, useActivities, useDeals } from '@/hooks/useCRM';
import { DEAL_STAGES } from '@/lib/types';
import ContactDialog from '@/components/ContactDialog';
import ActivityDialog from '@/components/ActivityDialog';
import { toast } from 'sonner';

const activityIcons: Record<string, typeof Phone> = { call: Phone, email: Mail, meeting: Calendar };

export default function ContactDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { save: saveContact, remove: removeContact } = useContacts();
  const { activities, save: saveActivity, remove: removeActivity } = useActivities(id);
  const { deals } = useDeals();
  const [editOpen, setEditOpen] = useState(false);
  const [activityOpen, setActivityOpen] = useState(false);

  const contact = store.getContact(id!);
  if (!contact) {
    return (
      <div className="py-20 text-center">
        <p className="text-sm text-muted-foreground">Contact not found</p>
        <Button variant="ghost" className="mt-4" onClick={() => navigate('/contacts')}>
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to contacts
        </Button>
      </div>
    );
  }

  const contactDeals = deals.filter(d => d.contactId === id);

  const handleDelete = () => {
    removeContact(contact.id);
    toast.success(`${contact.name} deleted`);
    navigate('/contacts');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => navigate('/contacts')}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <h1 className="text-xl font-semibold tracking-tight">Contact</h1>
      </div>

      {/* Contact info */}
      <Card className="shadow-sm">
        <CardContent className="p-5">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary/10 text-base font-semibold text-primary">
                {contact.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
              </div>
              <div>
                <h2 className="text-lg font-semibold">{contact.name}</h2>
                {contact.company && (
                  <p className="flex items-center gap-1 text-sm text-muted-foreground">
                    <Building2 className="h-3.5 w-3.5" /> {contact.company}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted-foreground">
                  {contact.email && (
                    <a href={`mailto:${contact.email}`} className="flex items-center gap-1 hover:text-foreground">
                      <Mail className="h-3.5 w-3.5" /> {contact.email}
                    </a>
                  )}
                  {contact.phone && (
                    <a href={`tel:${contact.phone}`} className="flex items-center gap-1 hover:text-foreground">
                      <Phone className="h-3.5 w-3.5" /> {contact.phone}
                    </a>
                  )}
                </div>
                {contact.notes && (
                  <p className="mt-3 text-sm text-muted-foreground">{contact.notes}</p>
                )}
              </div>
            </div>
            <div className="flex gap-1">
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setEditOpen(true)}>
                <Pencil className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" onClick={handleDelete}>
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Deals */}
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Deals</CardTitle>
              <Link to="/deals">
                <Button variant="ghost" size="sm" className="h-7 text-xs">View pipeline</Button>
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            {contactDeals.length === 0 ? (
              <p className="text-sm text-muted-foreground">No deals yet</p>
            ) : (
              <div className="space-y-2">
                {contactDeals.map(deal => {
                  const stage = DEAL_STAGES.find(s => s.key === deal.stage);
                  return (
                    <div key={deal.id} className="flex items-center justify-between rounded-lg border p-3">
                      <div className="flex items-center gap-2">
                        <DollarSign className="h-4 w-4 text-muted-foreground" />
                        <div>
                          <p className="text-sm font-medium">{deal.title}</p>
                          <p className="text-xs text-muted-foreground">${deal.value.toLocaleString()}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className={`text-xs ${stage?.color}`}>
                        {stage?.label}
                      </Badge>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Activity log */}
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Activity</CardTitle>
              <Button variant="ghost" size="sm" className="h-7 text-xs" onClick={() => setActivityOpen(true)}>
                <Plus className="mr-1 h-3 w-3" /> Log
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {activities.length === 0 ? (
              <p className="text-sm text-muted-foreground">No activity logged</p>
            ) : (
              <div className="space-y-3">
                {activities.map(activity => {
                  const Icon = activityIcons[activity.type] || Mail;
                  return (
                    <div key={activity.id} className="group flex gap-3">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted">
                        <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm">{activity.description}</p>
                        <p className="text-xs text-muted-foreground">
                          {activity.type.charAt(0).toUpperCase() + activity.type.slice(1)} &middot;{' '}
                          {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                        </p>
                      </div>
                      <button
                        onClick={() => { removeActivity(activity.id); toast.success('Activity removed'); }}
                        className="hidden shrink-0 text-muted-foreground hover:text-destructive group-hover:block"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <ContactDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        contact={contact}
        onSave={data => { saveContact(data); toast.success('Contact updated'); }}
      />
      <ActivityDialog
        open={activityOpen}
        onOpenChange={setActivityOpen}
        contactId={contact.id}
        onSave={(type, desc, cId) => { saveActivity(type, desc, cId); toast.success('Activity logged'); }}
      />
    </div>
  );
}
