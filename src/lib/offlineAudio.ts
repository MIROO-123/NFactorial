const databaseName = 'sona-offline-audio';
const storeName = 'tracks';

function openDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open(databaseName, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(storeName);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function runRequest<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>) {
  const database = await openDatabase();
  return new Promise<T>((resolve, reject) => {
    const transaction = database.transaction(storeName, mode);
    const request = action(transaction.objectStore(storeName));
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    transaction.oncomplete = () => database.close();
  });
}

export const saveOfflineAudio = (id: string, file: Blob) => runRequest('readwrite', (store) => store.put(file, id));
export const loadOfflineAudio = (id: string) => runRequest<Blob | undefined>('readonly', (store) => store.get(id));
export const deleteOfflineAudio = (id: string) => runRequest('readwrite', (store) => store.delete(id));
