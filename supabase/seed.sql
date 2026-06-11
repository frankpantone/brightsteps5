-- BrightSteps mock resource seed data (fictional facilities for MVP demo).
-- New York and Florida coverage across detox, inpatient, outpatient, MAT,
-- meetings, and crisis centers, with Medicaid / private / low-cost options.

insert into public.resources
  (name, type, address, city, state, zip_code, phone, website,
   accepts_medicaid, accepts_medicare, accepts_private_insurance, low_cost, notes)
values
  -- New York
  ('Hudson Gateway Detox Center', 'detox',
   '214 Riverside Dr', 'New York', 'NY', '10025',
   '(212) 555-0142', 'https://example.org/hudson-gateway',
   true, true, true, false,
   'Medically supervised detox with 24/7 nursing. Average stay 5–7 days. Intake available same day when beds are open.'),

  ('Brightwater Recovery Residence', 'inpatient',
   '88 Meadow Lane', 'White Plains', 'NY', '10601',
   '(914) 555-0188', 'https://example.org/brightwater',
   false, false, true, false,
   '30–90 day residential program. Private rooms, family weekends, dual-diagnosis support. Private insurance and self-pay.'),

  ('Five Boroughs Outpatient Program', 'outpatient',
   '450 Fulton St, Suite 300', 'Brooklyn', 'NY', '11201',
   '(718) 555-0119', 'https://example.org/five-boroughs',
   true, true, true, true,
   'Evening IOP tracks for working adults. Sliding-scale fees. Subway accessible (A/C/F at Jay St).'),

  ('Harlem Bridge MAT Clinic', 'mat',
   '2090 Adam Clayton Powell Jr Blvd', 'New York', 'NY', '10027',
   '(212) 555-0173', 'https://example.org/harlem-bridge',
   true, true, false, true,
   'Buprenorphine and methadone programs with same-week starts. Walk-in assessments Mon–Fri mornings.'),

  ('Steps Together — Midtown Meetings', 'meeting',
   '358 W 44th St (community hall)', 'New York', 'NY', '10036',
   '(212) 555-0102', 'https://example.org/steps-together',
   false, false, false, true,
   'Peer support meetings daily at 7am, noon, and 7pm. Open meetings welcome newcomers and family members. Free.'),

  ('Empire State Crisis Stabilization Center', 'crisis',
   '1 Support Plaza', 'Albany', 'NY', '12207',
   '(518) 555-0911', 'https://example.org/empire-crisis',
   true, true, true, true,
   '24/7 walk-in crisis center. No one turned away. Call 988 for immediate phone support.'),

  -- Florida
  ('Gulf Coast Detox & Stabilization', 'detox',
   '7740 Palm Pkwy', 'Tampa', 'FL', '33607',
   '(813) 555-0156', 'https://example.org/gulf-coast-detox',
   true, false, true, false,
   'Medical detox for alcohol, opioids, and benzodiazepines. Accepts Medicaid managed-care plans.'),

  ('Sunrise Shores Residential Treatment', 'inpatient',
   '1200 Ocean View Rd', 'Delray Beach', 'FL', '33483',
   '(561) 555-0134', 'https://example.org/sunrise-shores',
   false, false, true, false,
   '45-day residential program with trauma-informed care and aftercare planning. Most private PPO plans accepted.'),

  ('Orlando Pathways Outpatient Center', 'outpatient',
   '3301 Colonial Dr, Suite 12', 'Orlando', 'FL', '32803',
   '(407) 555-0167', 'https://example.org/orlando-pathways',
   true, true, true, true,
   'Day and evening outpatient tracks, telehealth options, and case management. Sliding scale available.'),

  ('Miami Anchor MAT & Wellness', 'mat',
   '901 SW 8th St', 'Miami', 'FL', '33130',
   '(305) 555-0190', 'https://example.org/miami-anchor',
   true, false, true, false,
   'Medication-assisted treatment with bilingual (English/Spanish) counselors. Same-week intake.'),

  ('New Horizons Recovery Meetings', 'meeting',
   '215 Lakeview Ave (community center)', 'Jacksonville', 'FL', '32204',
   '(904) 555-0128', 'https://example.org/new-horizons',
   false, false, false, true,
   'Nightly peer support meetings at 6:30pm, plus Saturday family group. Free and open to all.'),

  ('Suncoast 24/7 Crisis Response Center', 'crisis',
   '500 Harbor Blvd', 'St. Petersburg', 'FL', '33701',
   '(727) 555-0911', 'https://example.org/suncoast-crisis',
   true, true, true, true,
   'Walk-in crisis stabilization, overdose follow-up care, and warm handoffs to treatment. No cost for crisis services.');
