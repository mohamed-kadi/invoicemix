import { useEffect, useRef, useState } from "react";

export function useSearchRequest() {
  const active = useRef<AbortController | null>(null);
  const [loading, setLoading] = useState(false);
  const [cancelled, setCancelled] = useState(false);

  useEffect(() => () => active.current?.abort(), []);

  function begin() {
    active.current?.abort();
    active.current = new AbortController();
    setCancelled(false);
    setLoading(true);
    return active.current.signal;
  }

  function cancelSearch() {
    active.current?.abort();
    active.current = null;
    setLoading(false);
    setCancelled(true);
  }

  function finish(signal: AbortSignal) {
    if (active.current?.signal === signal) {
      active.current = null;
      setLoading(false);
    }
  }

  return { loading, cancelled, begin, finish, cancelSearch };
}
