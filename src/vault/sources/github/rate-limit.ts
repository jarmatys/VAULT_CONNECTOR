// GitHub's rate limits, told apart from a lost permission. GitHub answers 403 to both: the hourly limit has no requests
// left and names the time it starts again, the short-term one names a wait in `retry-after` or only in its message. The
// shared HTTP helpers hand none of that back for every call, so the answer is read beside them.
import type { FetchFunction } from "@softure-ai/core";

/** GitHub's limit starts again every hour; a longer wait is a wrong clock. */
const MAX_RESET_WAIT_SECONDS = 3_600;

export interface WatchedFetch {
  readonly fetch: FetchFunction;
  /** The status of the last answer; null before one. */
  readonly getStatus: () => number | null;
  /** The wait the last answer asks for when it is a rate limit's 403 (null: GitHub names none); undefined when it is not one. */
  readonly readRateLimitWait: () => number | null | undefined;
}

/** A fetch that remembers its last answer's status, headers and, for a 403, its message. */
export function watchRefusals(base: FetchFunction = globalThis.fetch): WatchedFetch {
  let status: number | null = null;
  let headers = new Headers();
  let message = "";
  return {
    fetch: async (input, init) => {
      const response = await base(input, init);
      status = response.status;
      headers = response.headers;
      message = status === 403 ? await response.clone().text() : "";
      return response;
    },
    getStatus: () => status,
    readRateLimitWait: () => {
      if (status !== 403) return undefined;
      const retryAfter = headers.get("retry-after");
      if (retryAfter !== null && /^\d{1,9}$/.test(retryAfter)) return Number(retryAfter);
      if (headers.get("x-ratelimit-remaining") === "0") return readResetWait(headers);
      return /rate limit/i.test(message) ? null : undefined;
    },
  };
}

/** The wait until the hourly limit starts again (`x-ratelimit-reset`, a time in seconds), at least one second. */
function readResetWait(headers: Headers): number | null {
  const reset = headers.get("x-ratelimit-reset");
  if (reset === null || !/^\d{1,12}$/.test(reset)) return null;
  return Math.min(MAX_RESET_WAIT_SECONDS, Math.max(1, Number(reset) - Math.floor(Date.now() / 1000)));
}
