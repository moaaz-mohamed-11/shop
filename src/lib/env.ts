const required = (key: string, value: string | undefined): string => {
  if (!value) {
    console.warn(`[env] Missing ${key}. Set it in .env (EXPO_PUBLIC_${key.replace('EXPO_PUBLIC_', '')}).`);
    return '';
  }
  return value;
};

export const env = {
  supabaseUrl: required('EXPO_PUBLIC_SUPABASE_URL', process.env.EXPO_PUBLIC_SUPABASE_URL),
  supabaseAnonKey: required('EXPO_PUBLIC_SUPABASE_ANON_KEY', process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY),
};
