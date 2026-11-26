"use client";

import { useState } from "react";
import { useProductSearch } from "@/hooks/useProductSearch";

const CATEGORIES = [
  "all",
  "electronics",
  "accessories",
  "home",
  "office",
  "sports",
  "kitchen",
] as const;

export default function HomePage() {
  const [q, setQ] = useState("");
  const [category, setCategory] = useState<string>("all");

  const { results, loading, error } = useProductSearch(q, category);

  return (
    <main className="mx-auto max-w-4xl p-6 space-y-6">
      <h1 className="text-2xl font-semibold">Product Search</h1>

      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search products by name..."
          aria-label="Search products"
          className="flex-1 rounded border border-gray-300 px-3 py-2"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          aria-label="Category"
          className="rounded border border-gray-300 px-3 py-2"
        >
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {loading && <p className="text-sm text-gray-600">Loading...</p>}

      {error && (
        <p role="alert" className="text-sm text-red-600">
          Error: {error}
        </p>
      )}

      {!loading && !error && (
        <table className="w-full border-collapse border border-gray-200 text-left text-sm">
          <thead>
            <tr className="bg-gray-50">
              <th className="border border-gray-200 px-3 py-2">Name</th>
              <th className="border border-gray-200 px-3 py-2">Category</th>
              <th className="border border-gray-200 px-3 py-2">Price</th>
              <th className="border border-gray-200 px-3 py-2">Stock</th>
            </tr>
          </thead>
          <tbody>
            {results.length === 0 ? (
              <tr>
                <td
                  colSpan={4}
                  className="border border-gray-200 px-3 py-4 text-center text-gray-500"
                >
                  {q === "" ? "Enter a search query to begin." : "No products found."}
                </td>
              </tr>
            ) : (
              results.map((product) => (
                <tr key={String(product.id)}>
                  <td className="border border-gray-200 px-3 py-2">
                    {product.name}
                  </td>
                  <td className="border border-gray-200 px-3 py-2">
                    {product.category}
                  </td>
                  <td className="border border-gray-200 px-3 py-2">
                    {product.price ?? "-"}
                  </td>
                  <td className="border border-gray-200 px-3 py-2">
                    {typeof product.stock === "number" || typeof product.stock === "string"
                      ? product.stock
                      : "-"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      )}
    </main>
  );
}