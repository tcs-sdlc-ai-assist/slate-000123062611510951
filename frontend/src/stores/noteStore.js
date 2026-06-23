import { create } from 'zustand';

const useNoteStore = create((set) => ({
  selectedNoteId: null,
  sidebarOpen: true,
  searchQuery: '',
  selectedTag: null,

  /**
   * Set the currently selected note ID.
   * @param {string|null} id
   */
  setSelectedNoteId: (id) => set({ selectedNoteId: id }),

  /** Toggle the sidebar open/closed state. */
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  /**
   * Set the search query string.
   * @param {string} query
   */
  setSearchQuery: (query) => set({ searchQuery: query }),

  /**
   * Set the selected tag filter.
   * @param {string|null} tag
   */
  setSelectedTag: (tag) => set({ selectedTag: tag }),
}));

export default useNoteStore;
