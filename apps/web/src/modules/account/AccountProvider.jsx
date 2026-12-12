import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { accountRequest } from './accountApi.js';

const AccountContext = createContext(null);
const guest = { user: null, csrf: null, minimumPasswordLength: 15 };

export function AccountProvider({ children }) {
  const [session, setSession] = useState(guest);
  const [status, setStatus] = useState('loading');
  const version = useRef(0);
  const mutation = useRef(false);
  const channel = useRef(null);

  const refresh = useCallback(async () => {
    if (mutation.current) return;
    const request = ++version.current;
    try {
      const data = await accountRequest('me');
      if (request === version.current) {
        setSession({ ...guest, ...data });
        setStatus('ready');
      }
    } catch {
      if (request === version.current) setStatus('error');
    }
  }, []);

  useEffect(() => {
    const broadcast = typeof BroadcastChannel === 'function' ? new BroadcastChannel('advs-account') : null;
    channel.current = broadcast;
    broadcast?.addEventListener('message', refresh);
    window.addEventListener('focus', refresh);
    void refresh();
    return () => {
      version.current++;
      broadcast?.close();
      channel.current = null;
      window.removeEventListener('focus', refresh);
    };
  }, [refresh]);

  const mutate = async (action, body = {}) => {
    if (mutation.current) throw new Error('busy');
    mutation.current = true;
    version.current++;
    try {
      const data = await accountRequest(action, { body, csrf: session.csrf });
      setSession((current) => ({
        user: data.user ?? null,
        csrf: data.user ? data.csrf ?? current.csrf : null,
        minimumPasswordLength: data.minimumPasswordLength ?? current.minimumPasswordLength,
      }));
      setStatus('ready');
      channel.current?.postMessage('account-updated');
      if (action === 'profile' || action === 'deleteAccount') window.dispatchEvent(new Event('advs-rankings-updated'));
      return data;
    } catch (error) {
      if (status === 'loading' || ['sessionChanged', 'signedOut'].includes(error.message)) {
        mutation.current = false;
        void refresh();
      }
      throw error;
    } finally {
      mutation.current = false;
    }
  };

  return <AccountContext.Provider value={{ ...session, status, refresh, mutate }}>{children}</AccountContext.Provider>;
}

export function useAccount() {
  return useContext(AccountContext);
}
