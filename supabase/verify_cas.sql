-- Run in Supabase SQL Editor as postgres. All fixture changes are rolled back.
begin;
do $$
declare a uuid; b uuid; rid uuid:=gen_random_uuid(); rev timestamptz; n integer;
begin
 select id into a from auth.users order by id limit 1;
 select id into b from auth.users where id<>a order by id limit 1;
 if a is null or b is null then raise exception 'Two existing test users required'; end if;
 perform set_config('request.jwt.claim.sub',a::text,true);
 execute 'set local role authenticated';
 select updated_at into rev from public.aurora_write(rid,'note','{"title":"CAS fixture"}'::jsonb,null,null);
 if rev is null then raise exception 'Insert failed'; end if;
 select count(*) into n from public.aurora_write(rid,'note','{}'::jsonb,null,null);
 if n<>0 then raise exception 'Duplicate insert accepted'; end if;
 select count(*) into n from public.aurora_write(rid,'note','{}'::jsonb,null,rev-interval '1 second');
 if n<>0 then raise exception 'Stale revision accepted'; end if;
 select count(*) into n from public.aurora_write(rid,'note','{"title":"Updated fixture"}'::jsonb,null,rev);
 if n<>1 then raise exception 'Valid update rejected'; end if;
 perform set_config('request.jwt.claim.sub',b::text,true);
 select count(*) into n from public.aurora_records where id=rid;
 if n<>0 then raise exception 'Cross-account read exposed'; end if;
 select count(*) into n from public.aurora_write(rid,'note','{}'::jsonb,null,rev);
 if n<>0 then raise exception 'Cross-account update accepted'; end if;
 execute 'reset role';
 raise notice 'PASS: insert, duplicate, stale revision, valid update, cross-account isolation';
end $$;
rollback;
