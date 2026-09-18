import { get, set } from "@/shared/storage/storage";
import { STORAGE_KEYS } from "@/shared/constants/storageKeys";
import { getSession } from "@/shared/gemini/session";

export interface GeminiNotebookItem {
  id: string;
  title: string;
}

/**
 * Actively triggers a batchexecute POST request for VxUbXb using session credentials.
 * Bypasses DOM list virtualization and unmounted sidebar links.
 */
export async function fetchNotebooksViaRPC(): Promise<GeminiNotebookItem[]> {
  const session = getSession();
  if (!session || !session.at || !session.fsid) {
    throw new Error("No active network session captured for VxUbXb RPC query");
  }

  const RPC_ID = "VxUbXb";
  const { at, fsid, bl, url } = session;

  // VxUbXb inner request payload shape: "[]"
  const innerReq = JSON.stringify([]);
  const freqArray = [[[RPC_ID, innerReq, null, "generic"]]];

  const body = new URLSearchParams();
  body.append("f.req", JSON.stringify(freqArray));
  body.append("at", at);

  const endpoint = `${url || "[https://gemini.google.com/_/BardChatUi/data/batchexecute](https://gemini.google.com/_/BardChatUi/data/batchexecute)"}?rpcids=${RPC_ID}&f.sid=${fsid}&bl=${bl || ""}`;

  const response = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=utf-8" },
    body: body.toString(),
  });

  if (!response.ok) {
    throw new Error(`VxUbXb RPC query failed with status ${response.status}`);
  }

  const text = await response.text();
  const cleanText = text.replace(/^\)\]\}'\n/, "");
  const parsed = JSON.parse(cleanText);

  const notebooks: GeminiNotebookItem[] = [];

  // Traverse double-escaped JSON response for "notebooks/<uuid>" tuples and titles
  const traverse = (node: any) => {
    if (!node || typeof node !== "object") return;

    if (Array.isArray(node)) {
      if (
        node.length >= 2 &&
        typeof node[0] === "string" &&
        node[0].startsWith("notebooks/") &&
        typeof node[1] === "string"
      ) {
        notebooks.push({
          id: node[0],
          title: node[1] || "Untitled Notebook",
        });
        return;
      }
      for (const child of node) traverse(child);
    } else {
      for (const key of Object.keys(node)) traverse(node[key]);
    }
  };

  traverse(parsed);

  const unique = Array.from(new Map(notebooks.map((n) => [n.id, n])).values());

  if (unique.length > 0) {
    await set("local", STORAGE_KEYS.NOTEBOOKS.CACHE, unique);
  }

  return unique;
}

/**
 * Fallback DOM scraper for sidebar links currently rendered in the HTML tree.
 */
export function scrapeSidebarNotebooks(): GeminiNotebookItem[] {
  const links = Array.from(
    document.querySelectorAll<HTMLAnchorElement>('a[href*="/notebook/"], a[href*="/notebooks/"]')
  );
  const notebooks: GeminiNotebookItem[] = [];
  const seenIds = new Set<string>();

  const uuidRegex = /\/notebooks?\/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})/i;

  for (const link of links) {
    const href = link.getAttribute("href") || "";
    const match = href.match(uuidRegex);

    if (match && match[1]) {
      const uuid = match[1];
      const fullId = `notebooks/${uuid}`;

      if (!seenIds.has(fullId)) {
        seenIds.add(fullId);
        const title =
          link.textContent?.trim() ||
          link.getAttribute("aria-label") ||
          "Untitled Notebook";
        notebooks.push({ id: fullId, title });
      }
    }
  }

  return notebooks;
}

/**
 * Main retrieval function:
 * 1. Read storage cache.
 * 2. Actively fetch notebooks via VxUbXb RPC query.
 * 3. Fall back to DOM scraping if session/network is unavailable.
 */
export async function getAvailableNotebooks(): Promise<GeminiNotebookItem[]> {
  try {
    const cached = await get<GeminiNotebookItem[]>("local", STORAGE_KEYS.NOTEBOOKS.CACHE);
    if (cached && cached.length > 0) {
      return cached;
    }
  } catch (e) {
    console.warn("[Retrofit] Storage cache read failed:", e);
  }

  try {
    const rpcNotebooks = await fetchNotebooksViaRPC();
    if (rpcNotebooks.length > 0) {
      return rpcNotebooks;
    }
  } catch (e) {
    console.warn("[Retrofit] Active VxUbXb RPC query failed, falling back to DOM scraper:", e);
  }

  return scrapeSidebarNotebooks();
}