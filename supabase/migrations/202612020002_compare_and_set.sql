begin;
create function public.aurora_write(
 p_id uuid, p_kind text, p_payload jsonb,
 p_deleted_at timestamptz, p_expected_revision timestamptz
) returns setof public.aurora_records
language plpgsql security invoker set search_path = ''
as $$
declare v_user uuid := auth.uid();
begin
 if v_user is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_expected_revision is null then
  return query insert into public.aurora_records(user_id,id,kind,payload,deleted_at)
  values(v_user,p_id,p_kind,p_payload,p_deleted_at)
  on conflict(user_id,id) do nothing returning *;
 else
  return query update public.aurora_records
  set kind=p_kind,payload=p_payload,deleted_at=p_deleted_at
  where user_id=v_user and id=p_id and updated_at=p_expected_revision
  returning *;
 end if;
end;
$$;
revoke all on function public.aurora_write(uuid,text,jsonb,timestamptz,timestamptz) from public,anon,authenticated;
grant execute on function public.aurora_write(uuid,text,jsonb,timestamptz,timestamptz) to authenticated;
commit;
-- Empty result means conflict; client must retain pending mutation.
-- Existing direct table grants remain; this RPC is the intended client write path.
