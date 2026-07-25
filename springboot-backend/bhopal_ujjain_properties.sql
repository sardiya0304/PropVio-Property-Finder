-- ============================================================
-- Bhopal & Ujjain Properties Seed Data  (propvio_db)
-- APPEND-ONLY — does NOT truncate existing data.
-- Run AFTER indore_properties.sql, or independently.
-- Usage:  mysql -u root -p propvio_db < bhopal_ujjain_properties.sql
-- ============================================================

USE propvio_db;

-- Capture current max ID so images/amenities reference the right rows
SET @base = (SELECT IFNULL(MAX(id), 0) FROM properties);

-- ── Main property rows ────────────────────────────────────────────────────────

INSERT INTO properties
  (title, type, availability, location, price, beds, baths, sqft,
   description, phone, google_map_link,
   status, posted_by, rejection_reason, expires_at, created_at, updated_at)
VALUES

-- ════════════════════════════════
--  BHOPAL  (6 properties)
-- ════════════════════════════════

-- B1  Arera Colony – 3 BHK Flat for Sale
('3 BHK Premium Flat in Arera Colony',
 'flat', 'buy',
 '42-C, Zone-1, Arera Colony, Bhopal, Madhya Pradesh 462016',
 8500000, 3, 3, 1550,
 'Elegant 3 BHK flat in Arera Colony, Bhopal''s most prestigious residential address. Italian marble floors, large balconies, modular kitchen with chimney, and stunning lake views. The complex offers a rooftop terrace, 24/7 security, and lush landscaped gardens. Minutes from DB City Mall, Habibganj Railway Station, and leading schools.',
 '+91 98112 34567',
 'https://www.google.com/maps/@23.2144,77.4350,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- B2  Kolar Road – 2 BHK Flat for Rent
('2 BHK Flat for Rent on Kolar Road',
 'flat', 'rent',
 'B-503, Shreeji Apartments, Kolar Road, Bhopal, Madhya Pradesh 462042',
 13500, 2, 2, 1020,
 'Well-maintained 2 BHK flat on fast-developing Kolar Road. Semi-furnished with modular kitchen, 2 ACs, and covered parking. Gated complex with 24/7 security and CCTV. Excellent connectivity to AIIMS Bhopal, Hoshangabad Road, and Bhopal airport. Ideal for IT professionals and families.',
 '+91 93456 12345',
 'https://www.google.com/maps/@23.1733,77.4750,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- B3  Shyamla Hills – 4 BHK Luxury Villa for Sale
('4 BHK Luxury Villa in Shyamla Hills',
 'villa', 'buy',
 '8, Shyamla Hills Road, Near Van Vihar, Bhopal, Madhya Pradesh 462002',
 22000000, 4, 4, 3800,
 'Ultra-premium 4 BHK villa set in the serene Shyamla Hills overlooking the Upper Lake. Features a private swimming pool, landscaped garden, home theatre, Italian marble throughout, and a rooftop observatory deck. Located in Bhopal''s most exclusive neighbourhood, minutes from Raj Bhavan and Van Vihar National Park.',
 '+91 90000 11122',
 'https://www.google.com/maps/@23.2285,77.4000,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- B4  MP Nagar – 2 BHK Flat for Sale
('Spacious 2 BHK in MP Nagar Zone-II',
 'flat', 'buy',
 'D-104, Silver Oak Residency, MP Nagar Zone-II, Bhopal, Madhya Pradesh 462011',
 5500000, 2, 2, 1080,
 'Smartly designed 2 BHK in Bhopal''s commercial and residential hub, MP Nagar. Premium vitrified tiles, open kitchen, power backup, and a modern clubhouse. Walking distance from banks, hospitals, shopping centres, and the Bhopal Municipal Corporation offices. High rental demand — great investment.',
 '+91 77011 99887',
 'https://www.google.com/maps/@23.2340,77.4355,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- B5  Hoshangabad Road – 1 BHK for Rent
('Cozy 1 BHK near Hoshangabad Road',
 'flat', 'rent',
 'A-12, Tulsi Apartments, Hoshangabad Road, Bhopal, Madhya Pradesh 462026',
 8000, 1, 1, 620,
 'Affordable and well-ventilated 1 BHK on the growing Hoshangabad Road corridor. Ideal for working professionals and students at nearby Maulana Azad National Institute of Technology (MANIT). Semi-furnished with built-in wardrobes, modern bathroom fixtures, and parking. Close to hospitals, schools, and bus stops.',
 '+91 85500 67890',
 'https://www.google.com/maps/@23.1968,77.4567,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- B6  E-7 Shahpura – 3 BHK House for Sale
('3 BHK Independent House in E-7 Shahpura',
 'house', 'buy',
 '15, E-7, Shahpura, Bhopal, Madhya Pradesh 462039',
 7500000, 3, 3, 2200,
 'Charming 3 BHK independent house in the well-planned E-7 Shahpura locality. Ground + First floor, 150 sqyd plot, paved driveway, terrace, and private garden. Quiet residential neighbourhood with tree-lined streets. 10 minutes from DB City Mall, Bansal Hospital, and TT Nagar Stadium.',
 '+91 99654 32100',
 'https://www.google.com/maps/@23.1944,77.4789,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- ════════════════════════════════
--  UJJAIN  (5 properties)
-- ════════════════════════════════

-- U1  Near Mahakaleshwar – 2 BHK for Sale
('2 BHK Flat near Mahakaleshwar Temple',
 'flat', 'buy',
 '7, Mahakal Marg, Near Mahakaleshwar Temple, Ujjain, Madhya Pradesh 456010',
 4500000, 2, 2, 980,
 'Rare opportunity to own a 2 BHK flat within walking distance of the sacred Mahakaleshwar Jyotirlinga. Beautiful temple and ghaat views from the balcony. Well-ventilated rooms, granite kitchen, and 24/7 water supply. Ideal for devotees, spiritual retreats, or as a high-demand short-stay rental during Kumbh and Simhastha periods.',
 '+91 94001 22334',
 'https://www.google.com/maps/@23.1828,75.7681,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- U2  Nanakheda – 3 BHK for Rent
('3 BHK Spacious Flat in Nanakheda',
 'flat', 'rent',
 '201, Krishna Residency, Nanakheda, Ujjain, Madhya Pradesh 456010',
 15000, 3, 2, 1350,
 'Generously sized 3 BHK flat in Nanakheda, one of Ujjain''s most sought-after residential areas. Semi-furnished with modular kitchen, 2 ACs, and premium fittings. Complex has a children''s play area, covered parking, and security. Very close to Ujjain Engineering College, Vikram University, and the Kalidas Academy.',
 '+91 98222 55667',
 'https://www.google.com/maps/@23.1755,75.7816,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- U3  Madhav Nagar – 4 BHK House for Sale
('4 BHK Corner House in Madhav Nagar',
 'house', 'buy',
 '33, Madhav Nagar, Ujjain, Madhya Pradesh 456001',
 6000000, 4, 3, 2600,
 'Solid 4 BHK corner house on a 200 sqyd plot in peaceful Madhav Nagar. Wide 30-foot road on two sides, large garden, rooftop, and two-car covered parking. The house features teakwood doors, anti-skid tiles, and a spacious kitchen. Close to District Court, railway station, and major banks. Clear title, RERA-registered.',
 '+91 91234 09876',
 'https://www.google.com/maps/@23.1890,75.7500,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- U4  Freeganj – Prime Commercial Space for Rent
('Prime Commercial Shop in Freeganj Market',
 'commercial', 'rent',
 'Ground Floor, 12-A, Freeganj Main Road, Ujjain, Madhya Pradesh 456010',
 25000, 0, 1, 900,
 'Highly visible ground-floor commercial space in Freeganj, Ujjain''s busiest market and pilgrimage hub. Suitable for jewellery, electronics, garments, pharmacy, or restaurant. 8-metre road-facing frontage, 3-phase power connection, and abundant footfall from pilgrims and local shoppers year-round. Adjacent to the main bus stand.',
 '+91 87654 00112',
 'https://www.google.com/maps/@23.1800,75.7762,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- U5  Dewas Road – 2 BHK Flat for Sale (Budget)
('Affordable 2 BHK on Dewas Road',
 'flat', 'buy',
 'C-302, Rashi Apartments, Dewas Naka, Ujjain, Madhya Pradesh 456010',
 3500000, 2, 1, 870,
 'Value-for-money 2 BHK flat on the developing Dewas Road stretch. East-facing, good natural light, ceramic tile flooring, and open kitchen. Society features 24/7 water supply, backup power, and security guard. 15 minutes from Mahakaleshwar Temple and 5 minutes from Dewas Road industrial zone. Excellent first-home or investment buy.',
 '+91 76543 89012',
 'https://www.google.com/maps/@23.1650,75.7830,17z',
 'active', NULL, '', NULL, NOW(), NOW());

-- ── Images ────────────────────────────────────────────────────────────────────

INSERT INTO property_images (property_id, image_url) VALUES

-- B1 Arera Colony 3 BHK
(@base + 1, 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'),
(@base + 1, 'https://images.unsplash.com/photo-1560184897-ae75f418493e?w=800'),
(@base + 1, 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb3?w=800'),

-- B2 Kolar Road 2 BHK
(@base + 2, 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'),
(@base + 2, 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800'),
(@base + 2, 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800'),

-- B3 Shyamla Hills Villa
(@base + 3, 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800'),
(@base + 3, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'),
(@base + 3, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800'),
(@base + 3, 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800'),

-- B4 MP Nagar 2 BHK
(@base + 4, 'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=800'),
(@base + 4, 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'),
(@base + 4, 'https://images.unsplash.com/photo-1565182999561-18d7dc61c393?w=800'),

-- B5 Hoshangabad Road 1 BHK
(@base + 5, 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800'),
(@base + 5, 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'),

-- B6 E-7 Shahpura House
(@base + 6, 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800'),
(@base + 6, 'https://images.unsplash.com/photo-1560185008-b033106af5c3?w=800'),
(@base + 6, 'https://images.unsplash.com/photo-1559339352-11d035aa65de?w=800'),

-- U1 Mahakaleshwar 2 BHK
(@base + 7, 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800'),
(@base + 7, 'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=800'),
(@base + 7, 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800'),

-- U2 Nanakheda 3 BHK
(@base + 8, 'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=800'),
(@base + 8, 'https://images.unsplash.com/photo-1560448205-4d9b3e6bb6db?w=800'),
(@base + 8, 'https://images.unsplash.com/photo-1556020685-ae41abfc9365?w=800'),

-- U3 Madhav Nagar House
(@base + 9, 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800'),
(@base + 9, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'),
(@base + 9, 'https://images.unsplash.com/photo-1523217582562-09d0def993a6?w=800'),

-- U4 Freeganj Commercial
(@base + 10, 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'),
(@base + 10, 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800'),

-- U5 Dewas Road 2 BHK
(@base + 11, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'),
(@base + 11, 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?w=800');

-- ── Amenities ─────────────────────────────────────────────────────────────────

INSERT INTO property_amenities (property_id, amenity) VALUES

-- B1 Arera Colony 3 BHK
(@base + 1, 'Parking'), (@base + 1, 'Power Backup'), (@base + 1, 'Lift'),
(@base + 1, 'Security'), (@base + 1, 'CCTV'), (@base + 1, 'Intercom'),
(@base + 1, 'Rooftop Terrace'), (@base + 1, 'Gated Community'), (@base + 1, 'Garden'),

-- B2 Kolar Road 2 BHK
(@base + 2, 'Parking'), (@base + 2, 'Lift'), (@base + 2, 'Security'),
(@base + 2, 'CCTV'), (@base + 2, 'Power Backup'), (@base + 2, 'Children Play Area'),

-- B3 Shyamla Hills Villa
(@base + 3, 'Swimming Pool'), (@base + 3, 'Garden'), (@base + 3, 'Security'),
(@base + 3, 'CCTV'), (@base + 3, 'Power Backup'), (@base + 3, 'Parking'),
(@base + 3, 'Home Theatre'), (@base + 3, 'Club House'), (@base + 3, 'Gated Community'),
(@base + 3, 'Rainwater Harvesting'), (@base + 3, 'Gym'),

-- B4 MP Nagar 2 BHK
(@base + 4, 'Parking'), (@base + 4, 'Lift'), (@base + 4, 'Security'),
(@base + 4, 'CCTV'), (@base + 4, 'Power Backup'), (@base + 4, 'Club House'),
(@base + 4, 'Gym'), (@base + 4, 'Children Play Area'),

-- B5 Hoshangabad Road 1 BHK
(@base + 5, 'Parking'), (@base + 5, 'Security'), (@base + 5, 'Power Backup'),

-- B6 E-7 Shahpura House
(@base + 6, 'Parking'), (@base + 6, 'Garden'), (@base + 6, 'Security'),
(@base + 6, 'CCTV'), (@base + 6, 'Power Backup'), (@base + 6, 'Rooftop Terrace'),
(@base + 6, 'Rainwater Harvesting'),

-- U1 Mahakaleshwar 2 BHK
(@base + 7, 'Parking'), (@base + 7, 'Security'), (@base + 7, 'Power Backup'),
(@base + 7, 'CCTV'), (@base + 7, 'Lift'), (@base + 7, 'Intercom'),

-- U2 Nanakheda 3 BHK
(@base + 8, 'Parking'), (@base + 8, 'Lift'), (@base + 8, 'Security'),
(@base + 8, 'CCTV'), (@base + 8, 'Power Backup'), (@base + 8, 'Children Play Area'),
(@base + 8, 'Gated Community'), (@base + 8, 'Intercom'),

-- U3 Madhav Nagar House
(@base + 9, 'Parking'), (@base + 9, 'Garden'), (@base + 9, 'Security'),
(@base + 9, 'CCTV'), (@base + 9, 'Power Backup'), (@base + 9, 'Rainwater Harvesting'),
(@base + 9, 'Rooftop Terrace'),

-- U4 Freeganj Commercial
(@base + 10, 'Parking'), (@base + 10, 'CCTV'), (@base + 10, 'Power Backup'),
(@base + 10, 'Security'),

-- U5 Dewas Road 2 BHK
(@base + 11, 'Parking'), (@base + 11, 'Security'), (@base + 11, 'Power Backup'),
(@base + 11, 'CCTV');

-- ── Verify inserted rows ──────────────────────────────────────────────────────

SELECT id, LEFT(title, 50) AS title, type, availability,
       CONCAT('₹', FORMAT(price, 0)) AS price, beds, baths, status
FROM   properties
WHERE  id > @base
ORDER  BY id;

SELECT p.id,
       COUNT(DISTINCT pi.image_url) AS images,
       COUNT(DISTINCT pa.amenity)   AS amenities
FROM   properties p
LEFT   JOIN property_images    pi ON pi.property_id = p.id
LEFT   JOIN property_amenities pa ON pa.property_id = p.id
WHERE  p.id > @base
GROUP  BY p.id
ORDER  BY p.id;
