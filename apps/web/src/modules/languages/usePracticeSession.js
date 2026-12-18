import { useEffect, useState, useSyncExternalStore } from 'react';
import { accountRequest } from '../account/accountApi.js';
import { createSessionChannel } from './sessionSync.js';
import { restoreTopic } from '../english/grammarPractice.js';

export function readPractice(key) {
  try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
}

function guestSession(key, initial, history) {
  let view = { value: initial, history, ready: true };
  const listeners = new Set();
  return {
    snapshot: () => view,
    subscribe(notify) {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    update(value, history = view.history) {
      let unsaved = false;
      try {
        localStorage.setItem(key, JSON.stringify({ round: value, history }));
      } catch { unsaved = true; }
      view = { value, history, ready: true, unsaved };
      listeners.forEach(notify => notify());
    },
  };
}

export function usePracticeSession({ profile, language, section, setup }) {
  const [channel] = useState(() => {
    const options = setup();
    if (!profile.csrf) return guestSession(options.key, options.initial, options.history);
    return createSessionChannel({
      ...options, language, section, goal: profile.goal,
      key: 'anton-session:v1:' + profile.key + ':' + language + ':' + section,
      storage: {
        getItem: key => localStorage.getItem(key),
        setItem: (key, data) => localStorage.setItem(key, data),
      },
      request: body => accountRequest('trainerSession', {
        csrf: profile.csrf, body, keepalive: Boolean(body.mutation),
      }),
    });
  });
  const view = useSyncExternalStore(channel.subscribe, channel.snapshot);

  useEffect(() => {
    if (!channel.refresh) return;
    const disconnect = channel.connect(profile.goal);
    const refresh = () => {
      if (!document.hidden) void channel.refresh();
    };
    const timer = window.setInterval(refresh, 6000);
    window.addEventListener('online', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      disconnect();
      window.clearInterval(timer);
      window.removeEventListener('online', refresh);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('pageshow', refresh);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [channel, profile.goal]);

  return { ...view, update: channel.update, snapshot: channel.snapshot };
}

export function useGrammarSession({ profile, language, topics, initial }) {
  const session = usePracticeSession({
    profile, language, section: 'grammar',
    setup() {
      const key = 'anton-grammar:v2:' + language + ':' + profile.key;
      const cached = !profile.csrf && readPractice(key)?.round;
      const restore = (saved, history, goal, fresh) => {
        const topic = topics.find(item => item.id === saved?.round?.seriesId) ?? topics[0];
        const round = restoreTopic(topic, saved?.round);
        return {
          value: { round, history: saved?.history ?? {}, seen: saved?.seen ?? {} },
          changed: fresh || round.seriesId !== saved?.round?.seriesId || round.order.length !== saved?.round?.order?.length,
        };
      };
      return { key, initial: restore(cached || initial()).value, restore };
    },
  });
  return {
    ...session,
    state: session.value,
    setState: fn => session.update(fn(session.value)),
    update: patch => session.update({ ...session.value, ...patch }),
  };
}
