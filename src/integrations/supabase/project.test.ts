import { describe, expect, it } from 'vitest';
import { assertSupabaseProjectUrl } from './project';

describe('assertSupabaseProjectUrl', () => {
  it('accepts the configured Supabase project URL', () => {
    expect(() => assertSupabaseProjectUrl('https://bvwfkpehdacoauhexaaz.supabase.co/')).not.toThrow();
  });

  it('rejects a URL for a different Supabase project', () => {
    expect(() => assertSupabaseProjectUrl('https://other-project.supabase.co')).toThrow(
      'Supabase URL must point to the configured production project.',
    );
  });
});
