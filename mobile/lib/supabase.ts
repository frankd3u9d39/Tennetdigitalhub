import "react-native-url-polyfill/auto";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { CONFIG } from "./config";

// Supabase client for React Native. The session (access + refresh tokens) is persisted in AsyncStorage and refreshed
// automatically, so the user stays signed in between app launches. detectSessionInUrl is off (no browser URL here).
export const supabase = createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});
