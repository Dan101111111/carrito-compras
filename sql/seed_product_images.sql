BEGIN;
SET client_encoding = 'UTF8';

-- Limpia imágenes demo previas para evitar duplicados
DELETE FROM cat_imagenes_producto
WHERE producto_id IN (
  SELECT id FROM cat_productos WHERE sku LIKE 'DEMO-%'
);

-- Imagen principal para cada producto demo
INSERT INTO cat_imagenes_producto (producto_id, url, orden, principal)
SELECT
  p.id,
  'https://picsum.photos/seed/' || p.sku || '/600/600' AS url,
  1,
  TRUE
FROM cat_productos p
WHERE p.sku LIKE 'DEMO-%';

-- Segunda imagen de apoyo para cada producto demo
INSERT INTO cat_imagenes_producto (producto_id, url, orden, principal)
SELECT
  p.id,
  'https://picsum.photos/seed/' || p.sku || '-alt/600/600' AS url,
  2,
  FALSE
FROM cat_productos p
WHERE p.sku LIKE 'DEMO-%';

COMMIT;
