import { useState, useCallback } from 'react';
import * as store from '@/lib/store';
import { Contact, Deal, Activity, User, DealStage, ActivityType } from '@/lib/types';

export function useAuth() {
  const [user, setUser] = useState<User | null>(store.getUser);

  const login = useCallback((email: string, password: string) => {
    const u = store.login(email, password);
    setUser(u);
    return u;
  }, []);

  const signup = useCallback((email: string, password: string, name: string) => {
    const u = store.signup(email, password, name);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => {
    store.logout();
    setUser(null);
  }, []);

  return { user, login, signup, logout };
}

export function useContacts() {
  const [contacts, setContacts] = useState<Contact[]>(store.getContacts);

  const refresh = useCallback(() => setContacts(store.getContacts()), []);

  const save = useCallback((data: Omit<Contact, 'id' | 'createdAt'> & { id?: string }) => {
    const c = store.saveContact(data);
    refresh();
    return c;
  }, [refresh]);

  const remove = useCallback((id: string) => {
    store.deleteContact(id);
    refresh();
  }, [refresh]);

  return { contacts, save, remove, refresh };
}

export function useDeals() {
  const [deals, setDeals] = useState<Deal[]>(store.getDeals);

  const refresh = useCallback(() => setDeals(store.getDeals()), []);

  const save = useCallback((data: Omit<Deal, 'id' | 'createdAt'> & { id?: string }) => {
    const d = store.saveDeal(data);
    refresh();
    return d;
  }, [refresh]);

  const updateStage = useCallback((id: string, stage: DealStage) => {
    store.updateDealStage(id, stage);
    refresh();
  }, [refresh]);

  const remove = useCallback((id: string) => {
    store.deleteDeal(id);
    refresh();
  }, [refresh]);

  return { deals, save, updateStage, remove, refresh };
}

export function useActivities(contactId?: string) {
  const [activities, setActivities] = useState<Activity[]>(() =>
    contactId ? store.getContactActivities(contactId) : store.getActivities()
  );

  const refresh = useCallback(() => {
    setActivities(contactId ? store.getContactActivities(contactId) : store.getActivities());
  }, [contactId]);

  const save = useCallback((type: ActivityType, description: string, cId: string) => {
    const a = store.saveActivity({ type, description, contactId: cId });
    refresh();
    return a;
  }, [refresh]);

  const remove = useCallback((id: string) => {
    store.deleteActivity(id);
    refresh();
  }, [refresh]);

  return { activities, save, remove, refresh };
}
