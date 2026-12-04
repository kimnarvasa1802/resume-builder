import { useSyncExternalStore } from "react";

const subscribeNever = () => () => {};

/**
 * Reads a browser-only value (navigator, localStorage) without a hydration mismatch:
 * the server render and first hydration use `serverValue`, then the client value.
 * `getValue` must return a primitive (compared with Object.is on every render).
 */
export const useClientValue = <T extends string | number | boolean>(
  getValue: () => T,
  serverValue: T
) => useSyncExternalStore(subscribeNever, getValue, () => serverValue);
