import { create } from "zustand";
import { nanoid } from "nanoid";

export type ScanEntry = {
    id: string;
    content: string;
    source: "camera" | "image";
    createdAt: number;
};

type State = {
    entries: ScanEntry[];
};

type Actions = {
    add: (entry: Omit<ScanEntry, "id">) => void;
    clear: () => void;
};

export const useScanHistory = create<State & Actions>((set) => ({
    entries: [],
    add: (entry) =>
        set((state) => ({
            entries: [{ id: nanoid(), ...entry }, ...state.entries].slice(0, 50)
        })),
    clear: () => set({ entries: [] })
}));
