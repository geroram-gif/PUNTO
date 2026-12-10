import { createRemoteApi, type RemoteApi } from '@/lib/supabase/api';
import { createAuthApi, type AuthApi } from '@/lib/supabase/auth';
import {
  createSupabase,
  envSupabase,
  isSupabaseConfigured,
  type SupabaseEnv,
} from '@/lib/supabase/client';

/**
 * Con Supabase configurado la app corre con cuentas y datos persistentes.
 * Sin configurar: en desarrollo (`__DEV__`) corre en modo demo; en producción jamás muestra
 * jugadores ficticios y marca `missingConfig` para mostrar un error claro.
 */
export interface Backend {
  remote?: RemoteApi;
  auth?: AuthApi;
  /** True solo en builds de producción sin variables de Supabase configuradas. */
  missingConfig?: boolean;
}

const defaultIsDev = () => (typeof __DEV__ === 'boolean' ? __DEV__ : true);

export function createBackend(
  env: SupabaseEnv = envSupabase(),
  isDev: boolean = defaultIsDev(),
): Backend {
  if (!isSupabaseConfigured(env)) {
    return isDev ? {} : { missingConfig: true };
  }
  const client = createSupabase(env);
  return { remote: createRemoteApi(client), auth: createAuthApi(client) };
}
