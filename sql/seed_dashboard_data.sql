BEGIN;
SET client_encoding = 'UTF8';

-- Limpiar datos demo previos para permitir re-ejecución
DELETE FROM ord_ordenes WHERE codigo LIKE 'DEMO-ORD-%';
DELETE FROM cat_productos WHERE sku LIKE 'DEMO-%';

-- Productos demo
INSERT INTO cat_productos (
  sku, nombre, descripcion_corta, categoria_id, marca_id, unidad_medida_id,
  precio_costo, precio_venta, stock_minimo, activo, updated_at
)
VALUES
  ('DEMO-SAM-A55', 'Samsung Galaxy A55', 'Smartphone 128GB', 1, 1, 1, 1200.00, 1499.00, 5, TRUE, NOW()),
  ('DEMO-SON-WHCH', 'Audifonos Sony WH-CH520', 'Bluetooth inalambricos', 1, 3, 1, 120.00, 189.00, 8, TRUE, NOW()),
  ('DEMO-NIK-RUN', 'Zapatillas Nike Run', 'Running hombre', 2, 2, 2, 180.00, 279.00, 6, TRUE, NOW()),
  ('DEMO-ADI-TEE', 'Polo Adidas Essentials', 'Polo deportivo', 2, 4, 1, 35.00, 69.00, 10, TRUE, NOW()),
  ('DEMO-LG-MON24', 'Monitor LG 24"', 'Full HD IPS', 1, 6, 1, 420.00, 589.00, 4, TRUE, NOW()),
  ('DEMO-APP-AIRP', 'AirPods (2da Gen)', 'Audifonos inalambricos', 1, 5, 1, 420.00, 549.00, 5, TRUE, NOW()),
  ('DEMO-HOG-SET', 'Set de Cocina 10 pzas', 'Ollas antiadherentes', 3, NULL, 1, 150.00, 239.00, 3, TRUE, NOW()),
  ('DEMO-DEP-YOGA', 'Mat de Yoga Pro', 'Ecologico antideslizante', 4, NULL, 1, 45.00, 95.00, 7, TRUE, NOW()),
  ('DEMO-SAM-TAB', 'Samsung Galaxy Tab A9', 'Tablet 64GB', 1, 1, 1, 540.00, 749.00, 4, TRUE, NOW()),
  ('DEMO-SON-BTSPK', 'Parlante Sony SRS-XB100', 'Speaker portatil', 1, 3, 1, 110.00, 169.00, 6, TRUE, NOW()),
  ('DEMO-APP-WATCH', 'Apple Watch SE', 'Smartwatch GPS', 1, 5, 1, 980.00, 1299.00, 3, TRUE, NOW()),
  ('DEMO-NIK-HOOD', 'Polera Nike Club', 'Polera de algodon', 2, 2, 1, 95.00, 159.00, 8, TRUE, NOW()),
  ('DEMO-ADI-SHORT', 'Short Adidas Train', 'Short deportivo', 2, 4, 1, 55.00, 99.00, 9, TRUE, NOW()),
  ('DEMO-HOG-LAMP', 'Lampara LED Escritorio', 'Luz regulable', 3, NULL, 1, 38.00, 79.00, 6, TRUE, NOW()),
  ('DEMO-HOG-BLEND', 'Licuadora 1.5L', '5 velocidades', 3, NULL, 1, 145.00, 229.00, 4, TRUE, NOW()),
  ('DEMO-DEP-DUMB', 'Mancuernas 10kg', 'Par de mancuernas', 4, NULL, 2, 120.00, 189.00, 5, TRUE, NOW()),
  ('DEMO-DEP-BIKE', 'Casco Ciclismo Pro', 'Ajuste ergonomico', 4, NULL, 1, 70.00, 129.00, 5, TRUE, NOW()),
  ('DEMO-BEL-CREM', 'Crema Facial Hidratante', 'Uso diario 50ml', 5, NULL, 1, 28.00, 59.00, 12, TRUE, NOW()),
  ('DEMO-BEL-PERF', 'Perfume Fresh 100ml', 'Fragancia unisex', 5, NULL, 1, 85.00, 149.00, 7, TRUE, NOW()),
  ('DEMO-JUG-BLOCK', 'Bloques de Construccion', 'Set 120 piezas', 6, NULL, 1, 40.00, 89.00, 10, TRUE, NOW()),
  ('DEMO-JUG-CAR', 'Auto RC Turbo', 'Control remoto 2.4G', 6, NULL, 1, 95.00, 179.00, 6, TRUE, NOW())
ON CONFLICT (sku) DO NOTHING;

-- Stock demo
INSERT INTO inv_stock_producto (producto_id, stock_fisico, stock_reservado, updated_at)
SELECT p.id,
       CASE
         WHEN p.sku = 'DEMO-SAM-A55' THEN 22
         WHEN p.sku = 'DEMO-SON-WHCH' THEN 35
         WHEN p.sku = 'DEMO-NIK-RUN' THEN 18
         WHEN p.sku = 'DEMO-ADI-TEE' THEN 44
         WHEN p.sku = 'DEMO-LG-MON24' THEN 12
         WHEN p.sku = 'DEMO-APP-AIRP' THEN 14
         WHEN p.sku = 'DEMO-HOG-SET' THEN 9
         WHEN p.sku = 'DEMO-DEP-YOGA' THEN 27
         WHEN p.sku = 'DEMO-SAM-TAB' THEN 15
         WHEN p.sku = 'DEMO-SON-BTSPK' THEN 24
         WHEN p.sku = 'DEMO-APP-WATCH' THEN 8
         WHEN p.sku = 'DEMO-NIK-HOOD' THEN 19
         WHEN p.sku = 'DEMO-ADI-SHORT' THEN 21
         WHEN p.sku = 'DEMO-HOG-LAMP' THEN 16
         WHEN p.sku = 'DEMO-HOG-BLEND' THEN 13
         WHEN p.sku = 'DEMO-DEP-DUMB' THEN 11
         WHEN p.sku = 'DEMO-DEP-BIKE' THEN 14
         WHEN p.sku = 'DEMO-BEL-CREM' THEN 30
         WHEN p.sku = 'DEMO-BEL-PERF' THEN 18
         WHEN p.sku = 'DEMO-JUG-BLOCK' THEN 26
         WHEN p.sku = 'DEMO-JUG-CAR' THEN 12
         ELSE 10
       END,
       0,
       NOW()
FROM cat_productos p
WHERE p.sku LIKE 'DEMO-%'
ON CONFLICT (producto_id)
DO UPDATE SET
  stock_fisico = EXCLUDED.stock_fisico,
  stock_reservado = EXCLUDED.stock_reservado,
  updated_at = NOW();

DO $$
DECLARE
  v_usuario_id INT;
  v_cliente_id INT;
  v_direccion_id INT;
BEGIN
  -- Cliente base para órdenes demo (usa cliente existente o crea uno)
  SELECT c.id, c.usuario_id INTO v_cliente_id, v_usuario_id
  FROM cli_clientes c
  ORDER BY c.id
  LIMIT 1;

  IF v_cliente_id IS NULL THEN
    INSERT INTO seg_usuarios (email, password_hash, nombre, apellido, rol_id, activo, email_verificado, updated_at)
    VALUES ('cliente.demo@ecommerce.local', '$2b$12$dummyhashonlyfordemo', 'Cliente', 'Demo', 1, TRUE, TRUE, NOW())
    RETURNING id INTO v_usuario_id;

    INSERT INTO cli_clientes (usuario_id)
    VALUES (v_usuario_id)
    RETURNING id INTO v_cliente_id;
  END IF;

  -- Dirección base para ese cliente
  SELECT d.id INTO v_direccion_id
  FROM cli_direcciones d
  WHERE d.cliente_id = v_cliente_id
  ORDER BY d.id
  LIMIT 1;

  IF v_direccion_id IS NULL THEN
    INSERT INTO cli_direcciones (
      cliente_id, nombre_completo, direccion_linea1, ciudad, departamento,
      codigo_postal, telefono, principal
    )
    VALUES (
      v_cliente_id, 'Cliente Demo', 'Av. Demo 123', 'Trujillo', 'La Libertad',
      '13001', '999999999', TRUE
    )
    RETURNING id INTO v_direccion_id;
  END IF;

  -- Órdenes demo (fechas y estados variados para gráficos)
  INSERT INTO ord_ordenes (
    codigo, cliente_id, estado_id, subtotal, impuestos, total,
    direccion_envio_id, metodo_envio_id, metodo_pago, fecha_orden, updated_at
  )
  VALUES
    ('DEMO-ORD-0001', v_cliente_id, 2, 1768.00, 318.24, 2086.24, v_direccion_id, 1, 'tarjeta', NOW() - INTERVAL '1 day', NOW()),
    ('DEMO-ORD-0002', v_cliente_id, 3, 589.00, 106.02, 695.02, v_direccion_id, 2, 'yape', NOW() - INTERVAL '3 day', NOW()),
    ('DEMO-ORD-0003', v_cliente_id, 4, 348.00, 62.64, 410.64, v_direccion_id, 1, 'plin', NOW() - INTERVAL '7 day', NOW()),
    ('DEMO-ORD-0004', v_cliente_id, 5, 190.00, 34.20, 224.20, v_direccion_id, 3, 'efectivo', NOW() - INTERVAL '10 day', NOW()),
    ('DEMO-ORD-0005', v_cliente_id, 1, 1499.00, 269.82, 1768.82, v_direccion_id, 2, 'tarjeta', NOW() - INTERVAL '2 day', NOW()),
    ('DEMO-ORD-0006', v_cliente_id, 6, 239.00, 43.02, 282.02, v_direccion_id, 1, 'tarjeta', NOW() - INTERVAL '15 day', NOW());

  -- Items por orden demo
  INSERT INTO ord_items_orden (orden_id, producto_id, cantidad, precio_unitario)
  SELECT o.id, p.id, 1, p.precio_venta
  FROM ord_ordenes o
  JOIN cat_productos p ON p.sku = 'DEMO-SAM-A55'
  WHERE o.codigo = 'DEMO-ORD-0001';

  INSERT INTO ord_items_orden (orden_id, producto_id, cantidad, precio_unitario)
  SELECT o.id, p.id, 1, p.precio_venta
  FROM ord_ordenes o
  JOIN cat_productos p ON p.sku = 'DEMO-APP-AIRP'
  WHERE o.codigo = 'DEMO-ORD-0001';

  INSERT INTO ord_items_orden (orden_id, producto_id, cantidad, precio_unitario)
  SELECT o.id, p.id, 1, p.precio_venta
  FROM ord_ordenes o
  JOIN cat_productos p ON p.sku = 'DEMO-LG-MON24'
  WHERE o.codigo = 'DEMO-ORD-0002';

  INSERT INTO ord_items_orden (orden_id, producto_id, cantidad, precio_unitario)
  SELECT o.id, p.id, 2, p.precio_venta
  FROM ord_ordenes o
  JOIN cat_productos p ON p.sku = 'DEMO-NIK-RUN'
  WHERE o.codigo = 'DEMO-ORD-0003';

  INSERT INTO ord_items_orden (orden_id, producto_id, cantidad, precio_unitario)
  SELECT o.id, p.id, 2, p.precio_venta
  FROM ord_ordenes o
  JOIN cat_productos p ON p.sku = 'DEMO-DEP-YOGA'
  WHERE o.codigo = 'DEMO-ORD-0004';

  INSERT INTO ord_items_orden (orden_id, producto_id, cantidad, precio_unitario)
  SELECT o.id, p.id, 1, p.precio_venta
  FROM ord_ordenes o
  JOIN cat_productos p ON p.sku = 'DEMO-SAM-A55'
  WHERE o.codigo = 'DEMO-ORD-0005';

  INSERT INTO ord_items_orden (orden_id, producto_id, cantidad, precio_unitario)
  SELECT o.id, p.id, 1, p.precio_venta
  FROM ord_ordenes o
  JOIN cat_productos p ON p.sku = 'DEMO-HOG-SET'
  WHERE o.codigo = 'DEMO-ORD-0006';
END $$;

COMMIT;
