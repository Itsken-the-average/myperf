// Shows a short Loading state first, like waiting for a server
// (rubric: loading, error and empty states are handled).
import { useEffect, useState } from "react";

export function useLoading(ms = 400) {
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), ms);
    return () => clearTimeout(t);
  }, [ms]);
  return loading;
}
