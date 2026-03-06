-- COMPREHENSIVE FIX for Database Schema and Data Import
-- Run this entire script in your Supabase SQL Editor to fix the schema and migrate data.

-- NULL SAFETY 
-- Temporarily drop constraints to allow data manipulation
ALTER TABLE bookings ALTER COLUMN guest_name DROP NOT NULL;
ALTER TABLE bookings ALTER COLUMN check_in DROP NOT NULL;
ALTER TABLE bookings ALTER COLUMN check_out DROP NOT NULL;
ALTER TABLE bookings ALTER COLUMN room_type DROP NOT NULL;
ALTER TABLE bookings ALTER COLUMN room_number DROP NOT NULL;
ALTER TABLE bookings ALTER COLUMN total_price DROP NOT NULL;
ALTER TABLE bookings ALTER COLUMN status DROP NOT NULL;

-- ENSURE TARGET COLUMNS EXIST
-- Hibernate might have failed to create them, so we ensure they exist here.
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS guest_name VARCHAR(255);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS check_in DATE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS check_out DATE;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS room_number VARCHAR(255);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS room_type VARCHAR(255);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS total_price NUMERIC(38,2);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS status VARCHAR(255);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS guests INTEGER;
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS source VARCHAR(255);
ALTER TABLE bookings ADD COLUMN IF NOT EXISTS created_at TIMESTAMP;

-- MIGRATION UPDATE
-- Moves data from Portuguese "Import" columns (if they exist) to the correct Java entity columns.
UPDATE bookings 
SET 
  guest_name = COALESCE(guest_name, "Reserva", 'Hóspede Desconhecido'),
  
  -- Parse Guests (pax) - extracts numbers from "Pessoas"
  guests = CASE 
    WHEN guests IS NOT NULL THEN guests
    WHEN "Pessoas" IS NOT NULL THEN CAST(REGEXP_REPLACE("Pessoas", '[^0-9]', '', 'g') AS INTEGER)
    ELSE 1 
  END,
  
  -- Map Rooms
  room_type = COALESCE(room_type, "Apartamento", 'Standard'),
  room_number = COALESCE(room_number, "Apartamento", 'N/A'),

  -- Parsing Dates (DD/MM/YYYY)
  check_in = CASE 
      WHEN check_in IS NOT NULL THEN check_in
      WHEN "Data de entrada" IS NOT NULL THEN TO_DATE("Data de entrada", 'DD/MM/YYYY')
      ELSE CURRENT_DATE 
  END,
  
  check_out = CASE 
      WHEN check_out IS NOT NULL THEN check_out
      WHEN "Data de saída" IS NOT NULL THEN TO_DATE("Data de saída", 'DD/MM/YYYY')
      ELSE CURRENT_DATE + INTERVAL '1 day'
  END,

  created_at = CASE 
      WHEN created_at IS NOT NULL THEN created_at
      WHEN "Data de criação" IS NOT NULL AND "Data de criação" != '' THEN 
          TO_TIMESTAMP("Data de criação", 'DD/MM/YYYY HH24:MI:SS')
      ELSE NOW() 
  END,

  -- SET DEFAULTS FOR REQUIRED FIELDS
  status = COALESCE(status, 'CONFIRMED'),
  
  -- Parsing Money (Remove R$, dots, swap comma to dot)
  total_price = CASE 
      WHEN total_price IS NOT NULL THEN total_price
      WHEN "Total" IS NOT NULL THEN 
        CAST(
            REPLACE(REPLACE(REPLACE("Total", 'R$', ''), '.', ''), ',', '.') 
            AS NUMERIC
        )
      ELSE 0.00
  END,
  
  source = COALESCE(source, "Agência", 'Direct')

WHERE 
    -- Only update rows that haven't been migrated or are missing critical data
    guest_name IS NULL 
    OR check_in IS NULL 
    OR status IS NULL;

-- CLEANUP & CONSTRAINTS
-- Now that data is present, re-apply NOT NULL constraints to satisfy Hibernate/Java
UPDATE bookings SET status = 'CONFIRMED' WHERE status IS NULL;
UPDATE bookings SET total_price = 0 WHERE total_price IS NULL;
UPDATE bookings SET guest_name = 'Unknown' WHERE guest_name IS NULL;
UPDATE bookings SET check_in = CURRENT_DATE WHERE check_in IS NULL;
UPDATE bookings SET check_out = CURRENT_DATE + INTERVAL '1 day' WHERE check_out IS NULL;
UPDATE bookings SET room_number = 'Unassigned' WHERE room_number IS NULL;
UPDATE bookings SET room_type = 'Standard' WHERE room_type IS NULL;

ALTER TABLE bookings ALTER COLUMN guest_name SET NOT NULL;
ALTER TABLE bookings ALTER COLUMN check_in SET NOT NULL;
ALTER TABLE bookings ALTER COLUMN check_out SET NOT NULL;
ALTER TABLE bookings ALTER COLUMN room_type SET NOT NULL;
ALTER TABLE bookings ALTER COLUMN room_number SET NOT NULL;
ALTER TABLE bookings ALTER COLUMN total_price SET NOT NULL;
ALTER TABLE bookings ALTER COLUMN status SET NOT NULL;

-- Verify
SELECT count(*) as total_bookings, count(*) filter (where status = 'CONFIRMED') as confirmed FROM bookings;
