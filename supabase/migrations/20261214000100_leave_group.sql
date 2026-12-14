-- PUNTO. Salir de un grupo (con herencia automática de administración).
--
-- Reglas:
-- - Solo un integrante actual del grupo puede salir; si no pertenece, recibe P0002 (no se revela
--   si el grupo existe).
-- - Los partidos ya jugados quedan intactos en el historial del grupo.
-- - Si quien sale era el único admin, el rol pasa al integrante con cuenta más antiguo.

create function public.leave_group(p_group_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare
  v_player uuid;
  v_was_admin boolean;
begin
  perform private.require_user();
  if not public.is_group_member(p_group_id) then
    raise exception 'Grupo no encontrado' using errcode = 'P0002';
  end if;

  perform 1 from public.groups where id = p_group_id for update;
  v_player := public.my_player_id();
  v_was_admin := public.is_group_admin(p_group_id);

  delete from public.group_members
   where group_id = p_group_id and player_id = v_player;

  if v_was_admin and not exists (
    select 1 from public.group_members where group_id = p_group_id and role = 'admin'
  ) then
    update public.group_members set role = 'admin'
     where group_id = p_group_id
       and player_id = (
         select gm.player_id from public.group_members gm
           join public.players p on p.id = gm.player_id
          where gm.group_id = p_group_id and p.profile_id is not null
          order by gm.joined_at, gm.player_id limit 1);
  end if;
end;
$$;

revoke all on function public.leave_group(uuid) from public, anon;
grant execute on function public.leave_group(uuid) to authenticated;
