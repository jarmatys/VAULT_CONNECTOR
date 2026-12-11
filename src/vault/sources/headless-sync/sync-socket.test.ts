// The sync service's socket session against a scripted socket: what the session sends, how it reads the pushes and
// pulls, how it fails, and that neither the token nor a frame's content reaches a log.
import { afterEach, describe, expect, it, vi } from "vitest";
import { openSyncSession, type SyncSocketLike } from "./sync-socket.ts";

const TOKEN = "session-token-0123456789abcdef";

type Listener = (event: { readonly data?: unknown }) => void;

/** A socket the test drives: `reply` answers each sent frame with the frames the service would send. */
function createScriptedSocket(reply: (sent: Record<string, unknown>) => readonly unknown[]) {
  const listeners = new Map<string, Listener[]>();
  const sent: Record<string, unknown>[] = [];
  let isClosed = false;
  const emit = (type: string, data?: unknown) => {
    for (const listener of listeners.get(type) ?? []) listener({ data });
  };
  const socket: SyncSocketLike = {
    binaryType: "blob",
    send(data) {
      const frame = JSON.parse(data) as Record<string, unknown>;
      sent.push(frame);
      queueMicrotask(() => {
        for (const answer of reply(frame)) emit("message", typeof answer === "string" || answer instanceof ArrayBuffer ? answer : JSON.stringify(answer));
      });
    },
    close() {
      if (isClosed) return;
      isClosed = true;
      emit("close");
    },
    addEventListener(type, listener) {
      listeners.set(type, [...(listeners.get(type) ?? []), listener]);
    },
  };
  queueMicrotask(() => emit("open"));
  return { socket, sent, isClosed: () => isClosed, emit };
}

function bytesOf(text: string): ArrayBuffer {
  return new TextEncoder().encode(text).buffer;
}

/** A service with two records: an 11-byte file sent in two pieces, and a deleted one. */
function serviceReply(frame: Record<string, unknown>): readonly unknown[] {
  if (frame.op === "init") {
    return [
      { res: "ok" },
      { op: "push", uid: 1, path: "enc-path-1", size: 11 },
      { op: "push", uid: 2, path: "enc-path-2", deleted: true },
      { op: "ready", version: 7 },
    ];
  }
  if (frame.op === "pull" && frame.uid === 1) return [{ size: 11, pieces: 2 }, bytesOf("hello "), bytesOf("world")];
  if (frame.op === "pull" && frame.uid === 2) return [{ size: 0, pieces: 0, deleted: true }];
  return [{ err: "not found" }];
}

function open(reply: (sent: Record<string, unknown>) => readonly unknown[], overrides: { timeoutMs?: number } = {}) {
  const scripted = createScriptedSocket(reply);
  const session = openSyncSession({
    url: "ws://127.0.0.1:9/",
    token: TOKEN,
    vaultId: "vault-1",
    keyHash: "key-hash",
    encryptionVersion: 3,
    version: 0,
    socketFactory: () => scripted.socket,
    timeoutMs: overrides.timeoutMs ?? 1_000,
    idleMs: 60_000,
  });
  return { scripted, session };
}

afterEach(() => {
  vi.restoreAllMocks();
});

describe("a sync socket session", () => {
  it("opens with init, reads the pushes up to ready, and asks for binary frames as ArrayBuffer", async () => {
    const { scripted, session } = open(serviceReply);
    const opened = await session;
    expect(opened.ok).toBe(true);
    if (!opened.ok) return;
    expect(scripted.socket.binaryType).toBe("arraybuffer");
    expect(scripted.sent[0]).toEqual({ op: "init", token: TOKEN, id: "vault-1", keyhash: "key-hash", version: 0, initial: true, device: "VaultConnector (read-only)", encryption_version: 3 });
    expect(opened.value.version).toBe(7);
    expect(opened.value.pushes).toEqual([
      { uid: 1, path: "enc-path-1", folder: false, deleted: false, size: 11 },
      { uid: 2, path: "enc-path-2", folder: false, deleted: true, size: 0 },
    ]);
    opened.value.close();
    expect(scripted.isClosed()).toBe(true);
  });

  it("pulls a record from its pieces, one pull at a time, and names a missing or deleted one", async () => {
    const { scripted, session } = open(serviceReply);
    const opened = await session;
    if (!opened.ok) throw new Error("the session did not open");
    const [first, deleted, unknown] = await Promise.all([opened.value.pull(1, 1_000), opened.value.pull(2, 1_000), opened.value.pull(99, 1_000)]);
    expect(first.ok && new TextDecoder().decode(first.value)).toBe("hello world");
    expect(deleted).toMatchObject({ ok: false, error: "source.not_found" });
    expect(unknown).toMatchObject({ ok: false, error: "source.not_found" });
    expect(scripted.sent.slice(1)).toEqual([{ op: "pull", uid: 1 }, { op: "pull", uid: 2 }, { op: "pull", uid: 99 }]);
    opened.value.close();
  });

  it("refuses a record over the size limit after reading past its pieces", async () => {
    const { session } = open(serviceReply);
    const opened = await session;
    if (!opened.ok) throw new Error("the session did not open");
    expect(await opened.value.pull(1, 10)).toMatchObject({ ok: false, error: "source.too_large" });
    // The pieces were read, so the next pull gets its own answer.
    expect((await opened.value.pull(1, 100)).ok).toBe(true);
    opened.value.close();
  });

  it("asks the account to connect again when the service refuses the token or key", async () => {
    const { session } = open((frame) => (frame.op === "init" ? [{ res: "err", msg: "Invalid token" }] : []));
    expect(await session).toMatchObject({ ok: false, error: "source.disconnected" });
  });

  it("fails as unavailable when the socket closes before ready, and when the service does not answer in time", async () => {
    const closing = open(() => []);
    queueMicrotask(() => queueMicrotask(() => closing.scripted.socket.close()));
    expect(await closing.session).toMatchObject({ ok: false, error: "source.unavailable" });
    const silent = open(() => [], { timeoutMs: 20 });
    expect(await silent.session).toMatchObject({ ok: false, error: "source.unavailable" });
    expect(silent.scripted.isClosed()).toBe(true);
  });

  it("skips and logs a frame it cannot read, without its content or the token", async () => {
    const logged: string[] = [];
    for (const method of ["log", "info", "warn", "error"] as const) {
      vi.spyOn(console, method).mockImplementation((...args: unknown[]) => {
        logged.push(args.map((arg) => (typeof arg === "string" ? arg : JSON.stringify(arg))).join(" "));
      });
    }
    const { session } = open((frame) =>
      frame.op === "init" ? [{ res: "ok" }, "not json SECRET-NAME", { op: "push", uid: -1, path: "SECRET-PATH" }, { op: "push", uid: 3, path: "enc-3" }, { op: "ready", version: 2 }] : [],
    );
    const opened = await session;
    if (!opened.ok) throw new Error("the session did not open");
    expect(opened.value.pushes.map((push) => push.uid)).toEqual([3]);
    const text = logged.join("\n");
    expect(text).toContain("not JSON");
    expect(text).toContain("cannot read");
    expect(text).not.toContain("SECRET-NAME");
    expect(text).not.toContain("SECRET-PATH");
    expect(text).not.toContain(TOKEN);
    opened.value.close();
  });
});
