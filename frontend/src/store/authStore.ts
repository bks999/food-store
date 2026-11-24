import { create } from "zustand";
import { persist } from "zustand/middleware";
import * as authApi from "../features/auth/api/auth";
import type { LoginData } from "../features/auth/types";
import type { Usuario } from "../features/usuarios/types";

interface AuthState {
    usuario: Usuario | null;
    cargando: boolean;
    login: (datos: LoginData) => Promise<void>;
    logout: () => Promise<void>;
    checkSession: () => Promise<void>;
    limpiarSesion: () => void;
}

export const useAuthStore = create<AuthState>()(
    persist(
        (set) => ({
            usuario: null,
            cargando: true,

            login: async (datos) => {
                await authApi.login(datos);
                const usuario = await authApi.getMe();
                set({ usuario });
            },

            logout: async () => {
                try {
                    await authApi.logout();
                } finally {
                    set({ usuario: null });
                }
            },

            checkSession: async () => {
                set({ cargando: true });
                try {
                    const usuario = await authApi.getMe();
                    set({ usuario });
                } catch {
                    set({ usuario: null });
                } finally {
                    set({ cargando: false });
                }
            },

            limpiarSesion: () => set({ usuario: null }),
        }),
        {
            name: "foodstore-auth",
            partialize: (state) => ({ usuario: state.usuario }),
        },
    ),
);