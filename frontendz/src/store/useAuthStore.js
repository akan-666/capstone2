import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useAuthStore = create(
  persist(
    (set) => ({
      // Tagalog Comment: State para sa kasalukuyang naka-log in na user
      user: null,

      // Tagalog Comment: State para malaman kung authenticated o naka-log in na ang user
      isAuthenticated: false,

      // Tagalog Comment: State para sa loading indicator kapag nagpoproseso ng request
      loading: false,

      // Tagalog Comment: Token para sa authentication at session validation ng user
      token: null,

      // Tagalog Comment: Role ng user tulad ng admin, student, o vet para sa route protection
      role: null,

      // Action Handler: Pagtanggap ng login credentials at pagtatala ng user session
      login: async (userData) => {
        set({ loading: true });
        try {
          // Simulate API delay parameters
          await new Promise((resolve) => setTimeout(resolve, 500));
          set({ 
            user: userData, 
            isAuthenticated: true, 
            loading: false,
            token: userData.token || 'dummy-token-session',
            role: userData.role || 'student'
          });
          return { success: true };
        } catch (error) {
          set({ loading: false });
          return { success: false, error: error.message };
        }
      },

      // Action Handler: Paglilinis ng user credentials sa local session at storage
      logout: () => {
        set({ user: null, isAuthenticated: false, token: null, role: null });
      },

      // Action Handler: Pagbabago sa kasalukuyang loading status state
      setLoading: (loading) => set({ loading }),

      // Tagalog Comment: Pagbabago o pag-update ng impormasyon ng user sa application state
      updateUser: (updatedData) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...updatedData } : null
        }));
      }
    }),
    {
      name: 'auth-storage', // Key used for localStorage
    }
  )
);

export { useAuthStore };
export default useAuthStore;
