import { create } from "zustand";
import { DEFAULT_SPACE, type SpaceId } from "@/lib/spaces";

interface SpaceState {
  activeSpace: SpaceId;
  setActiveSpace: (id: SpaceId) => void;
}

export const useSpaceStore = create<SpaceState>((set) => ({
  activeSpace: DEFAULT_SPACE,
  setActiveSpace: (id) => set({ activeSpace: id }),
}));
