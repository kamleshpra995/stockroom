"use client";

import { useEffect, useState } from "react";
import type { Product } from "@/lib/upstream";

export interface UseProductSearchResult {
  results: Product[];
  loading: boolean;
  error: string | null;
}

export function useProductSearch(
  q: string,
  category: string
): UseProductSearchResult {
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    setError(null);

    const params = new URLSearchParams({ q, category });

    fetch(`/api/search?${params.toString()}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          const message =
            typeof data?.error === "string"
              ? data.error
              : `Request failed with status ${res.status}`;
          throw new Error(message);
        }
        return data as Product[];
      })
      .then((data) => {
        setResults(data);
        setLoading(false);
        setError(null);
      })
      .catch((err: unknown) => {
        setResults([]);
        setError(err instanceof Error ? err.message : "Failed to fetch products");
        setLoading(false);
      });
  }, [q, category]);

  return { results, loading, error };
}