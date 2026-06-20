import { supabase } from "./supabaseClient";

const KEYS = {
  CURRENT_USER: 'exampro_current_user',
};

export const Storage = {
  getExams: async () => {
    try {
      const { data, error } = await supabase.from('exams').select('*').order('created_at', { ascending: false });
      if (error) throw error;
      return data || [];
    } catch (e) {
      console.error("Storage Error: Failed to fetch exams", e);
      return [];
    }
  },
  saveExam: async (exam) => {
    try {
      const { error } = await supabase.from('exams').insert([exam]);
      if (error) throw error;
    } catch (e) {
      console.error("Storage Error: Failed to save exam", e);
    }
  },
  updateExam: async (id, updates) => {
    try {
      const { error } = await supabase.from('exams').update(updates).eq('id', id);
      if (error) throw error;
    } catch (e) {
      console.error("Storage Error: Failed to update exam", e);
    }
  },
  deleteExam: async (id) => {
    try {
      const { error } = await supabase.from('exams').delete().eq('id', id);
      if (error) throw error;
    } catch (e) {
      console.error("Storage Error: Failed to delete exam", e);
    }
  },
  getAttempts: async (examId) => {
    try {
      let query = supabase.from('attempts').select('*');
      if (examId) query = query.eq('examId', examId);
      const { data, error } = await query;
      if (error) throw error;
      return data || [];
    } catch (e) {
      console.error("Storage Error: Failed to fetch attempts", e);
      return [];
    }
  },
  saveAttempt: async (attempt) => {
    try {
      const { error } = await supabase.from('attempts').insert([attempt]);
      if (error) throw error;
    } catch (e) {
      console.error("Storage Error: Failed to save attempt", e);
    }
  },
  updateAttempt: async (id, updates) => {
    try {
      const { error } = await supabase.from('attempts').update(updates).eq('id', id);
      if (error) throw error;
    } catch (e) {
      console.error("Storage Error: Failed to update attempt", e);
    }
  },
  
  // Keep current user in localStorage since it's device-specific session
  getCurrentUser: () => {
    try {
      const data = localStorage.getItem(KEYS.CURRENT_USER);
      return data ? JSON.parse(data) : null;
    } catch (e) {
      return null;
    }
  },
  setCurrentUser: (user) => {
    if (user) {
      localStorage.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.CURRENT_USER);
    }
  },
  clearAll: () => {
    localStorage.clear();
    window.location.reload();
  }
};
