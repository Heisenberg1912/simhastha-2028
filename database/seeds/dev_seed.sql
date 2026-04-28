-- Seed data for Simhastha 2028 development environment

-- ─── GHATS ───
INSERT INTO ghats (id, name, name_hindi, location, capacity, area_sqm, is_amrit_snan_ghat) VALUES
  ('ram_ghat',          'Ram Ghat',          'राम घाट',          ST_GeogFromText('POINT(75.7682 23.1825)'),  50000, 8000.0, TRUE),
  ('triveni_ghat',      'Triveni Ghat',      'त्रिवेणी घाट',      ST_GeogFromText('POINT(75.7691 23.1841)'),  30000, 5500.0, TRUE),
  ('mangalnath_ghat',   'Mangalnath Ghat',   'मंगलनाथ घाट',      ST_GeogFromText('POINT(75.7615 23.1868)'),  25000, 4500.0, FALSE),
  ('datta_akhara_ghat', 'Datta Akhara Ghat', 'दत्त अखाड़ा घाट',  ST_GeogFromText('POINT(75.7734 23.1812)'),  20000, 3800.0, FALSE),
  ('bhukhi_mata_ghat',  'Bhukhi Mata Ghat',  'भूखी माता घाट',    ST_GeogFromText('POINT(75.7705 23.1800)'),  18000, 3200.0, FALSE);

-- ─── MEDICAL CAMPS ───
INSERT INTO medical_camps (id, name, name_hindi, location, capacity, services, is_24x7, contact_phone, status) VALUES
  ('camp_4',  'Sector 4 Medical Camp',  'सेक्टर 4 चिकित्सा शिविर', ST_GeogFromText('POINT(75.7700 23.1830)'),
    50, ARRAY['first_aid','ors','fever','minor_injury'], TRUE, '+911077', 'open'),
  ('camp_7b', 'Sector 7B Medical Camp', 'सेक्टर 7बी चिकित्सा शिविर', ST_GeogFromText('POINT(75.7670 23.1850)'),
    80, ARRAY['first_aid','ors','fever','cardiac'], TRUE, '+911077', 'open'),
  ('camp_12', 'Sector 12 Medical Camp', 'सेक्टर 12 चिकित्सा शिविर', ST_GeogFromText('POINT(75.7750 23.1815)'),
    40, ARRAY['first_aid','ors'], FALSE, '+911077', 'busy');

-- ─── ACCOMMODATIONS ───
INSERT INTO accommodations (id, type, name, name_hindi, location, capacity, available, price_per_night) VALUES
  ('tent_a1',  'tent',        'Tent City Sector 4',     'टेंट सिटी सेक्टर 4',  ST_GeogFromText('POINT(75.7700 23.1830)'), 5000, 1200, 500),
  ('dharm_b1', 'dharamshala', 'Akhada Dharamshala',     'अखाड़ा धर्मशाला',     ST_GeogFromText('POINT(75.7720 23.1810)'),  800,   60, 200),
  ('hotel_c1', 'hotel',       'Madhav Heritage Hotel',  'माधव हेरिटेज होटल',  ST_GeogFromText('POINT(75.7780 23.1880)'),  100,    8, 3500);

-- ─── SHUTTLES ───
INSERT INTO shuttles (id, route_name, current_location, next_stop, eta_minutes, occupancy_pct, capacity) VALUES
  ('SH001', 'Zone 3 → Ram Ghat',     ST_GeogFromText('POINT(75.7700 23.1820)'), 'Stop A4', 3, 65, 50),
  ('SH002', 'Zone 1 → Triveni Ghat', ST_GeogFromText('POINT(75.7680 23.1840)'), 'Stop B2', 7, 40, 50),
  ('SH003', 'Parking → Mangalnath',  ST_GeogFromText('POINT(75.7650 23.1860)'), 'Stop C1', 5, 80, 50);
