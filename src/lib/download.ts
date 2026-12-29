/** A download that gets nothing for this long has failed. */
const PATIENCE = 20_000;

type Download = { received: number; data: Promise<ArrayBuffer> };

const downloads = new Map<string, Download>();

/** Rejects when a promise takes too long. */
function withPatience<Value>(promise: Promise<Value>, message: string) {
  let timer: ReturnType<typeof setTimeout>;
  const limit = new Promise<never>((_, reject) => {
    timer = setTimeout(() => reject(new Error(message)), PATIENCE);
  });
  return Promise.race([promise, limit]).finally(() => clearTimeout(timer));
}

async function readAll(address: string, onReceive: (bytes: number) => void) {
  const stalled = `Nothing arrived from ${address}`;
  const response = await withPatience(fetch(address), stalled);
  if (!response.ok || !response.body) throw new Error(`${response.status} for ${address}`);

  const reader = response.body.getReader();
  const parts: Uint8Array<ArrayBuffer>[] = [];
  for (;;) {
    const { done, value } = await withPatience(reader.read(), stalled);
    if (done) return new Blob(parts).arrayBuffer();
    parts.push(value);
    onReceive(value.byteLength);
  }
}

/** Downloads a file once, however many parts of the page ask for it. A failed one can be tried again. */
export function download(address: string) {
  const known = downloads.get(address);
  if (known) return known.data;

  const file: Download = {
    received: 0,
    data: readAll(address, (bytes) => (file.received += bytes)),
  };
  downloads.set(address, file);
  file.data.catch(() => downloads.delete(address));
  return file.data;
}

/** How many bytes of these files are here so far. */
export const receivedBytes = (addresses: string[]) =>
  addresses.reduce((sum, address) => sum + (downloads.get(address)?.received ?? 0), 0);
