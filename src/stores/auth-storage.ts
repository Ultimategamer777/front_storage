import { defineStore } from 'pinia';

export interface Usuario {
  id:     number;
  email:  string;
  role:   'admin' | 'isp';
  bucket: string; // solo role isp
}

interface AuthStorageState {
  token:    string;
  user:     Usuario | null;
  modeDark: boolean;
  drawer:   boolean;
}

export const useAuthStorageStore = defineStore(`auth/storage/${ import.meta.env.VITE_COMPANY_NAME || 'default' }`, {
  state: (): AuthStorageState => ({
    token: '',
    user: null,
    modeDark: false,
    drawer: false,
  }),
  persist: {
    storage: localStorage,
  },
  getters: {
    esAdmin: (state) => state.user?.role === 'admin',
  },
  actions: {
    setSesion(token: string, user: Usuario) {
      this.token = token;
      this.user = user;
    },
    setModeDark(mode: boolean) {
      this.modeDark = mode;
    },
    resetValues() {
      this.token = '';
      this.user = null;
    },
  },
});
