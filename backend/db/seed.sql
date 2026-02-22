USE construction_hub;

INSERT INTO admins (name, email, password_hash)
VALUES
  (
    'Site Admin',
    'admin@buildcraft.local',
    '$2b$10$/ucx.vJ3yjlobKK/zDUBnOo7KMq3QjvEXio10vYiAPlQnbLtjjMzS'
  )
ON DUPLICATE KEY UPDATE
  name = VALUES(name),
  password_hash = VALUES(password_hash);

INSERT INTO services
  (title, slug, icon, short_description, description, image_url, is_featured, display_order)
VALUES
  (
    'Home Renovation',
    'home-renovation',
    'fa-solid fa-hammer',
    'Transform dated rooms into modern, highly functional spaces.',
    'From kitchen overhauls to full-home upgrades, our renovation process blends design, structural quality, and transparent planning so your project stays on budget and on schedule.',
    'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1280&q=80',
    1,
    1
  ),
  (
    'Custom Home Building',
    'custom-home-building',
    'fa-solid fa-house-chimney',
    'Build your dream home with end-to-end project execution.',
    'We handle architectural coordination, materials, and construction management to deliver durable and elegant homes crafted around your family lifestyle and future needs.',
    'https://images.unsplash.com/photo-1570129477492-45c003edd2be?auto=format&fit=crop&w=1280&q=80',
    1,
    2
  ),
  (
    'Interior Design',
    'interior-design',
    'fa-solid fa-couch',
    'Cohesive interiors that combine comfort, flow, and personality.',
    'Our interior experts plan spatial layouts, lighting, finishes, and furniture direction to create rooms that feel premium, practical, and personalized.',
    'https://images.unsplash.com/photo-1616594039964-3f03e7e8b4e2?auto=format&fit=crop&w=1280&q=80',
    1,
    3
  ),
  (
    'Exterior Design',
    'exterior-design',
    'fa-solid fa-tree',
    'Boost curb appeal with modern facade and landscape design.',
    'We redesign outdoor spaces with facade enhancements, driveway planning, landscape integration, and lighting concepts that increase both beauty and property value.',
    'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&w=1280&q=80',
    0,
    4
  ),
  (
    'Home Remodeling',
    'home-remodeling',
    'fa-solid fa-ruler-combined',
    'Reconfigure layouts for better flow and lifestyle upgrades.',
    'Need larger living zones, a home office, or more natural light? We rework existing layouts and structure with smart engineering and finish detailing.',
    'https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=1280&q=80',
    0,
    5
  )
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  icon = VALUES(icon),
  short_description = VALUES(short_description),
  description = VALUES(description),
  image_url = VALUES(image_url),
  is_featured = VALUES(is_featured),
  display_order = VALUES(display_order);

INSERT INTO projects
  (title, slug, location, category, year_completed, summary, description, image_url, is_featured)
VALUES
  (
    'Sunrise Villa Transformation',
    'sunrise-villa-transformation',
    'Austin, TX',
    'Renovation',
    2025,
    'Complete interior and facade renovation for a 3,800 sq ft family villa.',
    'This project included structural reconfiguration, bespoke kitchen installation, and a full exterior refresh with warm-material accents.',
    'https://images.unsplash.com/photo-1600566752355-35792bedcfea?auto=format&fit=crop&w=1280&q=80',
    1
  ),
  (
    'Oakline Modern Residence',
    'oakline-modern-residence',
    'Plano, TX',
    'New Build',
    2024,
    'Ground-up modern home with energy-efficient construction systems.',
    'Delivered a four-bedroom custom residence featuring passive cooling strategy, high-performance glazing, and integrated smart-home controls.',
    'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1280&q=80',
    1
  ),
  (
    'Harborview Exterior Upgrade',
    'harborview-exterior-upgrade',
    'Tampa, FL',
    'Exterior Design',
    2025,
    'Contemporary facade redesign with landscape and ambient lighting.',
    'Our team modernized cladding, improved driveway geometry, and layered planting design to create a bold street presence.',
    'https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?auto=format&fit=crop&w=1280&q=80',
    1
  )
ON DUPLICATE KEY UPDATE
  title = VALUES(title),
  location = VALUES(location),
  category = VALUES(category),
  year_completed = VALUES(year_completed),
  summary = VALUES(summary),
  description = VALUES(description),
  image_url = VALUES(image_url),
  is_featured = VALUES(is_featured);

