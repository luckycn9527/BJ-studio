(function initFlyKidStore() {
  const STORAGE_KEY = 'fly-kid-ai-studio-demo-v2';
  let memoryState = { version: 2, namespaces: {}, events: [] };

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function packState(state) {
    const blobs = {};
    const idsByValue = new Map();
    const visit = value => {
      if (typeof value === 'string' && value.startsWith('data:image/') && value.length > 4096) {
        let id = idsByValue.get(value);
        if (!id) {
          id = `image-${idsByValue.size + 1}`;
          idsByValue.set(value, id);
          blobs[id] = value;
        }
        return { __flyKidBlobRef: id };
      }
      if (Array.isArray(value)) return value.map(visit);
      if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, visit(item)]));
      }
      return value;
    };
    const packed = visit(state);
    if (Object.keys(blobs).length) packed.blobs = blobs;
    return packed;
  }

  function unpackState(state) {
    const blobs = state?.blobs || {};
    const visit = value => {
      if (Array.isArray(value)) return value.map(visit);
      if (value && typeof value === 'object') {
        if (typeof value.__flyKidBlobRef === 'string') return blobs[value.__flyKidBlobRef] || '';
        return Object.fromEntries(Object.entries(value)
          .filter(([key]) => key !== 'blobs')
          .map(([key, item]) => [key, visit(item)]));
      }
      return value;
    };
    return visit(state);
  }

  function readState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return clone(memoryState);
      const parsed = unpackState(JSON.parse(raw));
      if (parsed.version !== 2 || !parsed.namespaces) return clone(memoryState);
      memoryState = parsed;
      return clone(parsed);
    } catch (error) {
      return clone(memoryState);
    }
  }

  function writeState(nextState) {
    memoryState = clone(nextState);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(packState(nextState)));
    } catch (error) {
      // The in-memory fallback keeps the standalone file demo usable.
    }
    window.dispatchEvent(new CustomEvent('flykid-store-change', { detail: clone(nextState) }));
  }

  function get(namespace, fallback) {
    const state = readState();
    if (!(namespace in state.namespaces)) {
      state.namespaces[namespace] = clone(fallback);
      writeState(state);
    }
    return clone(state.namespaces[namespace]);
  }

  function set(namespace, value) {
    const state = readState();
    state.namespaces[namespace] = clone(value);
    writeState(state);
    return clone(value);
  }

  function update(namespace, fallback, updater) {
    const current = get(namespace, fallback);
    const next = updater(clone(current)) || current;
    return set(namespace, next);
  }

  function record(module, action, target, details = {}) {
    const state = readState();
    state.events.unshift({
      id: `event-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
      at: new Date().toISOString(),
      module,
      action,
      target,
      actor: details.actor || '当前用户',
      details
    });
    state.events = state.events.slice(0, 100);
    writeState(state);
  }

  function events() {
    return readState().events;
  }

  function reset() {
    memoryState = { version: 2, namespaces: {}, events: [] };
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // No-op when storage is unavailable.
    }
    window.dispatchEvent(new CustomEvent('flykid-store-change', { detail: clone(memoryState) }));
  }

  window.FlyKidStore = { get, set, update, record, events, reset };
})();
