import { create } from 'zustand';
import api from '../services/api';

const useNotesStore = create((set, get) => ({
  notes: [],
  selectedNote: null,
  isLoading: false,
  isSaving: false,
  isGenerating: false,
  total: 0,
  filters: {
    search: '',
    tags: [],
    category: '',
    archived: false,
    sort: '-updatedAt',
  },

  setFilters: (filters) => set((s) => ({ filters: { ...s.filters, ...filters } })),

  fetchNotes: async () => {
    set({ isLoading: true });
    try {
      const { filters } = get();
      const params = {
        sort: filters.sort,
        archived: filters.archived,
      };
      if (filters.search) params.search = filters.search;
      if (filters.tags.length) params.tags = filters.tags.join(',');
      if (filters.category) params.category = filters.category;

      const { data } = await api.get('/notes', { params });
      set({ notes: data.notes, total: data.total, isLoading: false });
    } catch (err) {
      set({ isLoading: false });
      throw err;
    }
  },

  createNote: async (noteData = {}) => {
    try {
      const { data } = await api.post('/notes', {
        title: 'Untitled Note',
        content: '',
        tags: [],
        category: 'General',
        ...noteData,
      });
      set((s) => ({ notes: [data.note, ...s.notes], selectedNote: data.note }));
      return data.note;
    } catch (err) {
      throw err;
    }
  },

  fetchNote: async (id) => {
    try {
      const { data } = await api.get(`/notes/${id}`);
      set({ selectedNote: data.note });
      return data.note;
    } catch (err) {
      throw err;
    }
  },

  updateNote: async (id, updates) => {
    set({ isSaving: true });
    try {
      const { data } = await api.patch(`/notes/${id}`, updates);
      set((s) => ({
        notes: s.notes.map((n) => (n._id === id ? { ...n, ...data.note } : n)),
        selectedNote: s.selectedNote?._id === id
          ? { ...s.selectedNote, ...data.note }
          : s.selectedNote,
        isSaving: false,
      }));
      return data.note;
    } catch (err) {
      set({ isSaving: false });
      throw err;
    }
  },

  deleteNote: async (id) => {
    try {
      await api.delete(`/notes/${id}`);
      set((s) => ({
        notes: s.notes.filter((n) => n._id !== id),
        selectedNote: s.selectedNote?._id === id ? null : s.selectedNote,
      }));
    } catch (err) {
      throw err;
    }
  },

  generateSummary: async (id) => {
    set({ isGenerating: true });
    try {
      const { data } = await api.post(`/notes/${id}/generate-summary`);
      // Update the selected note with AI summary
      set((s) => ({
        selectedNote: s.selectedNote?._id === id
          ? {
              ...s.selectedNote,
              aiSummary: {
                summary: data.summary,
                actionItems: data.action_items,
                suggestedTitle: data.suggested_title,
                generatedAt: data.generated_at,
              },
            }
          : s.selectedNote,
        isGenerating: false,
      }));
      return data;
    } catch (err) {
      set({ isGenerating: false });
      throw err;
    }
  },

  shareNote: async (id) => {
    try {
      const { data } = await api.post(`/notes/${id}/share`);
      set((s) => ({
        notes: s.notes.map((n) =>
          n._id === id ? { ...n, isPublic: true, shareId: data.shareId } : n
        ),
        selectedNote: s.selectedNote?._id === id
          ? { ...s.selectedNote, isPublic: true, shareId: data.shareId }
          : s.selectedNote,
      }));
      return data;
    } catch (err) {
      throw err;
    }
  },

  unshareNote: async (id) => {
    try {
      await api.delete(`/notes/${id}/share`);
      set((s) => ({
        notes: s.notes.map((n) =>
          n._id === id ? { ...n, isPublic: false, shareId: null } : n
        ),
        selectedNote: s.selectedNote?._id === id
          ? { ...s.selectedNote, isPublic: false, shareId: null }
          : s.selectedNote,
      }));
    } catch (err) {
      throw err;
    }
  },

  setSelectedNote: (note) => set({ selectedNote: note }),
  clearSelectedNote: () => set({ selectedNote: null }),
}));

export default useNotesStore;
