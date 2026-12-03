import { createClient } from '@supabase/supabase-js';

// Sin valores de respaldo: la dirección y la llave salen solo del entorno.
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_ANON_KEY en el entorno.');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Cliente con permisos de servidor. La llave pública no puede escribir ni leer pedidos
 * o pagos, así que sin SUPABASE_SERVICE_ROLE_KEY se falla en lugar de usarla.
 */
export const getServiceSupabase = () => {
  if (typeof window !== 'undefined') throw new Error('getServiceSupabase es solo para el servidor.');
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!serviceKey) throw new Error('Falta SUPABASE_SERVICE_ROLE_KEY en el servidor.');
  return createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
};
