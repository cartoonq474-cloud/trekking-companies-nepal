"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export interface PinnedCompany {
  slug: string;
  brandName: string;
  operatorRole: string;
}

interface CompareContextValue {
  items: PinnedCompany[];
  maxItems: number;
  toastMessage: string | null;
  isPinned: (slug: string) => boolean;
  togglePin: (company: PinnedCompany) => void;
  removePin: (slug: string) => void;
  clearAll: () => void;
  compareHref: string;
}

const CompareContext = createContext<CompareContextValue | null>(null);
const STORAGE_KEY = "tcn_compare_shortlist_v1";
const MAX_ITEMS = 3;

export function CompareProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<PinnedCompany[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setItems(parsed.slice(0, MAX_ITEMS));
        }
      }
    } catch {
      // Ignore storage errors gracefully
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors gracefully
    }
  }, [items]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => setToastMessage((cur) => (cur === msg ? null : cur)), 2800);
  };

  const isPinned = (slug: string) => items.some((i) => i.slug === slug);

  const togglePin = (company: PinnedCompany) => {
    setItems((prev) => {
      if (prev.some((i) => i.slug === company.slug)) {
        return prev.filter((i) => i.slug !== company.slug);
      }
      if (prev.length >= MAX_ITEMS) {
        showToast("You can compare up to 3 companies side by side.");
        return prev;
      }
      return [...prev, company];
    });
  };

  const removePin = (slug: string) => {
    setItems((prev) => prev.filter((i) => i.slug !== slug));
  };

  const clearAll = () => setItems([]);

  const compareHref =
    items.length > 0 ? `/compare/?ids=${items.map((i) => i.slug).join(",")}` : "/compare/";

  return (
    <CompareContext.Provider
      value={{
        items,
        maxItems: MAX_ITEMS,
        toastMessage,
        isPinned,
        togglePin,
        removePin,
        clearAll,
        compareHref,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) {
    throw new Error("useCompare must be used inside CompareProvider");
  }
  return ctx;
}
