import { create } from "zustand";
import { persist } from "zustand/middleware";

interface SignupCredentials {
  email: string;
  password: string;
  fullName: string;
}

interface AuthState {
  accessToken: string | null;
  qrCode: string | null;
  signupCredentials: SignupCredentials | null;
  setAccessToken: (token: string | null) => void;
  setQrCode: (qr: string | null) => void;
  setSignupCredentials: (creds: SignupCredentials | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      qrCode: null,
      signupCredentials: null,
      setAccessToken: (token) => set({ accessToken: token }),
      setQrCode: (qr) => set({ qrCode: qr }),
      setSignupCredentials: (creds) => set({ signupCredentials: creds }),
      logout: () => set({ accessToken: null, qrCode: null, signupCredentials: null }),
    }),
    {
      name: "auth-storage",
      partialize: (state) => ({
        accessToken: state.accessToken,
        qrCode: state.qrCode,
      }),
    }
  )
);
