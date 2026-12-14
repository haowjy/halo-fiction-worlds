import { createContext, useContext, useState, type ReactNode } from "react";

const Context = createContext({
  open: false,
  setOpen: (_open: boolean) => {
    void _open;
  },
});
export function SettingsProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return <Context.Provider value={{ open, setOpen }}>{children}</Context.Provider>;
}
export function useSettings() {
  return useContext(Context);
}
