-- ============================================================
-- Indore Properties Seed Data  (propvio_db)
-- Handles @ElementCollection join tables: property_images, property_amenities
-- WARNING: Deletes ALL existing properties and appointments first.
-- Run:  mysql -u root -p propvio_db < indore_properties.sql
-- ============================================================

USE propvio_db;

SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE property_images;
TRUNCATE TABLE property_amenities;
TRUNCATE TABLE appointments;
TRUNCATE TABLE properties;
SET FOREIGN_KEY_CHECKS = 1;

ALTER TABLE properties AUTO_INCREMENT = 1;

-- ── Main property rows ────────────────────────────────────────────────────────

INSERT INTO properties
  (title, type, availability, location, price, beds, baths, sqft,
   description, phone, google_map_link,
   status, posted_by, rejection_reason, expires_at, created_at, updated_at)
VALUES

-- 1  Vijay Nagar – 3 BHK Flat for Sale
('3 BHK Luxury Flat in Vijay Nagar',
 'flat', 'buy',
 '45, Shalimar Township, Vijay Nagar, Indore, Madhya Pradesh 452010',
 7500000, 3, 2, 1450,
 'Spacious 3 BHK flat in the heart of Vijay Nagar, Indore''s most sought-after residential hub. Features Italian marble flooring, modular kitchen, and a large balcony with city views. Minutes from Treasure Island Mall, AB Road, and top schools.',
 '+91 98765 43210',
 'https://www.google.com/maps/@22.7532,75.8937,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- 2  Vaishali Nagar – 2 BHK Flat for Rent
('2 BHK Semi-Furnished Flat in Vaishali Nagar',
 'flat', 'rent',
 '12, Orbit Mall Road, Vaishali Nagar, Indore, Madhya Pradesh 452010',
 18000, 2, 2, 1050,
 'Well-maintained 2 BHK flat near Vaishali Nagar square. Semi-furnished with modular kitchen, wardrobes, and AC in master bedroom. Walking distance from Orbit Mall. Ideal for working professionals.',
 '+91 99812 34567',
 'https://www.google.com/maps/@22.7409,75.8793,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- 3  Sudama Nagar – 4 BHK Villa for Sale
('4 BHK Independent Villa in Sudama Nagar',
 'villa', 'buy',
 '7, Sudama Nagar Colony, Near Regal Chauraha, Indore, Madhya Pradesh 452009',
 18500000, 4, 4, 3200,
 'Stunning 4 BHK independent villa in the prestigious Sudama Nagar. Private garden, RCC construction, imported tiles, 4-car parking, large rooftop terrace. Prime location with excellent connectivity to Ring Road and IIM Indore.',
 '+91 93456 78901',
 'https://www.google.com/maps/@22.7195,75.8650,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- 4  Scheme 54 – 3 BHK Apartment for Sale
('Premium 3 BHK Apartment in Scheme 54',
 'flat', 'buy',
 'B-204, Royal Residency, Scheme 54, PU-4, Indore, Madhya Pradesh 452011',
 8900000, 3, 3, 1600,
 'Luxurious 3 BHK apartment in Scheme 54. Premium vitrified flooring, modular kitchen, dedicated study room. Complex features rooftop swimming pool, clubhouse, and landscaped gardens. 5 minutes from Vijay Nagar square.',
 '+91 70123 45678',
 'https://www.google.com/maps/@22.7610,75.9040,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- 5  MR-9 – 2 BHK Flat for Rent
('Modern 2 BHK Flat near MR-9 Road',
 'flat', 'rent',
 'A-302, Green Valley Apartments, MR-9, Indore, Madhya Pradesh 452012',
 15000, 2, 2, 980,
 'Contemporary 2 BHK flat on MR-9 road. Fully furnished with 2 ACs, refrigerator, washing machine, and modular kitchen. Gated complex with 24/7 security. Excellent connectivity to Super Corridor, IIT Indore, and Indore Airport.',
 '+91 80234 56789',
 'https://www.google.com/maps/@22.6841,75.8672,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- 6  Nipania – 3 BHK for Sale
('Ready-to-Move 3 BHK in Nipania',
 'flat', 'buy',
 'Tower C, Pinnacle Heights, Nipania, Indore, Madhya Pradesh 452010',
 6800000, 3, 2, 1380,
 'Ready-to-move 3 BHK in the fast-growing Nipania corridor. Near proposed Metro station, LNCT College, and IT parks. Excellent investment potential with high appreciation.',
 '+91 91234 56789',
 'https://www.google.com/maps/@22.7318,75.9210,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- 7  LIG Colony – 2 BHK for Rent (budget)
('Affordable 2 BHK in LIG Colony',
 'flat', 'rent',
 '115, LIG Colony, Near RNT Marg, Indore, Madhya Pradesh 452011',
 9500, 2, 1, 800,
 'Budget-friendly 2 BHK flat centrally located in LIG Colony. Ideal for students and young professionals. 2nd floor, natural ventilation, 24-hour water supply. Very close to MG Road, Railway Station, and Bus Stand.',
 '+91 75678 90123',
 'https://www.google.com/maps/@22.7145,75.8530,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- 8  Mahalaxmi Nagar – 4 BHK House for Sale
('4 BHK Independent House in Mahalaxmi Nagar',
 'house', 'buy',
 '23, Mahalaxmi Nagar Extension, Indore, Madhya Pradesh 452010',
 14500000, 4, 3, 2800,
 'Spacious 4 BHK independent house in peaceful Mahalaxmi Nagar. Large living room with wooden flooring, fully equipped kitchen, servant quarters, and beautiful garden. Close to Bombay Hospital and Daly College.',
 '+91 94321 09876',
 'https://www.google.com/maps/@22.7283,75.8769,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- 9  Rau – Commercial Space for Rent
('Prime Commercial Space in Rau',
 'commercial', 'rent',
 'Ground Floor, Rau Main Road, Rau, Indore, Madhya Pradesh 453331',
 35000, 0, 1, 1200,
 'Prime commercial space on Rau main road. Suitable for showroom, office, clinic, or retail. RCC construction, 3-phase power, 5-metre frontage, ample parking. Rau is a rapidly developing suburb near NH-52.',
 '+91 87654 32109',
 'https://www.google.com/maps/@22.6407,75.8443,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- 10  New Palasia – Studio for Rent
('Cozy Studio Apartment in New Palasia',
 'studio', 'rent',
 '88, Palasia Square, New Palasia, Indore, Madhya Pradesh 452001',
 11000, 1, 1, 480,
 'Fully furnished studio in vibrant New Palasia. Includes AC, bed, wardrobe, kitchenette, and dedicated parking. Walking distance from Race Course Road, restaurants, and Indore''s famous street food.',
 '+91 96543 21098',
 'https://www.google.com/maps/@22.7251,75.8826,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- 11  Rajwada – Heritage Plot for Sale
('Prime Residential Plot near Rajwada',
 'plot', 'buy',
 'Near Rajwada Chowk, Old City, Indore, Madhya Pradesh 452001',
 5500000, 0, 0, 2400,
 'Rare 2400 sqft plot in the heritage core of Indore, 500m from iconic Rajwada palace. Ideal for residential construction or boutique hotel. North-facing, 30-ft wide road. RERA-approved, clear title.',
 '+91 98900 12345',
 'https://www.google.com/maps/@22.7192,75.8584,17z',
 'active', NULL, '', NULL, NOW(), NOW()),

-- 12  Super Corridor – 2 BHK for Sale
('Future-Ready 2 BHK near Super Corridor',
 'flat', 'buy',
 'F-105, Orchid Vista, Super Corridor, Indore, Madhya Pradesh 453771',
 5200000, 2, 2, 1100,
 'Smartly designed 2 BHK near IIT Indore, TCS, Infosys, and the airport. Modern finishes, open layout, excellent rental potential. Under-construction with possession in 12 months.',
 '+91 77890 23456',
 'https://www.google.com/maps/@22.6532,75.8087,17z',
 'active', NULL, '', NULL, NOW(), NOW());

-- ── Images (property_images join table) ──────────────────────────────────────

INSERT INTO property_images (property_id, image_url) VALUES
-- 1 Vijay Nagar 3 BHK
(1, 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800'),
(1, 'https://images.unsplash.com/photo-1502005229762-cf1b2da7c5d6?w=800'),
(1, 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?w=800'),
-- 2 Vaishali Nagar 2 BHK
(2, 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'),
(2, 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=800'),
-- 3 Sudama Nagar Villa
(3, 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=800'),
(3, 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800'),
(3, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'),
-- 4 Scheme 54
(4, 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800'),
(4, 'https://images.unsplash.com/photo-1560184897-ae75f418493e?w=800'),
(4, 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb3?w=800'),
(4, 'https://images.unsplash.com/photo-1583608205776-bfd35f0d9f83?w=800'),
-- 5 MR-9
(5, 'https://images.unsplash.com/photo-1556020685-ae41abfc9365?w=800'),
(5, 'https://images.unsplash.com/photo-1484154218962-a197022b5858?w=800'),
-- 6 Nipania
(6, 'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?w=800'),
(6, 'https://images.unsplash.com/photo-1565182999561-18d7dc61c393?w=800'),
(6, 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800'),
-- 7 LIG Colony
(7, 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800'),
(7, 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=800'),
-- 8 Mahalaxmi Nagar
(8, 'https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800'),
(8, 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=800'),
(8, 'https://images.unsplash.com/photo-1570129477492-45c003edd2be?w=800'),
-- 9 Rau Commercial
(9, 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=800'),
(9, 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?w=800'),
-- 10 New Palasia Studio
(10, 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800'),
(10, 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=800'),
-- 11 Rajwada Plot
(11, 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?w=800'),
(11, 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800'),
-- 12 Super Corridor
(12, 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800'),
(12, 'https://images.unsplash.com/photo-1560185008-b033106af5c3?w=800'),
(12, 'https://images.unsplash.com/photo-1560448205-4d9b3e6bb6db?w=800');

-- ── Amenities (property_amenities join table) ─────────────────────────────────

INSERT INTO property_amenities (property_id, amenity) VALUES
-- 1 Vijay Nagar 3 BHK
(1, 'Parking'), (1, 'Power Backup'), (1, 'Lift'), (1, 'Security'), (1, 'CCTV'), (1, 'Intercom'), (1, 'Garden'), (1, 'Gated Community'),
-- 2 Vaishali Nagar 2 BHK
(2, 'Parking'), (2, 'Lift'), (2, 'Security'), (2, 'Power Backup'), (2, 'CCTV'),
-- 3 Sudama Nagar Villa
(3, 'Parking'), (3, 'Garden'), (3, 'Security'), (3, 'CCTV'), (3, 'Power Backup'), (3, 'Rainwater Harvesting'), (3, 'Gated Community'), (3, 'Club House'),
-- 4 Scheme 54
(4, 'Swimming Pool'), (4, 'Gym'), (4, 'Parking'), (4, 'Lift'), (4, 'Power Backup'), (4, 'Security'), (4, 'CCTV'), (4, 'Club House'), (4, 'Garden'), (4, 'Jogging Track'), (4, 'Children Play Area'),
-- 5 MR-9
(5, 'Parking'), (5, 'Lift'), (5, 'Security'), (5, 'Power Backup'), (5, 'Gym'), (5, 'CCTV'), (5, 'Intercom'),
-- 6 Nipania
(6, 'Parking'), (6, 'Lift'), (6, 'Security'), (6, 'CCTV'), (6, 'Power Backup'), (6, 'Children Play Area'), (6, 'Jogging Track'), (6, 'Gated Community'),
-- 7 LIG Colony (minimal amenities — budget)
(7, 'Parking'), (7, 'Security'),
-- 8 Mahalaxmi Nagar House
(8, 'Parking'), (8, 'Garden'), (8, 'Security'), (8, 'CCTV'), (8, 'Power Backup'), (8, 'Rainwater Harvesting'),
-- 9 Rau Commercial
(9, 'Parking'), (9, 'Power Backup'), (9, 'CCTV'), (9, 'Security'),
-- 10 New Palasia Studio
(10, 'Parking'), (10, 'Security'), (10, 'Power Backup'), (10, 'CCTV'), (10, 'Lift'),
-- 11 Rajwada Plot — no amenities yet
-- 12 Super Corridor
(12, 'Swimming Pool'), (12, 'Gym'), (12, 'Parking'), (12, 'Lift'), (12, 'Security'), (12, 'CCTV'), (12, 'Power Backup'), (12, 'Club House'), (12, 'Children Play Area'), (12, 'Gated Community'), (12, 'Jogging Track'), (12, 'Basketball Court');

-- ── Verify ────────────────────────────────────────────────────────────────────

SELECT id, LEFT(title, 45) AS title, type, availability,
       CONCAT('₹', FORMAT(price, 0)) AS price, beds, baths, status
FROM properties ORDER BY id;

SELECT p.id, COUNT(pi.image_url) AS images, COUNT(DISTINCT pa.amenity) AS amenities
FROM properties p
LEFT JOIN property_images pi ON pi.property_id = p.id
LEFT JOIN property_amenities pa ON pa.property_id = p.id
GROUP BY p.id ORDER BY p.id;
