import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Users, Kanban, DollarSign, Phone, Mail, Calendar, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { formatDistanceToNow } from 'date-fns';
import * as store from '@/lib/store';
import { DEAL_STAGES, Activity } from '@/lib/types';

const activityIcons: Record<string, typeof Phone> = {
  call: Phone,
  email: Mail,
  meeting: Calendar,
};

export default function Dashboard() {
  const contacts = store.getContacts();
  const deals = store.getDeals();
  const activities = store.getActivities();

  const openDeals = useMemo(() => deals.filter(d => !['won', 'lost'].includes(d.stage)), [deals]);
  const totalPipeline = useMemo(() => openDeals.reduce((sum, d) => sum + d.value, 0), [openDeals]);
  const wonDeals = useMemo(() => deals.filter(d => d.stage === 'won'), [deals]);
  const wonValue = useMemo(() => wonDeals.reduce((sum, d) => sum + d.value, 0), [wonDeals]);

  const recentActivities = activities.slice(0, 6);

  const stageBreakdown = useMemo(() => {
    return DEAL_STAGES.filter(s => s.key !== 'won' && s.key !== 'lost').map(stage => ({
      ...stage,
      count: deals.filter(d => d.stage === stage.key).length,
      value: deals.filter(d => d.stage === stage.key).reduce((s, d) => s + d.value, 0),
    }));
  }, [deals]);

  const contactName = (contactId: string) => {
    const c = contacts.find(c => c.id === contactId);
    return c?.name || 'Unknown';
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">Overview of your pipeline and activity</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10">
                <Users className="h-4 w-4 text-primary" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{contacts.length}</p>
                <p className="text-xs text-muted-foreground">Contacts</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-50">
                <Kanban className="h-4 w-4 text-amber-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold">{openDeals.length}</p>
                <p className="text-xs text-muted-foreground">Open deals</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50">
                <DollarSign className="h-4 w-4 text-blue-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold">${(totalPipeline / 1000).toFixed(0)}k</p>
                <p className="text-xs text-muted-foreground">Pipeline</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-50">
                <DollarSign className="h-4 w-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-2xl font-semibold">${(wonValue / 1000).toFixed(0)}k</p>
                <p className="text-xs text-muted-foreground">Won</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Pipeline breakdown */}
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Pipeline stages</CardTitle>
              <Link to="/deals" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {stageBreakdown.map(stage => (
              <div key={stage.key} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className={`text-xs ${stage.color}`}>
                    {stage.label}
                  </Badge>
                  <span className="text-sm text-muted-foreground">{stage.count} deal{stage.count !== 1 ? 's' : ''}</span>
                </div>
                <span className="text-sm font-medium">${stage.value.toLocaleString()}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card className="shadow-sm">
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium">Recent activity</CardTitle>
              <Link to="/contacts" className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.length === 0 && (
                <p className="text-sm text-muted-foreground">No activity yet</p>
              )}
              {recentActivities.map(activity => {
                const Icon = activityIcons[activity.type] || Mail;
                return (
                  <div key={activity.id} className="flex gap-3">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-muted">
                      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{activity.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {contactName(activity.contactId)} &middot;{' '}
                        {formatDistanceToNow(new Date(activity.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
