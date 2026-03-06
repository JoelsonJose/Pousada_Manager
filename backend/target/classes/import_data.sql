-- Import Rooms (Ensuring they exist)
INSERT INTO rooms (number, type, status, last_cleaned) VALUES ('1', 'Standard', 'Disponível', NOW()) ON CONFLICT (number) DO NOTHING;
INSERT INTO rooms (number, type, status, last_cleaned) VALUES ('4', 'Standard', 'Disponível', NOW()) ON CONFLICT (number) DO NOTHING;
INSERT INTO rooms (number, type, status, last_cleaned) VALUES ('6', 'Standard', 'Disponível', NOW()) ON CONFLICT (number) DO NOTHING;
INSERT INTO rooms (number, type, status, last_cleaned) VALUES ('11', 'Standard', 'Disponível', NOW()) ON CONFLICT (number) DO NOTHING;
INSERT INTO rooms (number, type, status, last_cleaned) VALUES ('12', 'Standard', 'Disponível', NOW()) ON CONFLICT (number) DO NOTHING;
INSERT INTO rooms (number, type, status, last_cleaned) VALUES ('13', 'Standard', 'Disponível', NOW()) ON CONFLICT (number) DO NOTHING;
INSERT INTO rooms (number, type, status, last_cleaned) VALUES ('14', 'Standard', 'Disponível', NOW()) ON CONFLICT (number) DO NOTHING;
INSERT INTO rooms (number, type, status, last_cleaned) VALUES ('15', 'Standard', 'Disponível', NOW()) ON CONFLICT (number) DO NOTHING;
INSERT INTO rooms (number, type, status, last_cleaned) VALUES ('18', 'Standard', 'Disponível', NOW()) ON CONFLICT (number) DO NOTHING;

-- Import Bookings - REMOVED MOCK DATA TO AVOID CONFUSION
