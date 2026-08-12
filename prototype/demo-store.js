(function initFlyKidStore() {
  const STORAGE_KEY = 'fly-kid-ai-studio-demo-v2';
  const DATABASE_NAME = 'fly-kid-ai-studio-demo';
  const DATABASE_VERSION = 1;
  const STATE_STORE = 'state';
  const STATE_RECORD_KEY = 'current';
  let memoryState = { version: 2, namespaces: {}, events: [] };
  let stateLoaded = false;
  let databasePromise;
  let writeChain = Promise.resolve();
  const channel = 'BroadcastChannel' in window ? new BroadcastChannel('fly-kid-ai-studio-store') : null;

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function reportStorageError(error) {
    console.error('FLY / KID 本地持久化失败', error);
    window.dispatchEvent(new CustomEvent('flykid-store-error', {
      detail: { message: '本地存储空间不足，上传图片和任务尚未可靠保存。请保留当前页面并清理浏览器站点数据后重试。' }
    }));
  }

  function openDatabase() {
    if (!('indexedDB' in window)) return Promise.reject(new Error('当前浏览器不支持 IndexedDB'));
    databasePromise ||= new Promise((resolve, reject) => {
      const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(STATE_STORE)) database.createObjectStore(STATE_STORE);
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error('IndexedDB 打开失败'));
    });
    return databasePromise;
  }

  async function readIndexedState() {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STATE_STORE, 'readonly');
      const request = transaction.objectStore(STATE_STORE).get(STATE_RECORD_KEY);
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error || new Error('IndexedDB 读取失败'));
    });
  }

  async function writeIndexedState(state) {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STATE_STORE, 'readwrite');
      transaction.objectStore(STATE_STORE).put(clone(state), STATE_RECORD_KEY);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error('IndexedDB 写入失败'));
      transaction.onabort = () => reject(transaction.error || new Error('IndexedDB 写入中止'));
    });
  }

  async function deleteIndexedState() {
    const database = await openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(STATE_STORE, 'readwrite');
      transaction.objectStore(STATE_STORE).delete(STATE_RECORD_KEY);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error || new Error('IndexedDB 删除失败'));
    });
  }

  function isValidState(value) {
    return value?.version === 2 && value.namespaces && typeof value.namespaces === 'object';
  }

  function readLegacyState() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      const parsed = JSON.parse(raw);
      const blobs = parsed?.blobs || {};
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
      const unpacked = visit(parsed);
      return isValidState(unpacked) ? unpacked : null;
    } catch (error) {
      return null;
    }
  }

  function writeState(nextState, changedNamespaces = []) {
    memoryState = clone(nextState);
    stateLoaded = true;
    writeChain = writeChain
      .catch(() => undefined)
      .then(async () => {
        await writeIndexedState(memoryState);
        try {
          window.localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
          // IndexedDB is authoritative; legacy cleanup can fail without losing state.
        }
        window.dispatchEvent(new CustomEvent('flykid-store-persisted', {
          detail: { version: memoryState.version, namespaces: changedNamespaces }
        }));
        channel?.postMessage({ type: 'persisted', namespaces: changedNamespaces, at: Date.now() });
      })
      .catch(reportStorageError);
    window.dispatchEvent(new CustomEvent('flykid-store-change', {
      detail: { version: nextState.version, namespaces: changedNamespaces }
    }));
  }

  async function ready() {
    if (stateLoaded) return clone(memoryState);
    try {
      const indexedState = await readIndexedState();
      const legacyState = readLegacyState();
      const loaded = isValidState(indexedState) ? indexedState : legacyState;
      if (loaded) {
        memoryState = clone(loaded);
        if (!indexedState) await writeIndexedState(memoryState);
      }
    } catch (error) {
      const legacyState = readLegacyState();
      if (legacyState) memoryState = clone(legacyState);
      else reportStorageError(error);
    }
    stateLoaded = true;
    return clone(memoryState);
  }

  function readState() {
    return clone(memoryState);
  }

  function appendEvent(state, event) {
    if (!event?.action) return;
    const details = event.details || {};
    state.events.unshift({
      id: `event-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`,
      at: new Date().toISOString(),
      module: event.module,
      action: event.action,
      target: event.target,
      actor: details.actor || '当前用户',
      details
    });
    state.events = state.events.slice(0, 100);
  }

  function get(namespace, fallback) {
    const state = readState();
    if (!(namespace in state.namespaces)) {
      state.namespaces[namespace] = clone(fallback);
      writeState(state, [namespace]);
    }
    return clone(state.namespaces[namespace]);
  }

  function set(namespace, value) {
    const state = readState();
    state.namespaces[namespace] = clone(value);
    writeState(state, [namespace]);
    return clone(value);
  }

  function setMany(values, event = null) {
    const state = readState();
    const entries = Object.entries(values || {});
    entries.forEach(([namespace, value]) => {
      state.namespaces[namespace] = clone(value);
    });
    appendEvent(state, event);
    writeState(state, entries.map(([namespace]) => namespace));
    return Object.fromEntries(entries.map(([namespace, value]) => [namespace, clone(value)]));
  }

  function update(namespace, fallback, updater) {
    const current = get(namespace, fallback);
    const next = updater(clone(current)) || current;
    return set(namespace, next);
  }

  function record(module, action, target, details = {}) {
    const state = readState();
    appendEvent(state, { module, action, target, details });
    writeState(state);
  }

  function events() {
    return readState().events;
  }

  async function flush() {
    await writeChain;
    return clone(memoryState);
  }

  async function refresh() {
    const indexedState = await readIndexedState();
    if (isValidState(indexedState)) {
      memoryState = clone(indexedState);
      stateLoaded = true;
    }
    return clone(memoryState);
  }

  async function withLock(name, callback) {
    if (navigator.locks?.request) {
      return navigator.locks.request(`fly-kid-ai-studio:${name}`, { mode: 'exclusive' }, callback);
    }
    return callback();
  }

  async function reset() {
    memoryState = { version: 2, namespaces: {}, events: [] };
    stateLoaded = true;
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      // Legacy storage cleanup is best effort.
    }
    try {
      await deleteIndexedState();
    } catch (error) {
      reportStorageError(error);
    }
    window.dispatchEvent(new CustomEvent('flykid-store-change', { detail: { version: 2, namespaces: [] } }));
  }

  channel?.addEventListener('message', event => {
    if (event.data?.type !== 'persisted') return;
    window.dispatchEvent(new CustomEvent('flykid-store-external-change', { detail: event.data }));
  });

  window.FlyKidStore = { ready, get, set, setMany, update, record, events, flush, refresh, withLock, reset };
})();
