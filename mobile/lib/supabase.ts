import "react-native-url-polyfill/auto";
import { Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { createClient } from "@supabase/supabase-js";
import { CONFIG } from "./config";

// Supabase client for React Native. The session is persisted (AsyncStorage) and refreshed automatically.
// PKCE is used for OAuth (Google). On web, detectSessionInUrl lets the OAuth redirect complete itself; on native
// the GoogleButton completes it by exchanging the code from the deep-link redirect.
export const supabase = createClient(CONFIG.supabaseUrl, CONFIG.supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === "web",
    flowType: "pkce",
  },
});
