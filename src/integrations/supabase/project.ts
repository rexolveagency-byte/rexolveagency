export const SUPABASE_PROJECT_URL = 'https://bvwfkpehdacoauhexaaz.supabase.co';

export function assertSupabaseProjectUrl(value: string): void {
  const configuredUrl = new URL(value);
  if (
    configuredUrl.origin !== SUPABASE_PROJECT_URL ||
    configuredUrl.pathname !== '/' ||
    configuredUrl.search ||
    configuredUrl.hash
  ) {
    throw new Error('Supabase URL must point to the configured production project.');
  }
}
