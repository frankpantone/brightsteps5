-- Prevent duplicate facilities across imports (SAMHSA re-imports are idempotent).
alter table public.resources
  add constraint resources_name_city_state_key unique (name, city, state);
