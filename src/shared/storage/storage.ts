export type StorageArea = "local" | "sync" 

function getStorageArea(location: StorageArea) {
    return location === "sync"
    ? chrome.storage.sync
    : chrome.storage.local
}

export async function get<T>(storage: StorageArea, key: string) {
    const storageAPI = getStorageArea(storage)

    const data = await storageAPI.get(key)
    return data[key] as T | undefined
}

export async function set<T>(storage: StorageArea, key: string, value: T) {
    const storageAPI = getStorageArea(storage)

    await storageAPI.set({ [key]: value})
}

export async function remove(storage: StorageArea, key: string) {
    const storageAPI = getStorageArea(storage)

    await storageAPI.remove(key)
}

export async function clear(storage: StorageArea) {
    const storageAPI = getStorageArea(storage)

    await storageAPI.clear()
}