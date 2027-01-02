/* Corsiva OPFS Streaming Backup Writer Worker (same-origin 'self' for strict CSP)
 * Uses FileSystemSyncAccessHandle (supported on iOS Safari 15.2+, Chrome, Edge, Android)
 * with Transferable ArrayBuffers so large CRSVBKP2 exports use ~20 MB RAM instead of OOMing iOS WebKit.
 */

let accessHandle = null;
let writeOffset = 0;

function closeSafely() {
  if (accessHandle) {
    try {
      accessHandle.flush();
    } catch {
      // ignore
    }
    try {
      accessHandle.close();
    } catch {
      // ignore
    }
    accessHandle = null;
  }
  writeOffset = 0;
}

self.onmessage = async (event) => {
  const msg = event.data || {};
  const id = msg.id;

  try {
    if (msg.type === 'open') {
      closeSafely();
      const root = await navigator.storage.getDirectory();
      const fh = await root.getFileHandle(msg.name, { create: true });
      if (typeof fh.createSyncAccessHandle !== 'function') {
        throw new Error('OPFS createSyncAccessHandle non disponibile.');
      }
      accessHandle = await fh.createSyncAccessHandle();
      accessHandle.truncate(0);
      writeOffset = 0;
      self.postMessage({ id, ok: true });
      return;
    }

    if (msg.type === 'write') {
      if (!accessHandle) throw new Error('Writer OPFS non inizializzato.');
      const view = new Uint8Array(msg.buffer, msg.byteOffset || 0, msg.byteLength);
      const written = accessHandle.write(view, { at: writeOffset });
      writeOffset += written;
      self.postMessage({ id, ok: true, size: writeOffset });
      return;
    }

    if (msg.type === 'close') {
      const total = writeOffset;
      closeSafely();
      self.postMessage({ id, ok: true, size: total });
      return;
    }

    if (msg.type === 'abort') {
      closeSafely();
      if (msg.name) {
        try {
          const root = await navigator.storage.getDirectory();
          await root.removeEntry(msg.name);
        } catch {
          // ignore
        }
      }
      self.postMessage({ id, ok: true });
      return;
    }

    throw new Error('Comando worker sconosciuto.');
  } catch (err) {
    closeSafely();
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};
