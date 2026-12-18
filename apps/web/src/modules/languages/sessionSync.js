// A channel owns one course section. Local edits are immediate. Only one revision
// may be in flight; subsequent clicks replace the queued snapshot, never its grades.
export function createSessionChannel({ key, section, language, request, storage, initial, restore, prepare, goal }) {
  let saved;
  try { saved = JSON.parse(storage.getItem(key)); } catch { /* Storage may be disabled. */ }
  let revision = saved?.revision ?? 0;
  let flight = saved?.flight ?? null;
  let dirty = Boolean(saved?.dirty);
  let attempts = saved?.attempts ?? [];
  let value = saved?.value ?? initial;
  let history = saved?.history ?? {};
  let view = { value, history, goal, ready: false, failed: false, unsaved: false };
  let pendingRead = true;
  let busy = false;
  let initialized = false;
  let disposed = false;
  const listeners = new Set();

  function publish(failed = false) {
    let unsaved = false;
    try {
      const data = { revision, value, history, flight, dirty, attempts };
      storage.setItem(key, JSON.stringify(data));
    } catch { unsaved = true; }
    // Two first-time visitors can propose different shuffles. Only reveal a
    // confirmed round, or explicitly fall back to local practice when offline.
    const ready = view.ready || failed || revision > 0;
    view = { value, history, goal, ready, failed, unsaved };
    listeners.forEach(notify => notify());
  }

  function normalize(snapshot, firstLoad) {
    const result = restore(snapshot, history, goal, firstLoad);
    value = result.value;
    if (result.changed) dirty = true;
  }

  async function run() {
    if (busy || disposed) return;
    busy = true;
    try {
      if (!initialized && prepare) await prepare();
      while (flight || dirty || (!disposed && pendingRead)) {
        if (!flight && dirty) {
          flight = { mutation: crypto.randomUUID(), revision, state: value, attempts: attempts.slice(0, 500) };
          attempts = attempts.slice(500);
          dirty = attempts.length > 0;
          publish(view.failed);
        }
        const read = !flight;
        if (read) pendingRead = false;
        const body = { section, language, ...(flight ?? { revision: initialized ? revision : -1 }) };
        const goalAtRequest = goal;
        const result = await request(body);
        if (disposed && read && !dirty) break;
        if (!Number.isSafeInteger(result.revision)) throw new Error('invalidRevision');
        // A settings save can finish while an older snapshot is in flight.
        const goalChanged = goalAtRequest === goal && result.goal != null && goal !== result.goal;
        if (goalChanged) goal = result.goal;
        if (read && result.revision === revision && (dirty || flight)) {
          // A new local answer arrived during a refresh of the same revision.
          if (goalChanged) normalize(value, false);
        } else if (result.accepted) {
          flight = null;
          if (goalChanged) normalize(value, false);
        } else if (Object.hasOwn(result, 'state')) {
          // A different client advanced the session. Its snapshot and history
          // are one atomic pair. Never replay a grade against another prompt.
          flight = null;
          dirty = false;
          attempts = [];
          history = result.history ?? {};
          normalize(result.state ?? initial, result.state === null);
        } else if (goalChanged) {
          normalize(value, false);
        } else if (!view.failed) {
          continue;
        }
        revision = result.revision;
        initialized = true;
        publish();
      }
    } catch {
      // Keep the exact request id across disconnects, including a lost response.
      if (!view.ready) normalize(value, false);
      publish(true);
    } finally {
      busy = false;
    }
  }

  function refresh() {
    pendingRead = true;
    return run();
  }

  return {
    snapshot: () => view,
    subscribe(notify) {
      listeners.add(notify);
      return () => listeners.delete(notify);
    },
    update(next, nextHistory = history, attempt) {
      if (value === next) return;
      value = next;
      history = nextHistory;
      if (attempt) attempts = [...attempts, attempt];
      dirty = true;
      // Persist before leaving the page even if an earlier save is still running.
      if (busy || flight || !initialized) publish(view.failed);
      return run();
    },
    refresh,
    connect(profileGoal) {
      disposed = false;
      // The profile already confirms the saved goal. Update the counter and
      // the actual queue together, before the next session request returns.
      if (section === 'words' && profileGoal != null && profileGoal !== goal) {
        goal = profileGoal;
        if (view.ready) {
          normalize(value, false);
          publish(view.failed);
        }
      }
      void refresh();
      return () => { disposed = true; };
    },
  };
}
