BEGIN;
SET client_encoding = 'UTF8';

-- Reemplaza cada URL con tu imagen real.
-- Puedes dejar filas sin tocar; solo se actualizarán las que tengan URL distinta al placeholder.

CREATE TEMP TABLE image_map (
  sku TEXT PRIMARY KEY,
  url TEXT NOT NULL
) ON COMMIT DROP;

INSERT INTO image_map (sku, url)
VALUES
  ('DEMO-SAM-A55',   'https://images.samsung.com/is/image/samsung/p6pim/pe/sm-a556elvqltp/gallery/pe-galaxy-a55-5g-sm-a556-sm-a556elvqltp-540264675?$1164_776_PNG$'),
  ('DEMO-SON-WHCH',  'https://hiraoka.com.pe/media/catalog/product/w/h/wh-ch520_black.jpg?quality=85&bg-color=255,255,255&fit=bounds&height=560&width=700&canvas=700:560'),
  ('DEMO-NIK-RUN',   'https://media.revistagq.com/photos/699c3b65341b20b19b585219/16:9/w_2560%2Cc_limit/Zapatillas%2520nike.jpg'),
  ('DEMO-ADI-TEE',   'https://dripstore.pe/cdn/shop/files/JD0349_1_APPAREL_Photography_FrontCenterView_white.jpg?v=1736365826&width=980'),
  ('DEMO-LG-MON24',  'https://media.falabella.com/falabellaPE/132523095_01/w=1200,h=1200,fit=pad'),
  ('DEMO-APP-AIRP',  'https://www.appleperu.pe/wp-content/uploads/1-1-1.jpg'),
  ('DEMO-HOG-SET',   'https://media.falabella.com/falabellaPE/882249148_3/w=1200,h=1200,fit=pad'),
  ('DEMO-DEP-YOGA',  'https://promart.vteximg.com.br/arquivos/ids/850671-1000-1000/image-37477be296034d779a97298cfafd892b.jpg?v=637523002762830000'),
  ('DEMO-SAM-TAB',   'https://images.samsung.com/is/image/samsung/p6pim/pe/sm-x210nzaapeo/gallery/pe-galaxy-tab-a9-plus-sm-x210-sm-x210nzaapeo-538796705?$Q90_1368_1094_F_JPG$'),
  ('DEMO-SON-BTSPK', 'https://sony.scene7.com/is/image/sonyglobalsolutions/XB100_Sustainability_Top5-d?$largeImage$&fmt=png-alpha'),
  ('DEMO-APP-WATCH', 'https://images.macrumors.com/t/fmPR7hhFYMZwXKdrOTmgCSXl-5s=/1600x0/article-new/2020/09/apple-watch-se-3-health-features.jpg'),
  ('DEMO-NIK-HOOD',  'https://thn.pe/cdn/shop/files/FN3888-010_1.jpg?v=1746552324&width=713'),
  ('DEMO-ADI-SHORT', 'https://media.falabella.com/falabellaPE/21350678_5/w=1200,h=1200,fit=pad'),
  ('DEMO-HOG-LAMP',  'https://media.falabella.com/falabellaPE/139229812_01/w=1200,h=1200,fit=pad'),
  ('DEMO-HOG-BLEND', 'https://media.falabella.com/falabellaPE/770010872_3/w=1200,h=1200,fit=pad'),
  ('DEMO-DEP-DUMB',  'https://media.falabella.com/falabellaPE/120001082_01/w=1200,h=1200,fit=pad'),
  ('DEMO-DEP-BIKE',  'https://www.maillotmag.com/sites/default/files/galeriaactualidad/casco_alpecin.jpg'),
  ('DEMO-BEL-CREM',  'https://dermotienda.com/media/catalog/product/cache/1f24c58b4a1a3f400182aded02f33e1b/7/1/71ehn2oog4l._sl1500_.jpg'),
  ('DEMO-BEL-PERF',  'https://www.luxtor.pe/recursos/tienda/img/productos/Perfume-Masculino-Homem-Cl%C3%A1sico-Natura-100-ml.webp'),
  ('DEMO-JUG-BLOCK', 'https://distribuidoranavarrete.com.pe/wp-content/uploads/31018643.jpg'),
  ('DEMO-JUG-CAR',   'https://m.media-amazon.com/images/I/71wHUtvc-SL._AC_SX679_.jpg');

-- Actualiza imagen principal existente
UPDATE cat_imagenes_producto i
SET url = m.url
FROM image_map m
JOIN cat_productos p ON p.sku = m.sku
WHERE i.producto_id = p.id
  AND i.principal = TRUE
  AND m.url NOT LIKE 'https://TU-URL.com/%';

-- Si algún producto no tenía imagen principal, la inserta
INSERT INTO cat_imagenes_producto (producto_id, url, orden, principal)
SELECT p.id, m.url, 1, TRUE
FROM image_map m
JOIN cat_productos p ON p.sku = m.sku
LEFT JOIN cat_imagenes_producto i
  ON i.producto_id = p.id AND i.principal = TRUE
WHERE i.id IS NULL
  AND m.url NOT LIKE 'https://TU-URL.com/%';

COMMIT;
