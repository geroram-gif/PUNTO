-- PUNTO. Baja de cuenta inmediata desde la app (App Store 5.1.1(v)).
--
-- Antes la baja era un pedido (`request_account_deletion`) que procesaba una persona con
-- service_role. Ahora la persona usuaria la completa sola, al instante:
-- - Marca el pedido y ejecuta `process_account_deletion` con la misma lógica de siempre: el
--   jugador queda como «Ex jugador», sus partidos siguen en el historial de cada grupo, la
--   administración pasa a otro integrante y se borra la cuenta de auth (el perfil cae en cascada).
-- - Solo borra la cuenta de quien llama: no recibe parámetros.
-- - `request_account_deletion` y `process_account_deletion` se mantienen para las builds anteriores.

create function public.delete_my_account() returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_uid uuid := private.require_user();
begin
  perform public.request_account_deletion();
  perform public.process_account_deletion(v_uid);
end;
$$;

grant execute on function public.delete_my_account() to authenticated;
