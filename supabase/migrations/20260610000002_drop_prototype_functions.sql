-- Remove leftover functions/views from the earlier prototype. Several were
-- SECURITY DEFINER and executable by anon (e.g. bulk_import_resources), which
-- would bypass RLS on the new tables. BrightSteps does not use any of these.

drop view if exists public.resource_performance_stats cascade;

do $$
declare
  fn record;
begin
  for fn in
    select p.oid::regprocedure as signature
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'public'
      and p.proname in (
        'analyze_resource_performance',
        'bulk_import_resources',
        'get_checkin_streak',
        'get_donation_stats',
        'get_mood_trends',
        'get_recent_checkins',
        'get_recent_donations',
        'get_recent_journal_entries',
        'get_resource_density',
        'get_resource_stats_by_state',
        'get_resource_type_counts',
        'get_user_checkin_stats',
        'get_user_journal_stats',
        'get_user_role',
        'handle_updated_at',
        'search_resources_by_distance',
        'search_resources_enhanced',
        'search_resources_nearby',
        'search_resources_text_and_location',
        'update_donations_timestamp',
        'update_resource_location',
        'update_search_text'
      )
  loop
    execute format('drop function %s cascade', fn.signature);
  end loop;
end;
$$;
