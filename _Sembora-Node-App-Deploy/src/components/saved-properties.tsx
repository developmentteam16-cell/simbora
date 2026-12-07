"use client";
import { createContext, useContext, useState, type ReactNode } from "react";
const SavedContext = createContext<{
  ids: string[];
  toggle: (id: string) => void;
}>({ ids: [], toggle: () => {} });
export function SavedPropertiesProvider({ children }: { children: ReactNode }) {
  const [ids, setIds] = useState<string[]>([]);
  return (
    <SavedContext.Provider
      value={{
        ids,
        toggle: (id) =>
          setIds((old) =>
            old.includes(id) ? old.filter((v) => v !== id) : [...old, id],
          ),
      }}
    >
      {children}
    </SavedContext.Provider>
  );
}
export const useSavedProperties = () => useContext(SavedContext);
