
import {api, isDemoMode} from "./api";
import {auth} from "../config/firebase";
import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from "firebase/auth";
import type {User} from "../types/auth.types";

interface AuthResponse {
  success: boolean;
  message?: string;
  user: {
    _id?: string;
    id?: string;
    name: string;
    email: string;
    role: User["role"];
  };
}

const normalizeUser = (raw: AuthResponse["user"]): User => ({
  id: String(raw._id ?? raw.id),
  name: raw.name,
  email: raw.email,
  role: raw.role,
});

export const authService = {
async login(email: string, password: string): Promise<User> {
  if (isDemoMode) {
    throw new Error(
      "Demo mode is enabled. Disable it to use backend authentication."
    );
  }

  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );

  const idToken = await credential.user.getIdToken();

  try {
    const response = await api.post<AuthResponse>(
      "/auth/firebase-login",
      { idToken }
    );

    return normalizeUser(response.data.user);
  } catch (error) {
    await signOut(auth);
    throw error;
  }
},
  

  async me(): Promise<User> {
    const response = await api.get<AuthResponse>("/auth/me");
    return normalizeUser(response.data.user);
  },

  async logout(): Promise<void> {
    try {
      await api.post("/auth/logout");
    } finally {
      await signOut(auth);
    }
  },

async register(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<User> {
  if (isDemoMode) {
    throw new Error("Demo mode is enabled.");
  }

  const credential = await createUserWithEmailAndPassword(
    auth,
    payload.email.trim(),
    payload.password
  );

  try {
    await updateProfile(credential.user, {
      displayName: payload.name.trim(),
    });

    const idToken = await credential.user.getIdToken();

    const response = await api.post<AuthResponse>(
      "/auth/firebase-register",
      {
        idToken,
        name: payload.name.trim(),
      }
    );

    return normalizeUser(response.data.user);
  } catch (error) {
    await signOut(auth);
    throw error;
  }
},

  async list() {
    if (isDemoMode) return [];

    const response = await api.get("/auth");
    return response.data;
  },

  async create(payload: unknown) {
    if (isDemoMode) return { demo: true, payload };

    const response = await api.post("/auth", payload);
    return response.data;
  },
};
