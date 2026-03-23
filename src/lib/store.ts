import { Contact, Deal, Activity, User } from './types';

const KEYS = {
  contacts: 'relay_contacts',
  deals: 'relay_deals',
  activities: 'relay_activities',
  user: 'relay_user',
};

function get<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function set(key: string, value: any) {
  localStorage.setItem(key, JSON.stringify(value));
}

export function uid(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 9);
}

// Auth
export function getUser(): User | null {
  return get<User | null>(KEYS.user, null);
}

export function login(email: string, _password: string): User {
  const name = email.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const user: User = { email, name };
  set(KEYS.user, user);
  return user;
}

export function signup(email: string, _password: string, name: string): User {
  const user: User = { email, name };
  set(KEYS.user, user);
  return user;
}

export function logout() {
  localStorage.removeItem(KEYS.user);
}

// Contacts
export function getContacts(): Contact[] {
  return get<Contact[]>(KEYS.contacts, []);
}

export function getContact(id: string): Contact | undefined {
  return getContacts().find(c => c.id === id);
}

export function saveContact(contact: Omit<Contact, 'id' | 'createdAt'> & { id?: string }): Contact {
  const contacts = getContacts();
  if (contact.id) {
    const idx = contacts.findIndex(c => c.id === contact.id);
    if (idx >= 0) {
      contacts[idx] = { ...contacts[idx], ...contact } as Contact;
      set(KEYS.contacts, contacts);
      return contacts[idx];
    }
  }
  const newContact: Contact = { ...contact, id: uid(), createdAt: new Date().toISOString() } as Contact;
  contacts.unshift(newContact);
  set(KEYS.contacts, contacts);
  return newContact;
}

export function deleteContact(id: string) {
  set(KEYS.contacts, getContacts().filter(c => c.id !== id));
  set(KEYS.deals, getDeals().filter(d => d.contactId !== id));
  set(KEYS.activities, getActivities().filter(a => a.contactId !== id));
}

// Deals
export function getDeals(): Deal[] {
  return get<Deal[]>(KEYS.deals, []);
}

export function getDeal(id: string): Deal | undefined {
  return getDeals().find(d => d.id === id);
}

export function saveDeal(deal: Omit<Deal, 'id' | 'createdAt'> & { id?: string }): Deal {
  const deals = getDeals();
  if (deal.id) {
    const idx = deals.findIndex(d => d.id === deal.id);
    if (idx >= 0) {
      deals[idx] = { ...deals[idx], ...deal } as Deal;
      set(KEYS.deals, deals);
      return deals[idx];
    }
  }
  const newDeal: Deal = { ...deal, id: uid(), createdAt: new Date().toISOString() } as Deal;
  deals.unshift(newDeal);
  set(KEYS.deals, deals);
  return newDeal;
}

export function updateDealStage(id: string, stage: Deal['stage']) {
  const deals = getDeals();
  const idx = deals.findIndex(d => d.id === id);
  if (idx >= 0) {
    deals[idx].stage = stage;
    set(KEYS.deals, deals);
  }
}

export function deleteDeal(id: string) {
  set(KEYS.deals, getDeals().filter(d => d.id !== id));
}

// Activities
export function getActivities(): Activity[] {
  return get<Activity[]>(KEYS.activities, []);
}

export function getContactActivities(contactId: string): Activity[] {
  return getActivities().filter(a => a.contactId === contactId);
}

export function saveActivity(activity: Omit<Activity, 'id' | 'createdAt'>): Activity {
  const activities = getActivities();
  const newActivity: Activity = { ...activity, id: uid(), createdAt: new Date().toISOString() };
  activities.unshift(newActivity);
  set(KEYS.activities, activities);
  return newActivity;
}

export function deleteActivity(id: string) {
  set(KEYS.activities, getActivities().filter(a => a.id !== id));
}

// Seed data
export function seedIfEmpty() {
  if (getContacts().length > 0) return;

  const contacts: Contact[] = [
    { id: uid(), name: 'Sarah Chen', email: 'sarah@meridiandesign.co', phone: '(415) 555-0142', company: 'Meridian Design Co', notes: 'Met at SF Design Week. Interested in rebrand project.', createdAt: new Date(Date.now() - 86400000 * 12).toISOString() },
    { id: uid(), name: 'Marcus Johnson', email: 'marcus@oaklandbrewing.com', phone: '(510) 555-0198', company: 'Oakland Brewing Co', notes: 'Needs new website and POS integration. Budget ~$15k.', createdAt: new Date(Date.now() - 86400000 * 8).toISOString() },
    { id: uid(), name: 'Elena Rodriguez', email: 'elena@brightpath.io', phone: '(628) 555-0167', company: 'BrightPath Education', notes: 'Looking for LMS platform customization. Q2 timeline.', createdAt: new Date(Date.now() - 86400000 * 5).toISOString() },
    { id: uid(), name: 'David Park', email: 'david@greenleaflandscape.com', phone: '(925) 555-0134', company: 'Greenleaf Landscaping', notes: 'Referral from Marcus. Wants scheduling app for crew.', createdAt: new Date(Date.now() - 86400000 * 3).toISOString() },
    { id: uid(), name: 'Amara Okafor', email: 'amara@nimbuscloud.dev', phone: '(415) 555-0211', company: 'Nimbus Cloud Solutions', notes: 'Enterprise client. Evaluating our API integration services.', createdAt: new Date(Date.now() - 86400000 * 1).toISOString() },
  ];
  localStorage.setItem(KEYS.contacts, JSON.stringify(contacts));

  const deals: Deal[] = [
    { id: uid(), title: 'Meridian Rebrand Package', value: 8500, stage: 'proposal', contactId: contacts[0].id, createdAt: new Date(Date.now() - 86400000 * 10).toISOString() },
    { id: uid(), title: 'Oakland Brewing Website', value: 15000, stage: 'contacted', contactId: contacts[1].id, createdAt: new Date(Date.now() - 86400000 * 6).toISOString() },
    { id: uid(), title: 'BrightPath LMS Setup', value: 22000, stage: 'lead', contactId: contacts[2].id, createdAt: new Date(Date.now() - 86400000 * 4).toISOString() },
    { id: uid(), title: 'Greenleaf Scheduling App', value: 12000, stage: 'lead', contactId: contacts[3].id, createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: uid(), title: 'Nimbus API Integration', value: 35000, stage: 'contacted', contactId: contacts[4].id, createdAt: new Date(Date.now() - 86400000 * 1).toISOString() },
  ];
  localStorage.setItem(KEYS.deals, JSON.stringify(deals));

  const activities: Activity[] = [
    { id: uid(), type: 'email', description: 'Sent initial proposal with mood boards and timeline.', contactId: contacts[0].id, createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: uid(), type: 'call', description: 'Discovery call — discussed requirements and budget range.', contactId: contacts[1].id, createdAt: new Date(Date.now() - 86400000 * 3).toISOString() },
    { id: uid(), type: 'meeting', description: 'On-site visit to review current LMS and pain points.', contactId: contacts[2].id, createdAt: new Date(Date.now() - 86400000 * 1).toISOString() },
    { id: uid(), type: 'call', description: 'Intro call. Marcus connected us. Very interested.', contactId: contacts[3].id, createdAt: new Date(Date.now() - 86400000 * 2).toISOString() },
    { id: uid(), type: 'email', description: 'Sent capabilities deck and case studies.', contactId: contacts[4].id, createdAt: new Date(Date.now() - 86400000 * 0.5).toISOString() },
    { id: uid(), type: 'meeting', description: 'Follow-up meeting to discuss revised scope.', contactId: contacts[0].id, createdAt: new Date(Date.now() - 86400000 * 0.2).toISOString() },
  ];
  localStorage.setItem(KEYS.activities, JSON.stringify(activities));
}
