/**
 * Baize Memory extension — non-plaintext API-key storage.
 *
 * The key is AES-256-GCM encrypted with a non-extractable WebCrypto key
 * kept in IndexedDB; chrome.storage.local only holds ciphertext.
 * Copying the extension storage alone therefore yields no usable key.
 * Legacy plaintext `baizeKey` entries are migrated and removed.
 * There is deliberately no clear/delete operation.
 */
(function (global) {
  "use strict";
  const DB_NAME = "baize-key-store";
  const STORE = "keys";
  const KEY_ID = "api-key-encryption-key";
  const CIPHER_FIELD = "baizeKeyCipher";
  const LEGACY_FIELD = "baizeKey";

  function openDb() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => req.result.createObjectStore(STORE);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbGet(id) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const req = db.transaction(STORE, "readonly").objectStore(STORE).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbPut(id, value) {
    const db = await openDb();
    return new Promise((resolve, reject) => {
      const tx = db.transaction(STORE, "readwrite");
      tx.objectStore(STORE).put(value, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  }

  async function encryptionKey() {
    let key = await idbGet(KEY_ID);
    if (!key) {
      key = await crypto.subtle.generateKey(
        { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"],
      );
      await idbPut(KEY_ID, key);
    }
    return key;
  }

  const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf)));
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  function storageGet(fields) {
    return new Promise((resolve) => chrome.storage.local.get(fields, resolve));
  }
  function storageSet(obj) {
    return new Promise((resolve) => chrome.storage.local.set(obj, resolve));
  }
  function storageRemove(fields) {
    return new Promise((resolve) => chrome.storage.local.remove(fields, resolve));
  }

  async function saveBaizeKey(apiKey) {
    const key = await encryptionKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const cipher = await crypto.subtle.encrypt(
      { name: "AES-GCM", iv }, key,
      new TextEncoder().encode(String(apiKey).trim()),
    );
    await storageSet({
      [CIPHER_FIELD]: { v: 1, iv: b64(iv), data: b64(cipher) },
    });
    await storageRemove(LEGACY_FIELD);
  }

  async function loadBaizeKey() {
    const res = await storageGet([CIPHER_FIELD, LEGACY_FIELD]);
    if (res[CIPHER_FIELD]?.data) {
      try {
        const key = await encryptionKey();
        const plain = await crypto.subtle.decrypt(
          { name: "AES-GCM", iv: unb64(res[CIPHER_FIELD].iv) }, key,
          unb64(res[CIPHER_FIELD].data),
        );
        if (res[LEGACY_FIELD]) await storageRemove(LEGACY_FIELD);
        return new TextDecoder().decode(plain).trim();
      } catch { return ""; }
    }
    if (res[LEGACY_FIELD]) {
      const legacy = String(res[LEGACY_FIELD]).trim();
      if (legacy) {
        try { await saveBaizeKey(legacy); } catch {}
        return legacy;
      }
    }
    return "";
  }

  global.BaizeKeyStore = { saveBaizeKey, loadBaizeKey };
})(typeof self !== "undefined" ? self : this);
