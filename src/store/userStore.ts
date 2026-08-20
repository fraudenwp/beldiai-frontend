import { create } from "zustand";

// Client-side UI state only. Server data belongs to SWR, not here.

type UserStore = {
  selectedUserId: string | null;
  search: string;
  select: (id: string | null) => void;
  setSearch: (search: string) => void;
  reset: () => void;
};

const initialState = {
  selectedUserId: null,
  search: "",
};

export const useUserStore = create<UserStore>((set) => ({
  ...initialState,
  select: (id) => set({ selectedUserId: id }),
  setSearch: (search) => set({ search }),
  reset: () => set(initialState),
}));
