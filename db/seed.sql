INSERT INTO users (role, username, password_hash, display_name, phone, is_active)
SELECT seed.role, seed.username, seed.password_hash, seed.display_name, seed.phone, 1
FROM (
  SELECT 'admin' AS role, 'admin' AS username, 'admin' AS password_hash, 'ผู้ดูแลระบบ' AS display_name, '0800000001' AS phone
  UNION ALL
  SELECT 'staff', 'staff', 'staff', 'พนักงานรับออเดอร์', '0800000002'
  UNION ALL
  SELECT 'cashier', 'cashier', 'cashier', 'แคชเชียร์', '0800000003'
  UNION ALL
  SELECT 'kitchen', 'kitchen', 'kitchen', 'หัวหน้าครัว', '0800000004'
  UNION ALL
  SELECT 'customer', 'customer', 'customer', 'ลูกค้าตัวอย่าง', '0800000005'
) AS seed
WHERE NOT EXISTS (
  SELECT 1 FROM users WHERE users.username = seed.username
);

INSERT INTO menu_categories (name, display_order, is_active)
SELECT seed.name, seed.display_order, seed.is_active
FROM (
  SELECT 'อาหารจานเดียว' AS name, 1 AS display_order, 1 AS is_active
  UNION ALL
  SELECT 'เครื่องดื่ม', 2, 1
  UNION ALL
  SELECT 'ของหวาน', 3, 1
) AS seed
WHERE NOT EXISTS (
  SELECT 1 FROM menu_categories WHERE menu_categories.name = seed.name
);

INSERT INTO menu_items (category_id, name, price, image_path, description, is_available, is_active)
SELECT categories.id, seed.name, seed.price, seed.image_path, seed.description, seed.is_available, seed.is_active
FROM (
  SELECT 'อาหารจานเดียว' AS category_name, 'ข้าวกะเพราหมูสับ' AS name, 65.00 AS price, NULL AS image_path, 'เมนูยอดนิยม รสจัดจ้าน' AS description, 1 AS is_available, 1 AS is_active
  UNION ALL
  SELECT 'อาหารจานเดียว', 'ข้าวผัดไก่', 70.00, NULL, 'ข้าวผัดหอมกระทะ', 1, 1
  UNION ALL
  SELECT 'เครื่องดื่ม', 'ชาเย็น', 35.00, NULL, 'ชาไทยหวานมัน', 1, 1
  UNION ALL
  SELECT 'ของหวาน', 'บัวลอยงาดำ', 45.00, NULL, 'เสิร์ฟร้อน', 1, 1
) AS seed
JOIN menu_categories categories ON categories.name = seed.category_name
WHERE NOT EXISTS (
  SELECT 1 FROM menu_items WHERE menu_items.name = seed.name
);

INSERT INTO restaurant_tables (table_number, seat_count, table_code, is_active)
SELECT seed.table_number, seed.seat_count, seed.table_code, seed.is_active
FROM (
  SELECT 'A1' AS table_number, 4 AS seat_count, 'TABLE-A1' AS table_code, 1 AS is_active
  UNION ALL
  SELECT 'A2', 4, 'TABLE-A2', 1
  UNION ALL
  SELECT 'B1', 6, 'TABLE-B1', 1
) AS seed
WHERE NOT EXISTS (
  SELECT 1 FROM restaurant_tables WHERE restaurant_tables.table_number = seed.table_number
);
