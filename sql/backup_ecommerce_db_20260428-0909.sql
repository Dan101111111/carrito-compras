--
-- PostgreSQL database dump
--

\restrict Cm4YttWcPw2jG3XNy0ZiGebde2mQp7LDL5iBcAXJneGvf9MvSqflm1200vQGqpM

-- Dumped from database version 18.3
-- Dumped by pg_dump version 18.3

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: ecommerce_user
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO ecommerce_user;

SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: auditoria_registro; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.auditoria_registro (
    id bigint NOT NULL,
    usuario_id integer,
    accion character varying(20),
    modulo character varying(50),
    tabla_afectada character varying(50),
    registro_id integer,
    datos_anteriores jsonb,
    datos_nuevos jsonb,
    ip_address character varying(45),
    user_agent text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.auditoria_registro OWNER TO ecommerce_user;

--
-- Name: auditoria_registro_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.auditoria_registro_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.auditoria_registro_id_seq OWNER TO ecommerce_user;

--
-- Name: auditoria_registro_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.auditoria_registro_id_seq OWNED BY public.auditoria_registro.id;


--
-- Name: cat_atributos; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cat_atributos (
    id integer NOT NULL,
    nombre character varying(50) NOT NULL
);


ALTER TABLE public.cat_atributos OWNER TO ecommerce_user;

--
-- Name: cat_atributos_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cat_atributos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cat_atributos_id_seq OWNER TO ecommerce_user;

--
-- Name: cat_atributos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cat_atributos_id_seq OWNED BY public.cat_atributos.id;


--
-- Name: cat_categorias; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cat_categorias (
    id integer NOT NULL,
    nombre character varying(100) NOT NULL,
    slug character varying(120) NOT NULL,
    padre_id integer,
    activo boolean DEFAULT true NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.cat_categorias OWNER TO ecommerce_user;

--
-- Name: cat_categorias_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cat_categorias_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cat_categorias_id_seq OWNER TO ecommerce_user;

--
-- Name: cat_categorias_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cat_categorias_id_seq OWNED BY public.cat_categorias.id;


--
-- Name: cat_etiquetas; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cat_etiquetas (
    id integer NOT NULL,
    nombre character varying(50) NOT NULL,
    slug character varying(60) NOT NULL
);


ALTER TABLE public.cat_etiquetas OWNER TO ecommerce_user;

--
-- Name: cat_etiquetas_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cat_etiquetas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cat_etiquetas_id_seq OWNER TO ecommerce_user;

--
-- Name: cat_etiquetas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cat_etiquetas_id_seq OWNED BY public.cat_etiquetas.id;


--
-- Name: cat_imagenes_producto; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cat_imagenes_producto (
    id integer NOT NULL,
    producto_id integer NOT NULL,
    url character varying(500) NOT NULL,
    orden integer DEFAULT 0 NOT NULL,
    principal boolean DEFAULT false NOT NULL
);


ALTER TABLE public.cat_imagenes_producto OWNER TO ecommerce_user;

--
-- Name: cat_imagenes_producto_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cat_imagenes_producto_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cat_imagenes_producto_id_seq OWNER TO ecommerce_user;

--
-- Name: cat_imagenes_producto_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cat_imagenes_producto_id_seq OWNED BY public.cat_imagenes_producto.id;


--
-- Name: cat_marcas; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cat_marcas (
    id integer NOT NULL,
    nombre character varying(80) NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.cat_marcas OWNER TO ecommerce_user;

--
-- Name: cat_marcas_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cat_marcas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cat_marcas_id_seq OWNER TO ecommerce_user;

--
-- Name: cat_marcas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cat_marcas_id_seq OWNED BY public.cat_marcas.id;


--
-- Name: cat_producto_atributo; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cat_producto_atributo (
    producto_id integer NOT NULL,
    valor_atributo_id integer NOT NULL
);


ALTER TABLE public.cat_producto_atributo OWNER TO ecommerce_user;

--
-- Name: cat_producto_etiqueta; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cat_producto_etiqueta (
    producto_id integer NOT NULL,
    etiqueta_id integer NOT NULL
);


ALTER TABLE public.cat_producto_etiqueta OWNER TO ecommerce_user;

--
-- Name: cat_productos; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cat_productos (
    id integer NOT NULL,
    sku character varying(50) NOT NULL,
    nombre character varying(200) NOT NULL,
    descripcion_corta character varying(300),
    descripcion_larga text,
    categoria_id integer NOT NULL,
    marca_id integer,
    unidad_medida_id integer,
    precio_costo numeric(12,2) NOT NULL,
    precio_venta numeric(12,2) NOT NULL,
    precio_oferta numeric(12,2),
    oferta_inicio date,
    oferta_fin date,
    peso numeric(10,2),
    dimensiones character varying(100),
    stock_minimo integer DEFAULT 0 NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    created_by integer,
    updated_by integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    CONSTRAINT cat_productos_precio_costo_check CHECK ((precio_costo >= (0)::numeric)),
    CONSTRAINT cat_productos_precio_oferta_check CHECK ((precio_oferta >= (0)::numeric)),
    CONSTRAINT cat_productos_precio_venta_check CHECK ((precio_venta >= (0)::numeric)),
    CONSTRAINT cat_productos_stock_minimo_check CHECK ((stock_minimo >= 0)),
    CONSTRAINT check_ofertas CHECK (((precio_oferta IS NULL) OR (precio_oferta < precio_venta)))
);


ALTER TABLE public.cat_productos OWNER TO ecommerce_user;

--
-- Name: cat_productos_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cat_productos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cat_productos_id_seq OWNER TO ecommerce_user;

--
-- Name: cat_productos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cat_productos_id_seq OWNED BY public.cat_productos.id;


--
-- Name: cat_unidades_medida; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cat_unidades_medida (
    id integer NOT NULL,
    nombre character varying(20) NOT NULL,
    abreviatura character varying(5)
);


ALTER TABLE public.cat_unidades_medida OWNER TO ecommerce_user;

--
-- Name: cat_unidades_medida_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cat_unidades_medida_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cat_unidades_medida_id_seq OWNER TO ecommerce_user;

--
-- Name: cat_unidades_medida_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cat_unidades_medida_id_seq OWNED BY public.cat_unidades_medida.id;


--
-- Name: cat_valores_atributo; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cat_valores_atributo (
    id integer NOT NULL,
    atributo_id integer NOT NULL,
    valor character varying(100) NOT NULL
);


ALTER TABLE public.cat_valores_atributo OWNER TO ecommerce_user;

--
-- Name: cat_valores_atributo_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cat_valores_atributo_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cat_valores_atributo_id_seq OWNER TO ecommerce_user;

--
-- Name: cat_valores_atributo_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cat_valores_atributo_id_seq OWNED BY public.cat_valores_atributo.id;


--
-- Name: cli_clientes; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cli_clientes (
    id integer NOT NULL,
    usuario_id integer NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.cli_clientes OWNER TO ecommerce_user;

--
-- Name: cli_clientes_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cli_clientes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cli_clientes_id_seq OWNER TO ecommerce_user;

--
-- Name: cli_clientes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cli_clientes_id_seq OWNED BY public.cli_clientes.id;


--
-- Name: cli_direcciones; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cli_direcciones (
    id integer NOT NULL,
    cliente_id integer NOT NULL,
    nombre_completo character varying(160),
    direccion_linea1 character varying(200) NOT NULL,
    direccion_linea2 character varying(200),
    ciudad character varying(100) NOT NULL,
    departamento character varying(100),
    codigo_postal character varying(20),
    telefono character varying(20),
    principal boolean DEFAULT false NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.cli_direcciones OWNER TO ecommerce_user;

--
-- Name: cli_direcciones_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cli_direcciones_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cli_direcciones_id_seq OWNER TO ecommerce_user;

--
-- Name: cli_direcciones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cli_direcciones_id_seq OWNED BY public.cli_direcciones.id;


--
-- Name: cli_historial_navegacion; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cli_historial_navegacion (
    id integer NOT NULL,
    cliente_id integer,
    producto_id integer,
    fecha_visita timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.cli_historial_navegacion OWNER TO ecommerce_user;

--
-- Name: cli_historial_navegacion_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cli_historial_navegacion_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cli_historial_navegacion_id_seq OWNER TO ecommerce_user;

--
-- Name: cli_historial_navegacion_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cli_historial_navegacion_id_seq OWNED BY public.cli_historial_navegacion.id;


--
-- Name: cli_items_lista_deseos; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cli_items_lista_deseos (
    id integer NOT NULL,
    lista_id integer NOT NULL,
    producto_id integer NOT NULL,
    fecha_agregado timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.cli_items_lista_deseos OWNER TO ecommerce_user;

--
-- Name: cli_items_lista_deseos_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cli_items_lista_deseos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cli_items_lista_deseos_id_seq OWNER TO ecommerce_user;

--
-- Name: cli_items_lista_deseos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cli_items_lista_deseos_id_seq OWNED BY public.cli_items_lista_deseos.id;


--
-- Name: cli_lista_deseos; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cli_lista_deseos (
    id integer NOT NULL,
    cliente_id integer NOT NULL,
    nombre character varying(50) DEFAULT 'Lista de deseos'::character varying NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.cli_lista_deseos OWNER TO ecommerce_user;

--
-- Name: cli_lista_deseos_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cli_lista_deseos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cli_lista_deseos_id_seq OWNER TO ecommerce_user;

--
-- Name: cli_lista_deseos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cli_lista_deseos_id_seq OWNED BY public.cli_lista_deseos.id;


--
-- Name: cli_resenas_producto; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.cli_resenas_producto (
    id integer NOT NULL,
    producto_id integer,
    cliente_id integer,
    calificacion integer,
    comentario text,
    fecha timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    moderado boolean DEFAULT false NOT NULL,
    CONSTRAINT cli_resenas_producto_calificacion_check CHECK (((calificacion >= 1) AND (calificacion <= 5)))
);


ALTER TABLE public.cli_resenas_producto OWNER TO ecommerce_user;

--
-- Name: cli_resenas_producto_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.cli_resenas_producto_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.cli_resenas_producto_id_seq OWNER TO ecommerce_user;

--
-- Name: cli_resenas_producto_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.cli_resenas_producto_id_seq OWNED BY public.cli_resenas_producto.id;


--
-- Name: configuracion_sistema; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.configuracion_sistema (
    clave character varying(50) NOT NULL,
    valor text,
    descripcion text,
    actualizado_por integer,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.configuracion_sistema OWNER TO ecommerce_user;

--
-- Name: inv_ajustes; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.inv_ajustes (
    id integer NOT NULL,
    codigo character varying(20),
    motivo character varying(100),
    usuario_id integer,
    fecha timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.inv_ajustes OWNER TO ecommerce_user;

--
-- Name: inv_ajustes_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.inv_ajustes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inv_ajustes_id_seq OWNER TO ecommerce_user;

--
-- Name: inv_ajustes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.inv_ajustes_id_seq OWNED BY public.inv_ajustes.id;


--
-- Name: inv_detalle_ajuste; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.inv_detalle_ajuste (
    id integer NOT NULL,
    ajuste_id integer,
    producto_id integer,
    cantidad integer NOT NULL,
    tipo_ajuste character varying(10),
    CONSTRAINT inv_detalle_ajuste_tipo_ajuste_check CHECK (((tipo_ajuste)::text = ANY (ARRAY[('positivo'::character varying)::text, ('negativo'::character varying)::text])))
);


ALTER TABLE public.inv_detalle_ajuste OWNER TO ecommerce_user;

--
-- Name: inv_detalle_ajuste_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.inv_detalle_ajuste_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inv_detalle_ajuste_id_seq OWNER TO ecommerce_user;

--
-- Name: inv_detalle_ajuste_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.inv_detalle_ajuste_id_seq OWNED BY public.inv_detalle_ajuste.id;


--
-- Name: inv_detalle_orden_compra; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.inv_detalle_orden_compra (
    id integer NOT NULL,
    orden_compra_id integer,
    producto_id integer,
    cantidad integer,
    precio_unitario numeric(12,2)
);


ALTER TABLE public.inv_detalle_orden_compra OWNER TO ecommerce_user;

--
-- Name: inv_detalle_orden_compra_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.inv_detalle_orden_compra_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inv_detalle_orden_compra_id_seq OWNER TO ecommerce_user;

--
-- Name: inv_detalle_orden_compra_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.inv_detalle_orden_compra_id_seq OWNED BY public.inv_detalle_orden_compra.id;


--
-- Name: inv_movimientos_inventario; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.inv_movimientos_inventario (
    id integer NOT NULL,
    producto_id integer NOT NULL,
    tipo character varying(20) NOT NULL,
    cantidad integer NOT NULL,
    motivo character varying(100),
    orden_venta_id integer,
    usuario_id integer,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT inv_movimientos_inventario_tipo_check CHECK (((tipo)::text = ANY (ARRAY[('entrada'::character varying)::text, ('salida'::character varying)::text, ('ajuste'::character varying)::text, ('reserva'::character varying)::text, ('liberacion'::character varying)::text])))
);


ALTER TABLE public.inv_movimientos_inventario OWNER TO ecommerce_user;

--
-- Name: inv_movimientos_inventario_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.inv_movimientos_inventario_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inv_movimientos_inventario_id_seq OWNER TO ecommerce_user;

--
-- Name: inv_movimientos_inventario_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.inv_movimientos_inventario_id_seq OWNED BY public.inv_movimientos_inventario.id;


--
-- Name: inv_ordenes_compra; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.inv_ordenes_compra (
    id integer NOT NULL,
    proveedor_id integer,
    fecha_orden date,
    fecha_esperada date,
    estado character varying(20),
    total numeric(12,2),
    created_by integer
);


ALTER TABLE public.inv_ordenes_compra OWNER TO ecommerce_user;

--
-- Name: inv_ordenes_compra_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.inv_ordenes_compra_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inv_ordenes_compra_id_seq OWNER TO ecommerce_user;

--
-- Name: inv_ordenes_compra_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.inv_ordenes_compra_id_seq OWNED BY public.inv_ordenes_compra.id;


--
-- Name: inv_proveedores; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.inv_proveedores (
    id integer NOT NULL,
    razon_social character varying(120) NOT NULL,
    ruc character varying(20),
    email character varying(100),
    telefono character varying(20),
    direccion text,
    activo boolean DEFAULT true NOT NULL
);


ALTER TABLE public.inv_proveedores OWNER TO ecommerce_user;

--
-- Name: inv_proveedores_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.inv_proveedores_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inv_proveedores_id_seq OWNER TO ecommerce_user;

--
-- Name: inv_proveedores_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.inv_proveedores_id_seq OWNED BY public.inv_proveedores.id;


--
-- Name: inv_recepciones; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.inv_recepciones (
    id integer NOT NULL,
    orden_compra_id integer,
    fecha_recepcion date,
    usuario_id integer,
    observaciones text
);


ALTER TABLE public.inv_recepciones OWNER TO ecommerce_user;

--
-- Name: inv_recepciones_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.inv_recepciones_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inv_recepciones_id_seq OWNER TO ecommerce_user;

--
-- Name: inv_recepciones_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.inv_recepciones_id_seq OWNED BY public.inv_recepciones.id;


--
-- Name: inv_stock_producto; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.inv_stock_producto (
    id integer NOT NULL,
    producto_id integer NOT NULL,
    stock_fisico integer DEFAULT 0 NOT NULL,
    stock_reservado integer DEFAULT 0 NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    CONSTRAINT inv_stock_producto_stock_fisico_check CHECK ((stock_fisico >= 0)),
    CONSTRAINT inv_stock_producto_stock_reservado_check CHECK ((stock_reservado >= 0))
);


ALTER TABLE public.inv_stock_producto OWNER TO ecommerce_user;

--
-- Name: inv_stock_producto_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.inv_stock_producto_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.inv_stock_producto_id_seq OWNER TO ecommerce_user;

--
-- Name: inv_stock_producto_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.inv_stock_producto_id_seq OWNED BY public.inv_stock_producto.id;


--
-- Name: monedas; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.monedas (
    id integer NOT NULL,
    codigo character varying(3) NOT NULL,
    nombre character varying(30),
    simbolo character varying(5),
    activo boolean DEFAULT true NOT NULL
);


ALTER TABLE public.monedas OWNER TO ecommerce_user;

--
-- Name: monedas_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.monedas_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.monedas_id_seq OWNER TO ecommerce_user;

--
-- Name: monedas_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.monedas_id_seq OWNED BY public.monedas.id;


--
-- Name: ord_carritos; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.ord_carritos (
    id integer NOT NULL,
    cliente_id integer,
    session_id character varying(100),
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.ord_carritos OWNER TO ecommerce_user;

--
-- Name: ord_carritos_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.ord_carritos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ord_carritos_id_seq OWNER TO ecommerce_user;

--
-- Name: ord_carritos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.ord_carritos_id_seq OWNED BY public.ord_carritos.id;


--
-- Name: ord_estados_orden; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.ord_estados_orden (
    id integer NOT NULL,
    nombre character varying(30) NOT NULL,
    codigo character varying(20)
);


ALTER TABLE public.ord_estados_orden OWNER TO ecommerce_user;

--
-- Name: ord_estados_orden_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.ord_estados_orden_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ord_estados_orden_id_seq OWNER TO ecommerce_user;

--
-- Name: ord_estados_orden_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.ord_estados_orden_id_seq OWNED BY public.ord_estados_orden.id;


--
-- Name: ord_historial_estados; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.ord_historial_estados (
    id integer NOT NULL,
    orden_id integer NOT NULL,
    estado_id integer NOT NULL,
    usuario_id integer,
    comentario text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.ord_historial_estados OWNER TO ecommerce_user;

--
-- Name: ord_historial_estados_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.ord_historial_estados_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ord_historial_estados_id_seq OWNER TO ecommerce_user;

--
-- Name: ord_historial_estados_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.ord_historial_estados_id_seq OWNED BY public.ord_historial_estados.id;


--
-- Name: ord_items_carrito; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.ord_items_carrito (
    id integer NOT NULL,
    carrito_id integer NOT NULL,
    producto_id integer NOT NULL,
    cantidad integer NOT NULL,
    variante_seleccionada jsonb,
    precio_unitario numeric(12,2) NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    CONSTRAINT ord_items_carrito_cantidad_check CHECK ((cantidad > 0))
);


ALTER TABLE public.ord_items_carrito OWNER TO ecommerce_user;

--
-- Name: ord_items_carrito_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.ord_items_carrito_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ord_items_carrito_id_seq OWNER TO ecommerce_user;

--
-- Name: ord_items_carrito_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.ord_items_carrito_id_seq OWNED BY public.ord_items_carrito.id;


--
-- Name: ord_items_orden; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.ord_items_orden (
    id integer NOT NULL,
    orden_id integer NOT NULL,
    producto_id integer NOT NULL,
    cantidad integer NOT NULL,
    precio_unitario numeric(12,2) NOT NULL,
    variante_seleccionada jsonb,
    CONSTRAINT ord_items_orden_cantidad_check CHECK ((cantidad > 0))
);


ALTER TABLE public.ord_items_orden OWNER TO ecommerce_user;

--
-- Name: ord_items_orden_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.ord_items_orden_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ord_items_orden_id_seq OWNER TO ecommerce_user;

--
-- Name: ord_items_orden_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.ord_items_orden_id_seq OWNED BY public.ord_items_orden.id;


--
-- Name: ord_metodos_envio; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.ord_metodos_envio (
    id integer NOT NULL,
    nombre character varying(50) NOT NULL,
    costo numeric(10,2) DEFAULT 0 NOT NULL,
    tiempo_estimado_dias integer,
    activo boolean DEFAULT true NOT NULL
);


ALTER TABLE public.ord_metodos_envio OWNER TO ecommerce_user;

--
-- Name: ord_metodos_envio_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.ord_metodos_envio_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ord_metodos_envio_id_seq OWNER TO ecommerce_user;

--
-- Name: ord_metodos_envio_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.ord_metodos_envio_id_seq OWNED BY public.ord_metodos_envio.id;


--
-- Name: ord_ordenes; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.ord_ordenes (
    id integer NOT NULL,
    codigo character varying(20) NOT NULL,
    cliente_id integer NOT NULL,
    estado_id integer NOT NULL,
    subtotal numeric(12,2) NOT NULL,
    impuestos numeric(12,2) DEFAULT 0 NOT NULL,
    total numeric(12,2) NOT NULL,
    direccion_envio_id integer NOT NULL,
    metodo_envio_id integer,
    metodo_pago character varying(50),
    pago_referencia character varying(100),
    fecha_orden timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    fecha_pago timestamp(3) without time zone,
    fecha_envio timestamp(3) without time zone,
    fecha_entrega timestamp(3) without time zone,
    notas text,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL,
    CONSTRAINT ord_ordenes_subtotal_check CHECK ((subtotal >= (0)::numeric)),
    CONSTRAINT ord_ordenes_total_check CHECK ((total >= (0)::numeric))
);


ALTER TABLE public.ord_ordenes OWNER TO ecommerce_user;

--
-- Name: ord_ordenes_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.ord_ordenes_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ord_ordenes_id_seq OWNER TO ecommerce_user;

--
-- Name: ord_ordenes_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.ord_ordenes_id_seq OWNED BY public.ord_ordenes.id;


--
-- Name: ord_pagos; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.ord_pagos (
    id integer NOT NULL,
    orden_id integer NOT NULL,
    monto numeric(12,2) NOT NULL,
    metodo_pago character varying(50),
    referencia character varying(100),
    estado character varying(20) DEFAULT 'pendiente'::character varying NOT NULL,
    fecha_pago timestamp(3) without time zone,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.ord_pagos OWNER TO ecommerce_user;

--
-- Name: ord_pagos_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.ord_pagos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ord_pagos_id_seq OWNER TO ecommerce_user;

--
-- Name: ord_pagos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.ord_pagos_id_seq OWNED BY public.ord_pagos.id;


--
-- Name: ord_transacciones_pago; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.ord_transacciones_pago (
    id integer NOT NULL,
    pago_id integer,
    transaccion_id character varying(100),
    gateway_respuesta jsonb,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.ord_transacciones_pago OWNER TO ecommerce_user;

--
-- Name: ord_transacciones_pago_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.ord_transacciones_pago_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.ord_transacciones_pago_id_seq OWNER TO ecommerce_user;

--
-- Name: ord_transacciones_pago_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.ord_transacciones_pago_id_seq OWNED BY public.ord_transacciones_pago.id;


--
-- Name: refresh_token; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.refresh_token (
    id integer NOT NULL,
    token text NOT NULL,
    usuario_id integer NOT NULL,
    expires_at timestamp(3) without time zone NOT NULL,
    revoked boolean DEFAULT false NOT NULL,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public.refresh_token OWNER TO ecommerce_user;

--
-- Name: refresh_token_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.refresh_token_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.refresh_token_id_seq OWNER TO ecommerce_user;

--
-- Name: refresh_token_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.refresh_token_id_seq OWNED BY public.refresh_token.id;


--
-- Name: seg_permisos; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.seg_permisos (
    id integer NOT NULL,
    modulo character varying(50) NOT NULL,
    accion character varying(20) NOT NULL
);


ALTER TABLE public.seg_permisos OWNER TO ecommerce_user;

--
-- Name: seg_permisos_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.seg_permisos_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seg_permisos_id_seq OWNER TO ecommerce_user;

--
-- Name: seg_permisos_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.seg_permisos_id_seq OWNED BY public.seg_permisos.id;


--
-- Name: seg_rol_permiso; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.seg_rol_permiso (
    rol_id integer NOT NULL,
    permiso_id integer NOT NULL
);


ALTER TABLE public.seg_rol_permiso OWNER TO ecommerce_user;

--
-- Name: seg_roles; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.seg_roles (
    id integer NOT NULL,
    nombre character varying(30) NOT NULL,
    descripcion text
);


ALTER TABLE public.seg_roles OWNER TO ecommerce_user;

--
-- Name: seg_roles_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.seg_roles_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seg_roles_id_seq OWNER TO ecommerce_user;

--
-- Name: seg_roles_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.seg_roles_id_seq OWNED BY public.seg_roles.id;


--
-- Name: seg_usuarios; Type: TABLE; Schema: public; Owner: ecommerce_user
--

CREATE TABLE public.seg_usuarios (
    id integer NOT NULL,
    email character varying(100) NOT NULL,
    password_hash text NOT NULL,
    nombre character varying(80),
    apellido character varying(80),
    telefono character varying(20),
    rol_id integer NOT NULL,
    activo boolean DEFAULT true NOT NULL,
    email_verificado boolean DEFAULT false NOT NULL,
    reset_token character varying(255),
    reset_expires timestamp(3) without time zone,
    created_at timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    updated_at timestamp(3) without time zone NOT NULL
);


ALTER TABLE public.seg_usuarios OWNER TO ecommerce_user;

--
-- Name: seg_usuarios_id_seq; Type: SEQUENCE; Schema: public; Owner: ecommerce_user
--

CREATE SEQUENCE public.seg_usuarios_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


ALTER SEQUENCE public.seg_usuarios_id_seq OWNER TO ecommerce_user;

--
-- Name: seg_usuarios_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: ecommerce_user
--

ALTER SEQUENCE public.seg_usuarios_id_seq OWNED BY public.seg_usuarios.id;


--
-- Name: auditoria_registro id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.auditoria_registro ALTER COLUMN id SET DEFAULT nextval('public.auditoria_registro_id_seq'::regclass);


--
-- Name: cat_atributos id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_atributos ALTER COLUMN id SET DEFAULT nextval('public.cat_atributos_id_seq'::regclass);


--
-- Name: cat_categorias id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_categorias ALTER COLUMN id SET DEFAULT nextval('public.cat_categorias_id_seq'::regclass);


--
-- Name: cat_etiquetas id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_etiquetas ALTER COLUMN id SET DEFAULT nextval('public.cat_etiquetas_id_seq'::regclass);


--
-- Name: cat_imagenes_producto id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_imagenes_producto ALTER COLUMN id SET DEFAULT nextval('public.cat_imagenes_producto_id_seq'::regclass);


--
-- Name: cat_marcas id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_marcas ALTER COLUMN id SET DEFAULT nextval('public.cat_marcas_id_seq'::regclass);


--
-- Name: cat_productos id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_productos ALTER COLUMN id SET DEFAULT nextval('public.cat_productos_id_seq'::regclass);


--
-- Name: cat_unidades_medida id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_unidades_medida ALTER COLUMN id SET DEFAULT nextval('public.cat_unidades_medida_id_seq'::regclass);


--
-- Name: cat_valores_atributo id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_valores_atributo ALTER COLUMN id SET DEFAULT nextval('public.cat_valores_atributo_id_seq'::regclass);


--
-- Name: cli_clientes id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_clientes ALTER COLUMN id SET DEFAULT nextval('public.cli_clientes_id_seq'::regclass);


--
-- Name: cli_direcciones id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_direcciones ALTER COLUMN id SET DEFAULT nextval('public.cli_direcciones_id_seq'::regclass);


--
-- Name: cli_historial_navegacion id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_historial_navegacion ALTER COLUMN id SET DEFAULT nextval('public.cli_historial_navegacion_id_seq'::regclass);


--
-- Name: cli_items_lista_deseos id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_items_lista_deseos ALTER COLUMN id SET DEFAULT nextval('public.cli_items_lista_deseos_id_seq'::regclass);


--
-- Name: cli_lista_deseos id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_lista_deseos ALTER COLUMN id SET DEFAULT nextval('public.cli_lista_deseos_id_seq'::regclass);


--
-- Name: cli_resenas_producto id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_resenas_producto ALTER COLUMN id SET DEFAULT nextval('public.cli_resenas_producto_id_seq'::regclass);


--
-- Name: inv_ajustes id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_ajustes ALTER COLUMN id SET DEFAULT nextval('public.inv_ajustes_id_seq'::regclass);


--
-- Name: inv_detalle_ajuste id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_detalle_ajuste ALTER COLUMN id SET DEFAULT nextval('public.inv_detalle_ajuste_id_seq'::regclass);


--
-- Name: inv_detalle_orden_compra id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_detalle_orden_compra ALTER COLUMN id SET DEFAULT nextval('public.inv_detalle_orden_compra_id_seq'::regclass);


--
-- Name: inv_movimientos_inventario id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_movimientos_inventario ALTER COLUMN id SET DEFAULT nextval('public.inv_movimientos_inventario_id_seq'::regclass);


--
-- Name: inv_ordenes_compra id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_ordenes_compra ALTER COLUMN id SET DEFAULT nextval('public.inv_ordenes_compra_id_seq'::regclass);


--
-- Name: inv_proveedores id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_proveedores ALTER COLUMN id SET DEFAULT nextval('public.inv_proveedores_id_seq'::regclass);


--
-- Name: inv_recepciones id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_recepciones ALTER COLUMN id SET DEFAULT nextval('public.inv_recepciones_id_seq'::regclass);


--
-- Name: inv_stock_producto id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_stock_producto ALTER COLUMN id SET DEFAULT nextval('public.inv_stock_producto_id_seq'::regclass);


--
-- Name: monedas id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.monedas ALTER COLUMN id SET DEFAULT nextval('public.monedas_id_seq'::regclass);


--
-- Name: ord_carritos id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_carritos ALTER COLUMN id SET DEFAULT nextval('public.ord_carritos_id_seq'::regclass);


--
-- Name: ord_estados_orden id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_estados_orden ALTER COLUMN id SET DEFAULT nextval('public.ord_estados_orden_id_seq'::regclass);


--
-- Name: ord_historial_estados id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_historial_estados ALTER COLUMN id SET DEFAULT nextval('public.ord_historial_estados_id_seq'::regclass);


--
-- Name: ord_items_carrito id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_items_carrito ALTER COLUMN id SET DEFAULT nextval('public.ord_items_carrito_id_seq'::regclass);


--
-- Name: ord_items_orden id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_items_orden ALTER COLUMN id SET DEFAULT nextval('public.ord_items_orden_id_seq'::regclass);


--
-- Name: ord_metodos_envio id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_metodos_envio ALTER COLUMN id SET DEFAULT nextval('public.ord_metodos_envio_id_seq'::regclass);


--
-- Name: ord_ordenes id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_ordenes ALTER COLUMN id SET DEFAULT nextval('public.ord_ordenes_id_seq'::regclass);


--
-- Name: ord_pagos id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_pagos ALTER COLUMN id SET DEFAULT nextval('public.ord_pagos_id_seq'::regclass);


--
-- Name: ord_transacciones_pago id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_transacciones_pago ALTER COLUMN id SET DEFAULT nextval('public.ord_transacciones_pago_id_seq'::regclass);


--
-- Name: refresh_token id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.refresh_token ALTER COLUMN id SET DEFAULT nextval('public.refresh_token_id_seq'::regclass);


--
-- Name: seg_permisos id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_permisos ALTER COLUMN id SET DEFAULT nextval('public.seg_permisos_id_seq'::regclass);


--
-- Name: seg_roles id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_roles ALTER COLUMN id SET DEFAULT nextval('public.seg_roles_id_seq'::regclass);


--
-- Name: seg_usuarios id; Type: DEFAULT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_usuarios ALTER COLUMN id SET DEFAULT nextval('public.seg_usuarios_id_seq'::regclass);


--
-- Data for Name: auditoria_registro; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.auditoria_registro (id, usuario_id, accion, modulo, tabla_afectada, registro_id, datos_anteriores, datos_nuevos, ip_address, user_agent, created_at) FROM stdin;
\.


--
-- Data for Name: cat_atributos; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cat_atributos (id, nombre) FROM stdin;
\.


--
-- Data for Name: cat_categorias; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cat_categorias (id, nombre, slug, padre_id, activo, created_at, updated_at) FROM stdin;
1	ElectrÃ³nica	electronica	\N	t	2026-04-24 09:18:34.007	2026-04-24 09:18:34.007
2	Ropa	ropa	\N	t	2026-04-24 09:18:34.007	2026-04-24 09:18:34.007
3	Hogar	hogar	\N	t	2026-04-24 09:18:34.007	2026-04-24 09:18:34.007
4	Deportes	deportes	\N	t	2026-04-24 09:18:34.007	2026-04-24 09:18:34.007
5	Belleza	belleza	\N	t	2026-04-24 09:18:34.007	2026-04-24 09:18:34.007
6	Juguetes	juguetes	\N	t	2026-04-24 09:18:34.007	2026-04-24 09:18:34.007
\.


--
-- Data for Name: cat_etiquetas; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cat_etiquetas (id, nombre, slug) FROM stdin;
\.


--
-- Data for Name: cat_imagenes_producto; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cat_imagenes_producto (id, producto_id, url, orden, principal) FROM stdin;
64	10	https://picsum.photos/seed/DEMO-SAM-A55-alt/600/600	2	f
65	11	https://picsum.photos/seed/DEMO-SON-WHCH-alt/600/600	2	f
66	12	https://picsum.photos/seed/DEMO-NIK-RUN-alt/600/600	2	f
67	13	https://picsum.photos/seed/DEMO-ADI-TEE-alt/600/600	2	f
68	14	https://picsum.photos/seed/DEMO-LG-MON24-alt/600/600	2	f
69	15	https://picsum.photos/seed/DEMO-APP-AIRP-alt/600/600	2	f
70	16	https://picsum.photos/seed/DEMO-HOG-SET-alt/600/600	2	f
71	17	https://picsum.photos/seed/DEMO-DEP-YOGA-alt/600/600	2	f
72	18	https://picsum.photos/seed/DEMO-SAM-TAB-alt/600/600	2	f
73	19	https://picsum.photos/seed/DEMO-SON-BTSPK-alt/600/600	2	f
74	20	https://picsum.photos/seed/DEMO-APP-WATCH-alt/600/600	2	f
75	21	https://picsum.photos/seed/DEMO-NIK-HOOD-alt/600/600	2	f
76	22	https://picsum.photos/seed/DEMO-ADI-SHORT-alt/600/600	2	f
77	23	https://picsum.photos/seed/DEMO-HOG-LAMP-alt/600/600	2	f
78	24	https://picsum.photos/seed/DEMO-HOG-BLEND-alt/600/600	2	f
79	25	https://picsum.photos/seed/DEMO-DEP-DUMB-alt/600/600	2	f
80	26	https://picsum.photos/seed/DEMO-DEP-BIKE-alt/600/600	2	f
81	27	https://picsum.photos/seed/DEMO-BEL-CREM-alt/600/600	2	f
82	28	https://picsum.photos/seed/DEMO-BEL-PERF-alt/600/600	2	f
43	10	https://images.samsung.com/is/image/samsung/p6pim/pe/sm-a556elvqltp/gallery/pe-galaxy-a55-5g-sm-a556-sm-a556elvqltp-540264675?$1164_776_PNG$	1	t
44	11	https://hiraoka.com.pe/media/catalog/product/w/h/wh-ch520_black.jpg?quality=85&bg-color=255,255,255&fit=bounds&height=560&width=700&canvas=700:560	1	t
45	12	https://media.revistagq.com/photos/699c3b65341b20b19b585219/16:9/w_2560%2Cc_limit/Zapatillas%2520nike.jpg	1	t
46	13	https://dripstore.pe/cdn/shop/files/JD0349_1_APPAREL_Photography_FrontCenterView_white.jpg?v=1736365826&width=980	1	t
47	14	https://media.falabella.com/falabellaPE/132523095_01/w=1200,h=1200,fit=pad	1	t
48	15	https://www.appleperu.pe/wp-content/uploads/1-1-1.jpg	1	t
49	16	https://media.falabella.com/falabellaPE/882249148_3/w=1200,h=1200,fit=pad	1	t
50	17	https://promart.vteximg.com.br/arquivos/ids/850671-1000-1000/image-37477be296034d779a97298cfafd892b.jpg?v=637523002762830000	1	t
51	18	https://images.samsung.com/is/image/samsung/p6pim/pe/sm-x210nzaapeo/gallery/pe-galaxy-tab-a9-plus-sm-x210-sm-x210nzaapeo-538796705?$Q90_1368_1094_F_JPG$	1	t
52	19	https://sony.scene7.com/is/image/sonyglobalsolutions/XB100_Sustainability_Top5-d?$largeImage$&fmt=png-alpha	1	t
53	20	https://images.macrumors.com/t/fmPR7hhFYMZwXKdrOTmgCSXl-5s=/1600x0/article-new/2020/09/apple-watch-se-3-health-features.jpg	1	t
54	21	https://thn.pe/cdn/shop/files/FN3888-010_1.jpg?v=1746552324&width=713	1	t
55	22	https://media.falabella.com/falabellaPE/21350678_5/w=1200,h=1200,fit=pad	1	t
56	23	https://media.falabella.com/falabellaPE/139229812_01/w=1200,h=1200,fit=pad	1	t
57	24	https://media.falabella.com/falabellaPE/770010872_3/w=1200,h=1200,fit=pad	1	t
58	25	https://media.falabella.com/falabellaPE/120001082_01/w=1200,h=1200,fit=pad	1	t
59	26	https://www.maillotmag.com/sites/default/files/galeriaactualidad/casco_alpecin.jpg	1	t
60	27	https://dermotienda.com/media/catalog/product/cache/1f24c58b4a1a3f400182aded02f33e1b/7/1/71ehn2oog4l._sl1500_.jpg	1	t
61	28	https://www.luxtor.pe/recursos/tienda/img/productos/Perfume-Masculino-Homem-Cl%C3%A1sico-Natura-100-ml.webp	1	t
62	29	https://distribuidoranavarrete.com.pe/wp-content/uploads/31018643.jpg	1	t
63	30	https://m.media-amazon.com/images/I/71wHUtvc-SL._AC_SX679_.jpg	1	t
83	29	https://picsum.photos/seed/DEMO-JUG-BLOCK-alt/600/600	2	f
84	30	https://picsum.photos/seed/DEMO-JUG-CAR-alt/600/600	2	f
\.


--
-- Data for Name: cat_marcas; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cat_marcas (id, nombre, activo, created_at) FROM stdin;
1	Samsung	t	2026-04-24 09:18:34.012
2	Nike	t	2026-04-24 09:18:34.012
3	Sony	t	2026-04-24 09:18:34.012
4	Adidas	t	2026-04-24 09:18:34.012
5	Apple	t	2026-04-24 09:18:34.012
6	LG	t	2026-04-24 09:18:34.012
\.


--
-- Data for Name: cat_producto_atributo; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cat_producto_atributo (producto_id, valor_atributo_id) FROM stdin;
\.


--
-- Data for Name: cat_producto_etiqueta; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cat_producto_etiqueta (producto_id, etiqueta_id) FROM stdin;
\.


--
-- Data for Name: cat_productos; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cat_productos (id, sku, nombre, descripcion_corta, descripcion_larga, categoria_id, marca_id, unidad_medida_id, precio_costo, precio_venta, precio_oferta, oferta_inicio, oferta_fin, peso, dimensiones, stock_minimo, activo, created_by, updated_by, created_at, updated_at) FROM stdin;
10	DEMO-SAM-A55	Samsung Galaxy A55	Smartphone 128GB	\N	1	1	1	1200.00	1499.00	\N	\N	\N	\N	\N	5	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
11	DEMO-SON-WHCH	Audifonos Sony WH-CH520	Bluetooth inalambricos	\N	1	3	1	120.00	189.00	\N	\N	\N	\N	\N	8	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
12	DEMO-NIK-RUN	Zapatillas Nike Run	Running hombre	\N	2	2	2	180.00	279.00	\N	\N	\N	\N	\N	6	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
13	DEMO-ADI-TEE	Polo Adidas Essentials	Polo deportivo	\N	2	4	1	35.00	69.00	\N	\N	\N	\N	\N	10	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
14	DEMO-LG-MON24	Monitor LG 24"	Full HD IPS	\N	1	6	1	420.00	589.00	\N	\N	\N	\N	\N	4	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
15	DEMO-APP-AIRP	AirPods (2da Gen)	Audifonos inalambricos	\N	1	5	1	420.00	549.00	\N	\N	\N	\N	\N	5	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
16	DEMO-HOG-SET	Set de Cocina 10 pzas	Ollas antiadherentes	\N	3	\N	1	150.00	239.00	\N	\N	\N	\N	\N	3	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
17	DEMO-DEP-YOGA	Mat de Yoga Pro	Ecologico antideslizante	\N	4	\N	1	45.00	95.00	\N	\N	\N	\N	\N	7	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
18	DEMO-SAM-TAB	Samsung Galaxy Tab A9	Tablet 64GB	\N	1	1	1	540.00	749.00	\N	\N	\N	\N	\N	4	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
19	DEMO-SON-BTSPK	Parlante Sony SRS-XB100	Speaker portatil	\N	1	3	1	110.00	169.00	\N	\N	\N	\N	\N	6	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
20	DEMO-APP-WATCH	Apple Watch SE	Smartwatch GPS	\N	1	5	1	980.00	1299.00	\N	\N	\N	\N	\N	3	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
21	DEMO-NIK-HOOD	Polera Nike Club	Polera de algodon	\N	2	2	1	95.00	159.00	\N	\N	\N	\N	\N	8	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
22	DEMO-ADI-SHORT	Short Adidas Train	Short deportivo	\N	2	4	1	55.00	99.00	\N	\N	\N	\N	\N	9	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
23	DEMO-HOG-LAMP	Lampara LED Escritorio	Luz regulable	\N	3	\N	1	38.00	79.00	\N	\N	\N	\N	\N	6	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
24	DEMO-HOG-BLEND	Licuadora 1.5L	5 velocidades	\N	3	\N	1	145.00	229.00	\N	\N	\N	\N	\N	4	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
25	DEMO-DEP-DUMB	Mancuernas 10kg	Par de mancuernas	\N	4	\N	2	120.00	189.00	\N	\N	\N	\N	\N	5	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
26	DEMO-DEP-BIKE	Casco Ciclismo Pro	Ajuste ergonomico	\N	4	\N	1	70.00	129.00	\N	\N	\N	\N	\N	5	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
27	DEMO-BEL-CREM	Crema Facial Hidratante	Uso diario 50ml	\N	5	\N	1	28.00	59.00	\N	\N	\N	\N	\N	12	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
28	DEMO-BEL-PERF	Perfume Fresh 100ml	Fragancia unisex	\N	5	\N	1	85.00	149.00	\N	\N	\N	\N	\N	7	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
29	DEMO-JUG-BLOCK	Bloques de Construccion	Set 120 piezas	\N	6	\N	1	40.00	89.00	\N	\N	\N	\N	\N	10	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
30	DEMO-JUG-CAR	Auto RC Turbo	Control remoto 2.4G	\N	6	\N	1	95.00	179.00	\N	\N	\N	\N	\N	6	t	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
\.


--
-- Data for Name: cat_unidades_medida; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cat_unidades_medida (id, nombre, abreviatura) FROM stdin;
1	Unidad	u
2	Par	par
3	Kilogramo	kg
4	Litro	lt
\.


--
-- Data for Name: cat_valores_atributo; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cat_valores_atributo (id, atributo_id, valor) FROM stdin;
\.


--
-- Data for Name: cli_clientes; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cli_clientes (id, usuario_id, created_at) FROM stdin;
1	1	2026-04-24 14:42:16.521
2	2	2026-04-26 02:23:47.388
3	3	2026-04-26 16:09:01.636
\.


--
-- Data for Name: cli_direcciones; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cli_direcciones (id, cliente_id, nombre_completo, direccion_linea1, direccion_linea2, ciudad, departamento, codigo_postal, telefono, principal, created_at) FROM stdin;
1	1	Cliente Demo	Av. Demo 123	\N	Trujillo	La Libertad	13001	999999999	t	2026-04-24 10:36:13.396
2	2	Erick Manuel Benitez Ugarte	Av. 2 de Mayo 640 Buenos Aires Sur	\N	Victor Larco Herrera	La Libertad	\N	123456789	t	2026-04-26 02:37:46.693
3	3	Renzo Villalobos	586, Peru, Jirón Diego De Almagro	\N	Trujillo	La Libertad	13001	924654231	t	2026-04-26 16:11:37.965
\.


--
-- Data for Name: cli_historial_navegacion; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cli_historial_navegacion (id, cliente_id, producto_id, fecha_visita) FROM stdin;
\.


--
-- Data for Name: cli_items_lista_deseos; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cli_items_lista_deseos (id, lista_id, producto_id, fecha_agregado) FROM stdin;
\.


--
-- Data for Name: cli_lista_deseos; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cli_lista_deseos (id, cliente_id, nombre, created_at) FROM stdin;
\.


--
-- Data for Name: cli_resenas_producto; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.cli_resenas_producto (id, producto_id, cliente_id, calificacion, comentario, fecha, moderado) FROM stdin;
\.


--
-- Data for Name: configuracion_sistema; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.configuracion_sistema (clave, valor, descripcion, actualizado_por, updated_at) FROM stdin;
\.


--
-- Data for Name: inv_ajustes; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.inv_ajustes (id, codigo, motivo, usuario_id, fecha) FROM stdin;
14	AJU-1777169887484	Ajuste manual de inventario	1	2026-04-26 02:18:07.486
\.


--
-- Data for Name: inv_detalle_ajuste; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.inv_detalle_ajuste (id, ajuste_id, producto_id, cantidad, tipo_ajuste) FROM stdin;
14	14	10	6	positivo
\.


--
-- Data for Name: inv_detalle_orden_compra; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.inv_detalle_orden_compra (id, orden_compra_id, producto_id, cantidad, precio_unitario) FROM stdin;
\.


--
-- Data for Name: inv_movimientos_inventario; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.inv_movimientos_inventario (id, producto_id, tipo, cantidad, motivo, orden_venta_id, usuario_id, created_at) FROM stdin;
1	10	entrada	6	Ajuste manual de inventario	\N	1	2026-04-26 02:18:07.488
2	10	reserva	10	Reserva por orden ORD-1777171066688	\N	\N	2026-04-26 02:37:46.697
3	11	reserva	10	Reserva por orden ORD-1777171066688	\N	\N	2026-04-26 02:37:46.699
4	30	reserva	2	Reserva por orden ORD-1777219948605	\N	\N	2026-04-26 16:12:28.616
5	28	reserva	4	Reserva por orden ORD-1777219948605	\N	\N	2026-04-26 16:12:28.618
6	24	reserva	1	Reserva por orden ORD-1777219948605	\N	\N	2026-04-26 16:12:28.619
7	25	reserva	1	Reserva por orden ORD-1777219948605	\N	\N	2026-04-26 16:12:28.621
8	16	reserva	7	Reserva por orden ORD-1777220195434	\N	\N	2026-04-26 16:16:35.439
9	20	reserva	8	Reserva por orden ORD-1777220195434	\N	\N	2026-04-26 16:16:35.441
10	25	reserva	6	Reserva por orden ORD-1777220977273	\N	\N	2026-04-26 16:29:37.277
11	26	reserva	11	Reserva por orden ORD-1777220977273	\N	\N	2026-04-26 16:29:37.28
12	29	reserva	23	Reserva por orden ORD-1777220977273	\N	\N	2026-04-26 16:29:37.281
13	18	reserva	4	Reserva por orden ORD-1777222775878	\N	\N	2026-04-26 16:59:35.883
14	17	reserva	2	Reserva por orden ORD-1777222775878	\N	\N	2026-04-26 16:59:35.884
15	27	reserva	1	Reserva por orden ORD-1777222852341	\N	\N	2026-04-26 17:00:52.344
17	18	salida	4	Salida por orden entregada ORD-1777222775878	\N	\N	2026-04-26 17:01:29.028
18	17	salida	2	Salida por orden entregada ORD-1777222775878	\N	\N	2026-04-26 17:01:29.029
20	27	salida	1	Salida por orden entregada ORD-1777222852341	\N	\N	2026-04-26 17:01:47.571
21	12	reserva	1	Reserva por orden ORD-1777223543815	\N	\N	2026-04-26 17:12:23.82
22	16	salida	7	Salida por orden entregada ORD-1777220195434	\N	\N	2026-04-26 17:12:58.083
23	20	salida	8	Salida por orden entregada ORD-1777220195434	\N	\N	2026-04-26 17:12:58.084
24	12	liberacion	1	Liberación por orden cancelada ORD-1777223543815	\N	\N	2026-04-26 17:13:02.885
25	10	reserva	1	Reserva por orden ORD-1777351637180	\N	\N	2026-04-28 04:47:17.19
\.


--
-- Data for Name: inv_ordenes_compra; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.inv_ordenes_compra (id, proveedor_id, fecha_orden, fecha_esperada, estado, total, created_by) FROM stdin;
\.


--
-- Data for Name: inv_proveedores; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.inv_proveedores (id, razon_social, ruc, email, telefono, direccion, activo) FROM stdin;
\.


--
-- Data for Name: inv_recepciones; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.inv_recepciones (id, orden_compra_id, fecha_recepcion, usuario_id, observaciones) FROM stdin;
\.


--
-- Data for Name: inv_stock_producto; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.inv_stock_producto (id, producto_id, stock_fisico, stock_reservado, updated_at) FROM stdin;
12	13	44	0	2026-04-24 10:41:06.282
13	14	12	0	2026-04-24 10:41:06.282
14	15	14	0	2026-04-24 10:41:06.282
18	19	24	0	2026-04-24 10:41:06.282
20	21	19	0	2026-04-24 10:41:06.282
21	22	21	0	2026-04-24 10:41:06.282
22	23	16	0	2026-04-24 10:41:06.282
10	11	25	0	2026-04-26 02:38:53.07
29	30	10	0	2026-04-26 16:17:19.807
27	28	14	0	2026-04-26 16:17:19.808
23	24	12	0	2026-04-26 16:17:19.809
24	25	4	0	2026-04-26 16:46:02.205
25	26	3	0	2026-04-26 16:46:02.207
28	29	3	0	2026-04-26 16:46:02.207
17	18	11	0	2026-04-26 17:01:29.027
16	17	25	0	2026-04-26 17:01:29.029
26	27	29	0	2026-04-26 17:01:47.57
15	16	2	0	2026-04-26 17:12:58.081
19	20	0	0	2026-04-26 17:12:58.083
11	12	18	0	2026-04-26 17:13:02.884
9	10	18	1	2026-04-28 04:47:17.186
\.


--
-- Data for Name: monedas; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.monedas (id, codigo, nombre, simbolo, activo) FROM stdin;
1	PEN	Sol Peruano	S/	t
2	USD	DÃ³lar Americano	$	t
\.


--
-- Data for Name: ord_carritos; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.ord_carritos (id, cliente_id, session_id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: ord_estados_orden; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.ord_estados_orden (id, nombre, codigo) FROM stdin;
1	Pendiente pago	PENDING_PAY
2	Pagada	PAID
3	En proceso	PROCESSING
4	Enviada	SHIPPED
5	Entregada	DELIVERED
6	Cancelada	CANCELLED
7	Devuelta	RETURNED
\.


--
-- Data for Name: ord_historial_estados; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.ord_historial_estados (id, orden_id, estado_id, usuario_id, comentario, created_at) FROM stdin;
1	11	2	1	\N	2026-04-25 23:08:30.139
2	8	1	1	\N	2026-04-26 01:19:43.036
3	13	1	\N	Orden creada desde checkout	2026-04-26 02:37:46.707
4	13	5	1	\N	2026-04-26 02:38:53.067
5	14	1	\N	Orden creada desde checkout	2026-04-26 16:12:28.628
6	15	1	\N	Orden creada desde checkout	2026-04-26 16:16:35.448
7	14	5	1	\N	2026-04-26 16:17:19.805
8	15	4	1	\N	2026-04-26 16:17:22.668
9	16	1	\N	Orden creada desde checkout	2026-04-26 16:29:37.285
10	16	5	1	\N	2026-04-26 16:46:02.203
11	17	1	\N	Orden creada desde checkout	2026-04-26 16:59:35.889
12	18	1	\N	Orden creada desde checkout	2026-04-26 17:00:52.346
13	17	5	1	\N	2026-04-26 17:01:29.031
14	18	3	1	\N	2026-04-26 17:01:33.279
15	18	5	1	\N	2026-04-26 17:01:47.573
16	19	1	\N	Orden creada desde checkout	2026-04-26 17:12:23.827
17	15	5	1	\N	2026-04-26 17:12:58.085
18	19	6	1	\N	2026-04-26 17:13:02.886
19	20	1	\N	Orden creada desde checkout	2026-04-28 04:47:17.202
20	20	2	\N	Pago confirmado en pasarela simulada	2026-04-28 04:47:17.22
\.


--
-- Data for Name: ord_items_carrito; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.ord_items_carrito (id, carrito_id, producto_id, cantidad, variante_seleccionada, precio_unitario, created_at) FROM stdin;
\.


--
-- Data for Name: ord_items_orden; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.ord_items_orden (id, orden_id, producto_id, cantidad, precio_unitario, variante_seleccionada) FROM stdin;
8	7	10	1	1499.00	\N
9	7	15	1	549.00	\N
10	8	14	1	589.00	\N
11	9	12	2	279.00	\N
12	10	17	2	95.00	\N
13	11	10	1	1499.00	\N
14	12	16	1	239.00	\N
15	13	10	10	1499.00	\N
16	13	11	10	189.00	\N
17	14	30	2	179.00	\N
18	14	28	4	149.00	\N
19	14	24	1	229.00	\N
20	14	25	1	189.00	\N
21	15	16	7	239.00	\N
22	15	20	8	1299.00	\N
23	16	25	6	189.00	\N
24	16	26	11	129.00	\N
25	16	29	23	89.00	\N
26	17	18	4	749.00	\N
27	17	17	2	95.00	\N
28	18	27	1	59.00	\N
29	19	12	1	279.00	\N
30	20	10	1	1499.00	\N
\.


--
-- Data for Name: ord_metodos_envio; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.ord_metodos_envio (id, nombre, costo, tiempo_estimado_dias, activo) FROM stdin;
1	EnvÃ­o estÃ¡ndar	10.00	5	t
2	EnvÃ­o express	25.00	2	t
3	Recojo en tienda	0.00	0	t
\.


--
-- Data for Name: ord_ordenes; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.ord_ordenes (id, codigo, cliente_id, estado_id, subtotal, impuestos, total, direccion_envio_id, metodo_envio_id, metodo_pago, pago_referencia, fecha_orden, fecha_pago, fecha_envio, fecha_entrega, notas, created_at, updated_at) FROM stdin;
7	DEMO-ORD-0001	1	2	1768.00	318.24	2086.24	1	1	tarjeta	\N	2026-04-23 10:41:06.282	\N	\N	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
9	DEMO-ORD-0003	1	4	348.00	62.64	410.64	1	1	plin	\N	2026-04-17 10:41:06.282	\N	\N	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
10	DEMO-ORD-0004	1	5	190.00	34.20	224.20	1	3	efectivo	\N	2026-04-14 10:41:06.282	\N	\N	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
12	DEMO-ORD-0006	1	6	239.00	43.02	282.02	1	1	tarjeta	\N	2026-04-09 10:41:06.282	\N	\N	\N	\N	2026-04-24 10:41:06.282	2026-04-24 10:41:06.282
11	DEMO-ORD-0005	1	2	1499.00	269.82	1768.82	1	2	tarjeta	\N	2026-04-22 10:41:06.282	\N	\N	\N	\N	2026-04-24 10:41:06.282	2026-04-25 23:08:30.13
8	DEMO-ORD-0002	1	1	589.00	106.02	695.02	1	2	yape	\N	2026-04-21 10:41:06.282	\N	\N	\N	\N	2026-04-24 10:41:06.282	2026-04-26 01:19:43.028
13	ORD-1777171066688	2	5	16880.00	3038.40	19918.40	2	\N	tarjeta	\N	2026-04-26 02:37:46.701	\N	\N	\N	\N	2026-04-26 02:37:46.701	2026-04-26 02:38:53.064
14	ORD-1777219948605	3	5	1372.00	246.96	1618.96	3	\N	transferencia	\N	2026-04-26 16:12:28.623	\N	\N	\N	\N	2026-04-26 16:12:28.623	2026-04-26 16:17:19.803
16	ORD-1777220977273	3	5	4600.00	828.00	5428.00	3	\N	tarjeta	\N	2026-04-26 16:29:37.282	\N	\N	\N	\N	2026-04-26 16:29:37.282	2026-04-26 16:46:02.195
17	ORD-1777222775878	2	5	3186.00	573.48	3759.48	2	2	transferencia	\N	2026-04-26 16:59:35.885	\N	\N	\N	\N	2026-04-26 16:59:35.885	2026-04-26 17:01:29.03
18	ORD-1777222852341	2	5	59.00	10.62	69.62	2	3	yape	\N	2026-04-26 17:00:52.344	\N	\N	\N	\N	2026-04-26 17:00:52.344	2026-04-26 17:01:47.572
15	ORD-1777220195434	3	5	12065.00	2171.70	14236.70	3	\N	transferencia	\N	2026-04-26 16:16:35.443	\N	\N	\N	\N	2026-04-26 16:16:35.443	2026-04-26 17:12:58.084
19	ORD-1777223543815	3	6	279.00	50.22	329.22	3	1	plin	\N	2026-04-26 17:12:23.821	\N	\N	\N	\N	2026-04-26 17:12:23.821	2026-04-26 17:13:02.885
20	ORD-1777351637180	3	2	1499.00	269.82	1768.82	3	1	tarjeta	SIM-ORD-1777351637180-1777351637212	2026-04-28 04:47:17.193	2026-04-28 04:47:17.212	\N	\N	\N	2026-04-28 04:47:17.193	2026-04-28 04:47:17.219
\.


--
-- Data for Name: ord_pagos; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.ord_pagos (id, orden_id, monto, metodo_pago, referencia, estado, fecha_pago, created_at) FROM stdin;
1	20	1768.82	tarjeta	SIM-ORD-1777351637180-1777351637212	pagado	2026-04-28 04:47:17.212	2026-04-28 04:47:17.2
\.


--
-- Data for Name: ord_transacciones_pago; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.ord_transacciones_pago (id, pago_id, transaccion_id, gateway_respuesta, created_at) FROM stdin;
1	1	sim-20-1777351637212	{"email": "jdou2019@gmail.com", "estado": "pagado", "gateway": "simulado", "reference": "SIM-ORD-1777351637180-1777351637212", "card_brand": "VISA", "card_last4": "1111", "card_holder": "Daniel Ugarte", "processed_at": "2026-04-28T04:47:17.212Z"}	2026-04-28 04:47:17.215
\.


--
-- Data for Name: refresh_token; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.refresh_token (id, token, usuario_id, expires_at, revoked, created_at) FROM stdin;
1	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MDQxNzM2LCJleHAiOjE3Nzc2NDY1MzZ9.r4r8PxDdLWU_ebUwXCZ5CesFtid9ZXFVq633eoyRtz8	1	2026-05-01 14:42:16.529	f	2026-04-24 14:42:16.531
2	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MDQxODA0LCJleHAiOjE3Nzc2NDY2MDR9.kDoQ2hkZG_MaMihK1ydYilxkAEG9214aPBAnLJX7xXk	1	2026-05-01 14:43:24.949	t	2026-04-24 14:43:24.951
3	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTU4NTAxLCJleHAiOjE3Nzc3NjMzMDF9.YxeERcBpdhVSAl8CIWUIax9mMM_2qc9QuWNEMygP_ZA	1	2026-05-02 23:08:21.914	t	2026-04-25 23:08:21.916
4	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTY1OTU3LCJleHAiOjE3Nzc3NzA3NTd9.DCRuQzKJJvNE5V0vT320RIt5tCdCLiyNc3XkbidMF_U	1	2026-05-03 01:12:37.62	t	2026-04-26 01:12:37.621
5	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTY3ODM1LCJleHAiOjE3Nzc3NzI2MzV9.ycZOiefVw_SrbyW1iQtoesS-uuN_Or-dwoXxnOAZL2Q	1	2026-05-03 01:43:55.061	t	2026-04-26 01:43:55.069
6	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTY4OTcwLCJleHAiOjE3Nzc3NzM3NzB9.1e1ukLjK_CNh_Cm5eigZzQJa6_qlovUcbd6NlrRXpio	1	2026-05-03 02:02:50.714	t	2026-04-26 02:02:50.717
7	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTY5MzgwLCJleHAiOjE3Nzc3NzQxODB9._JmrnVzYt-ZB8Dyc-qROcS9q2wjSHo6WJyk63pQmpaU	1	2026-05-03 02:09:40.458	t	2026-04-26 02:09:40.461
8	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTY5NzMxLCJleHAiOjE3Nzc3NzQ1MzF9.VuCjRhlEt3W-xiOhfFjbCWlqrzhhIBxok_-2OBWUy8A	1	2026-05-03 02:15:31.569	t	2026-04-26 02:15:31.572
9	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTcwMTE5LCJleHAiOjE3Nzc3NzQ5MTl9.CTDvLAMMo9WQRPJ0UXEOkap7qKJqmSw6gAeJZJ9PUG4	1	2026-05-03 02:21:59.539	t	2026-04-26 02:21:59.543
10	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiaWF0IjoxNzc3MTcwMjI3LCJleHAiOjE3Nzc3NzUwMjd9.YHn0sZzRh_1XGYyzqKqi6XRF2C02eqUEokMpb_5ur88	2	2026-05-03 02:23:47.386	f	2026-04-26 02:23:47.39
11	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiaWF0IjoxNzc3MTcwMjM1LCJleHAiOjE3Nzc3NzUwMzV9.vIDOlvR_EmexTqis4oC5DCzbxyvwTq_n-CmZBLVEmIc	2	2026-05-03 02:23:55.12	t	2026-04-26 02:23:55.125
12	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTcwMzQzLCJleHAiOjE3Nzc3NzUxNDN9.5ZER68KSsiIIoI4lQQVZn-INszJunP73N_A68ZvnO2w	1	2026-05-03 02:25:43.329	t	2026-04-26 02:25:43.332
13	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiaWF0IjoxNzc3MTcwNDEzLCJleHAiOjE3Nzc3NzUyMTN9.fwGS53rwMdPhyl8RpHPbtjjUOl9RwS2IDi57z-W-pwM	2	2026-05-03 02:26:53.381	t	2026-04-26 02:26:53.383
14	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTcwNTAzLCJleHAiOjE3Nzc3NzUzMDN9.lFeqwEgs6N6lCAmeeq4-xnzlMXOl882SyZBI8XoKEzQ	1	2026-05-03 02:28:23.067	t	2026-04-26 02:28:23.07
15	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiaWF0IjoxNzc3MTcwNTIxLCJleHAiOjE3Nzc3NzUzMjF9.XIuslVuI1n0mhzUXDv40ohJgNAs63W7ew5QrzJeiViE	2	2026-05-03 02:28:41.877	t	2026-04-26 02:28:41.881
16	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTcwNzAzLCJleHAiOjE3Nzc3NzU1MDN9.izEXeYS3dtVNjb6FrDLUI1mbCbIB0FMKemMrdP5Bu_E	1	2026-05-03 02:31:43.232	t	2026-04-26 02:31:43.233
17	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiaWF0IjoxNzc3MTcxMDM4LCJleHAiOjE3Nzc3NzU4Mzh9.LLtJzWejn73L99GWXVAFdtqVQQ0WyR_bnS37LXunZc0	2	2026-05-03 02:37:18.665	t	2026-04-26 02:37:18.666
18	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTcxMDg1LCJleHAiOjE3Nzc3NzU4ODV9.H13q9QbKv9i152u8rLMYpDupMKkmbnWPzEeBP1Y3K3k	1	2026-05-03 02:38:05.966	t	2026-04-26 02:38:05.967
19	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MTcxNjg3LCJleHAiOjE3Nzc3NzY0ODd9.rZ_itLNYWsiBJ3ppc-hKiGD_BkFVd4J9P93EaApAdrg	1	2026-05-03 02:48:07.449	t	2026-04-26 02:48:07.451
20	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjE0ODI4LCJleHAiOjE3Nzc4MTk2Mjh9.bejgLVy9IM9-g3nmDFpzSRtLBem7Tnc47J_n_GZO1rc	1	2026-05-03 14:47:08.563	t	2026-04-26 14:47:08.564
21	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjE2MDk0LCJleHAiOjE3Nzc4MjA4OTR9.Neq7kEOR5wP68iLgLiUDwZBGeJodMTnjbgKmErHd9M4	1	2026-05-03 15:08:14.615	t	2026-04-26 15:08:14.617
22	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjE3MTU0LCJleHAiOjE3Nzc4MjE5NTR9.LdnRfg4iaiETrIyrEPOjac_bGqZpajA7vsoLLq_4zFU	1	2026-05-03 15:25:54.487	t	2026-04-26 15:25:54.488
23	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjE5NDA4LCJleHAiOjE3Nzc4MjQyMDh9.qK4kkCKyhDblrAt6NGvOo3G4ZlAQLy9VhU3HXoDXa1U	1	2026-05-03 16:03:28.068	f	2026-04-26 16:03:28.071
24	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjE5NTcyLCJleHAiOjE3Nzc4MjQzNzJ9.bzbPmUo581g53lPL4x8JJPapxwvmhFc5z_yQT_avhck	1	2026-05-03 16:06:12.093	t	2026-04-26 16:06:12.094
25	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MjE5NzQxLCJleHAiOjE3Nzc4MjQ1NDF9.TbDR7xtyj6RS_NZfYvTiy7sC_qZKi9Ybp9LGPtMPL5U	3	2026-05-03 16:09:01.637	f	2026-04-26 16:09:01.638
26	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MjE5NzUwLCJleHAiOjE3Nzc4MjQ1NTB9.iF5V5qoMAOnf_vIhQ9COeOx2IKp6-lJmouO3E8W2O30	3	2026-05-03 16:09:10.794	t	2026-04-26 16:09:10.795
27	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjE5OTcxLCJleHAiOjE3Nzc4MjQ3NzF9.RlC9NVe8lFVqew9IxhVBI66jpVzv-bL4zqq1tuCsCyM	1	2026-05-03 16:12:51.407	f	2026-04-26 16:12:51.408
28	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MjIwMTMwLCJleHAiOjE3Nzc4MjQ5MzB9.WoG_eIB5xxBfq-veTEGimm7A4G-__iy-JLljyzTPRXM	3	2026-05-03 16:15:30.207	t	2026-04-26 16:15:30.208
29	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjIwMjI3LCJleHAiOjE3Nzc4MjUwMjd9.1g4jhQlkYYvhlThtDkP_DbufpRl3aqTJd7FGXstcm1c	1	2026-05-03 16:17:07.694	t	2026-04-26 16:17:07.696
30	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjIwNzk4LCJleHAiOjE3Nzc4MjU1OTh9.qHZukJfWiRLymZQesAOnjEZXrKK4FcIQ4W5OSc9q4SA	1	2026-05-03 16:26:38.392	t	2026-04-26 16:26:38.393
31	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MjIwODY4LCJleHAiOjE3Nzc4MjU2Njh9.PnpjnUs6ignQnCN-SJKamxSC6Mwfw8FeVCCNlwLrfBc	3	2026-05-03 16:27:48.03	t	2026-04-26 16:27:48.031
32	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjIxMDAzLCJleHAiOjE3Nzc4MjU4MDN9.CTCtWKUjAXCe4AQvmzdhgU6tbfbYYRdge-ziJGE2g8Y	1	2026-05-03 16:30:03.835	f	2026-04-26 16:30:03.837
33	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjIxMDk0LCJleHAiOjE3Nzc4MjU4OTR9.rkzMFqVUYzPAhG6Amkg481FDiVvJrs_XoD4glcXNIF8	1	2026-05-03 16:31:34.323	t	2026-04-26 16:31:34.325
34	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjIxNzc0LCJleHAiOjE3Nzc4MjY1NzR9.YBnZvDUrCd2eQ89bupgd1Vsc_vH44aHU31hb0G1vDOE	1	2026-05-03 16:42:54.304	t	2026-04-26 16:42:54.305
35	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MiwiaWF0IjoxNzc3MjIyNzA2LCJleHAiOjE3Nzc4Mjc1MDZ9.suTR3myERGROvWEvqvsdwcZiF0VN7oUIcE1lwFRP4Ko	2	2026-05-03 16:58:26.836	t	2026-04-26 16:58:26.838
36	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjIyODYzLCJleHAiOjE3Nzc4Mjc2NjN9.awwSvEcQ8WmZih2Rwweh6qIEwjTPgPYcHOnpyCT_V_A	1	2026-05-03 17:01:03.087	t	2026-04-26 17:01:03.087
37	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MjIzNTMwLCJleHAiOjE3Nzc4MjgzMzB9.vR_r70wH8Gcdc2SQ-NYgnc6YCmxSfuD3baYVMLN-2DU	3	2026-05-03 17:12:10.336	t	2026-04-26 17:12:10.337
38	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjIzNTYyLCJleHAiOjE3Nzc4MjgzNjJ9.LFRUPY2nVZIP9p7yK1SDP8OdR2d2opsJU9_j5wF30co	1	2026-05-03 17:12:42.289	f	2026-04-26 17:12:42.29
39	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjI0MTcyLCJleHAiOjE3Nzc4Mjg5NzJ9.Q_VursCoZyopQLbtjjnbL1TpNaYxEMJoqTAaOBoN6Mg	1	2026-05-03 17:22:52.616	t	2026-04-26 17:22:52.617
40	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjI0ODE1LCJleHAiOjE3Nzc4Mjk2MTV9.wbgUFmflfhrIXq26g51viEHxhfuj5d0N7p9OWrvc9zg	1	2026-05-03 17:33:35.575	t	2026-04-26 17:33:35.577
41	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjI1MzQyLCJleHAiOjE3Nzc4MzAxNDJ9.Qo7lhDUi06e5V28l-2-7CtPDoSSbj11o5g3Xz0JrCm0	1	2026-05-03 17:42:22.73	t	2026-04-26 17:42:22.731
42	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjI1NTc2LCJleHAiOjE3Nzc4MzAzNzZ9.0Jg4w2rywpCgMggtlzM4de8c3QWnldZvxB5b_ehv7cg	1	2026-05-03 17:46:16.231	t	2026-04-26 17:46:16.232
43	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MjI1NzE5LCJleHAiOjE3Nzc4MzA1MTl9.p-7uotOMJcUIn7-7-I5HrYmpMdk4EnetcpbyDlc2z_g	1	2026-05-03 17:48:39.578	f	2026-04-26 17:48:39.579
44	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MzA5Mjk1LCJleHAiOjE3Nzc5MTQwOTV9.X84HXg7YnA4MAJyCdDi7Rdx4jZknK-uT7CMnPqGEKZw	1	2026-05-04 17:01:35.688	f	2026-04-27 17:01:35.689
45	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MzEyODg1LCJleHAiOjE3Nzc5MTc2ODV9.yB4tDHHMTni-Sp4SsYOePvlxZEQNVSmJhnQXMa3sp1g	3	2026-05-04 18:01:25.655	t	2026-04-27 18:01:25.657
46	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MzE0MDY4LCJleHAiOjE3Nzc5MTg4Njh9.b1fG1tklvB4KlX0CR52oG_2MmNe7tmCgsgUktIh_V_w	3	2026-05-04 18:21:08.194	t	2026-04-27 18:21:08.196
47	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MzE0ODM0LCJleHAiOjE3Nzc5MTk2MzR9._weTzi-O-FO7B7Emf4MmXOUoJ7SlK1_XS9oEDTUwVRk	3	2026-05-04 18:33:54.45	t	2026-04-27 18:33:54.451
48	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MzQ2NjEwLCJleHAiOjE3Nzc5NTE0MTB9.14QCbD1fXr4MjENr__fVImeWZ1_gzQj1mj4-4EMbZxU	1	2026-05-05 03:23:30.821	t	2026-04-28 03:23:30.822
49	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MzQ2NjI5LCJleHAiOjE3Nzc5NTE0Mjl9.pZvQCi8bS894TNFC9a3kkQ8jCJbLOEu95qEjLUd4nB4	3	2026-05-05 03:23:49.497	f	2026-04-28 03:23:49.498
50	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MzQ4Mzg2LCJleHAiOjE3Nzc5NTMxODZ9.IkY605I223ELPljtZFXYGuGSOiQAWjoBSejMQhZOf-0	3	2026-05-05 03:53:06.689	t	2026-04-28 03:53:06.689
51	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MzUwODg3LCJleHAiOjE3Nzc5NTU2ODd9.nihaTiVNFadQck683OsMrAPBOXUwK2gKWbSB_wjKrlo	3	2026-05-05 04:34:47.712	f	2026-04-28 04:34:47.712
52	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MzUxNTU4LCJleHAiOjE3Nzc5NTYzNTh9.cm9UdyEcNbqToPtyyxk5R-IQWLoYnk5ZPaHfuACpExA	3	2026-05-05 04:45:58.472	f	2026-04-28 04:45:58.473
53	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MywiaWF0IjoxNzc3MzUxODc2LCJleHAiOjE3Nzc5NTY2NzZ9.DE134vU1r4MVmg57GLSFr16zbHHdir-aVls0oCC4tX8	3	2026-05-05 04:51:16.549	t	2026-04-28 04:51:16.55
54	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MzUyMDM4LCJleHAiOjE3Nzc5NTY4Mzh9.c5DjfXgTIZouOF7vUMmW6MnqdzVYDLhfQLeW8qoYyBU	1	2026-05-05 04:53:58.676	f	2026-04-28 04:53:58.676
55	eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwiaWF0IjoxNzc3MzUyNTg0LCJleHAiOjE3Nzc5NTczODR9.3HwVsZ8hcduVEHb9y3uTeOIyTnxg8t1QFFWGZImgD7Y	1	2026-05-05 05:03:04.024	t	2026-04-28 05:03:04.025
\.


--
-- Data for Name: seg_permisos; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.seg_permisos (id, modulo, accion) FROM stdin;
1	productos	leer
2	productos	crear
3	productos	editar
4	productos	eliminar
5	ordenes	leer
6	ordenes	cambiar_estado
7	ordenes	cancelar
8	clientes	leer
9	clientes	editar
10	inventario	gestionar
11	reportes	generar
12	dashboard	ver
\.


--
-- Data for Name: seg_rol_permiso; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.seg_rol_permiso (rol_id, permiso_id) FROM stdin;
2	1
2	2
2	3
2	4
2	5
2	6
2	7
2	8
2	9
2	10
2	11
2	12
\.


--
-- Data for Name: seg_roles; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.seg_roles (id, nombre, descripcion) FROM stdin;
1	cliente	Comprador del sistema
2	administrador	Acceso total
3	gerente_ventas	GestiÃ³n de ventas y reportes
4	gerente_inventario	GestiÃ³n de productos e inventario
5	vendedor	AtenciÃ³n al cliente y seguimiento de Ã³rdenes
\.


--
-- Data for Name: seg_usuarios; Type: TABLE DATA; Schema: public; Owner: ecommerce_user
--

COPY public.seg_usuarios (id, email, password_hash, nombre, apellido, telefono, rol_id, activo, email_verificado, reset_token, reset_expires, created_at, updated_at) FROM stdin;
2	jdou2004@gmail.com	$2b$12$nIYPi4dRg8xQmGP8mCiptOHPJxMwOnkKVLkdfQkoRMgRkgmPAeCNC	Erick	Benitez	\N	1	t	f	\N	\N	2026-04-26 02:23:47.384	2026-04-26 02:23:47.384
1	admin@ecommerce.com	$2b$12$ColqfyZF0SEBaVGZ/muR3ePDBxbvgqcCVONLCnfURI4QClNeSgI4u	Admin	Sistema	999999999	2	t	f	\N	\N	2026-04-24 14:42:16.514	2026-04-26 14:48:38.478
3	jdou2019@gmail.com	$2b$12$3Tl304kU0ajamFoGATPtduCMCWbPYHb/IOdl9/tPiE.xyhSRygCTu	Renzo	Villalobos	924654231	1	t	f	\N	\N	2026-04-26 16:09:01.627	2026-04-26 16:09:25.858
\.


--
-- Name: auditoria_registro_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.auditoria_registro_id_seq', 1, false);


--
-- Name: cat_atributos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cat_atributos_id_seq', 1, false);


--
-- Name: cat_categorias_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cat_categorias_id_seq', 6, true);


--
-- Name: cat_etiquetas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cat_etiquetas_id_seq', 1, false);


--
-- Name: cat_imagenes_producto_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cat_imagenes_producto_id_seq', 84, true);


--
-- Name: cat_marcas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cat_marcas_id_seq', 6, true);


--
-- Name: cat_productos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cat_productos_id_seq', 30, true);


--
-- Name: cat_unidades_medida_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cat_unidades_medida_id_seq', 4, true);


--
-- Name: cat_valores_atributo_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cat_valores_atributo_id_seq', 1, false);


--
-- Name: cli_clientes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cli_clientes_id_seq', 3, true);


--
-- Name: cli_direcciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cli_direcciones_id_seq', 3, true);


--
-- Name: cli_historial_navegacion_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cli_historial_navegacion_id_seq', 1, false);


--
-- Name: cli_items_lista_deseos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cli_items_lista_deseos_id_seq', 1, false);


--
-- Name: cli_lista_deseos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cli_lista_deseos_id_seq', 1, false);


--
-- Name: cli_resenas_producto_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.cli_resenas_producto_id_seq', 1, false);


--
-- Name: inv_ajustes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.inv_ajustes_id_seq', 14, true);


--
-- Name: inv_detalle_ajuste_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.inv_detalle_ajuste_id_seq', 14, true);


--
-- Name: inv_detalle_orden_compra_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.inv_detalle_orden_compra_id_seq', 1, false);


--
-- Name: inv_movimientos_inventario_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.inv_movimientos_inventario_id_seq', 25, true);


--
-- Name: inv_ordenes_compra_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.inv_ordenes_compra_id_seq', 1, false);


--
-- Name: inv_proveedores_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.inv_proveedores_id_seq', 1, false);


--
-- Name: inv_recepciones_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.inv_recepciones_id_seq', 1, false);


--
-- Name: inv_stock_producto_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.inv_stock_producto_id_seq', 39, true);


--
-- Name: monedas_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.monedas_id_seq', 2, true);


--
-- Name: ord_carritos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.ord_carritos_id_seq', 1, false);


--
-- Name: ord_estados_orden_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.ord_estados_orden_id_seq', 7, true);


--
-- Name: ord_historial_estados_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.ord_historial_estados_id_seq', 20, true);


--
-- Name: ord_items_carrito_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.ord_items_carrito_id_seq', 1, false);


--
-- Name: ord_items_orden_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.ord_items_orden_id_seq', 30, true);


--
-- Name: ord_metodos_envio_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.ord_metodos_envio_id_seq', 3, true);


--
-- Name: ord_ordenes_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.ord_ordenes_id_seq', 20, true);


--
-- Name: ord_pagos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.ord_pagos_id_seq', 1, true);


--
-- Name: ord_transacciones_pago_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.ord_transacciones_pago_id_seq', 1, true);


--
-- Name: refresh_token_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.refresh_token_id_seq', 55, true);


--
-- Name: seg_permisos_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.seg_permisos_id_seq', 12, true);


--
-- Name: seg_roles_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.seg_roles_id_seq', 5, true);


--
-- Name: seg_usuarios_id_seq; Type: SEQUENCE SET; Schema: public; Owner: ecommerce_user
--

SELECT pg_catalog.setval('public.seg_usuarios_id_seq', 3, true);


--
-- Name: auditoria_registro auditoria_registro_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.auditoria_registro
    ADD CONSTRAINT auditoria_registro_pkey PRIMARY KEY (id);


--
-- Name: cat_atributos cat_atributos_nombre_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_atributos
    ADD CONSTRAINT cat_atributos_nombre_key UNIQUE (nombre);


--
-- Name: cat_atributos cat_atributos_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_atributos
    ADD CONSTRAINT cat_atributos_pkey PRIMARY KEY (id);


--
-- Name: cat_categorias cat_categorias_nombre_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_categorias
    ADD CONSTRAINT cat_categorias_nombre_key UNIQUE (nombre);


--
-- Name: cat_categorias cat_categorias_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_categorias
    ADD CONSTRAINT cat_categorias_pkey PRIMARY KEY (id);


--
-- Name: cat_categorias cat_categorias_slug_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_categorias
    ADD CONSTRAINT cat_categorias_slug_key UNIQUE (slug);


--
-- Name: cat_etiquetas cat_etiquetas_nombre_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_etiquetas
    ADD CONSTRAINT cat_etiquetas_nombre_key UNIQUE (nombre);


--
-- Name: cat_etiquetas cat_etiquetas_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_etiquetas
    ADD CONSTRAINT cat_etiquetas_pkey PRIMARY KEY (id);


--
-- Name: cat_etiquetas cat_etiquetas_slug_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_etiquetas
    ADD CONSTRAINT cat_etiquetas_slug_key UNIQUE (slug);


--
-- Name: cat_imagenes_producto cat_imagenes_producto_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_imagenes_producto
    ADD CONSTRAINT cat_imagenes_producto_pkey PRIMARY KEY (id);


--
-- Name: cat_marcas cat_marcas_nombre_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_marcas
    ADD CONSTRAINT cat_marcas_nombre_key UNIQUE (nombre);


--
-- Name: cat_marcas cat_marcas_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_marcas
    ADD CONSTRAINT cat_marcas_pkey PRIMARY KEY (id);


--
-- Name: cat_producto_atributo cat_producto_atributo_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_producto_atributo
    ADD CONSTRAINT cat_producto_atributo_pkey PRIMARY KEY (producto_id, valor_atributo_id);


--
-- Name: cat_producto_etiqueta cat_producto_etiqueta_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_producto_etiqueta
    ADD CONSTRAINT cat_producto_etiqueta_pkey PRIMARY KEY (producto_id, etiqueta_id);


--
-- Name: cat_productos cat_productos_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_productos
    ADD CONSTRAINT cat_productos_pkey PRIMARY KEY (id);


--
-- Name: cat_productos cat_productos_sku_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_productos
    ADD CONSTRAINT cat_productos_sku_key UNIQUE (sku);


--
-- Name: cat_unidades_medida cat_unidades_medida_nombre_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_unidades_medida
    ADD CONSTRAINT cat_unidades_medida_nombre_key UNIQUE (nombre);


--
-- Name: cat_unidades_medida cat_unidades_medida_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_unidades_medida
    ADD CONSTRAINT cat_unidades_medida_pkey PRIMARY KEY (id);


--
-- Name: cat_valores_atributo cat_valores_atributo_atributo_id_valor_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_valores_atributo
    ADD CONSTRAINT cat_valores_atributo_atributo_id_valor_key UNIQUE (atributo_id, valor);


--
-- Name: cat_valores_atributo cat_valores_atributo_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_valores_atributo
    ADD CONSTRAINT cat_valores_atributo_pkey PRIMARY KEY (id);


--
-- Name: cli_clientes cli_clientes_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_clientes
    ADD CONSTRAINT cli_clientes_pkey PRIMARY KEY (id);


--
-- Name: cli_clientes cli_clientes_usuario_id_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_clientes
    ADD CONSTRAINT cli_clientes_usuario_id_key UNIQUE (usuario_id);


--
-- Name: cli_direcciones cli_direcciones_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_direcciones
    ADD CONSTRAINT cli_direcciones_pkey PRIMARY KEY (id);


--
-- Name: cli_historial_navegacion cli_historial_navegacion_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_historial_navegacion
    ADD CONSTRAINT cli_historial_navegacion_pkey PRIMARY KEY (id);


--
-- Name: cli_items_lista_deseos cli_items_lista_deseos_lista_id_producto_id_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_items_lista_deseos
    ADD CONSTRAINT cli_items_lista_deseos_lista_id_producto_id_key UNIQUE (lista_id, producto_id);


--
-- Name: cli_items_lista_deseos cli_items_lista_deseos_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_items_lista_deseos
    ADD CONSTRAINT cli_items_lista_deseos_pkey PRIMARY KEY (id);


--
-- Name: cli_lista_deseos cli_lista_deseos_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_lista_deseos
    ADD CONSTRAINT cli_lista_deseos_pkey PRIMARY KEY (id);


--
-- Name: cli_resenas_producto cli_resenas_producto_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_resenas_producto
    ADD CONSTRAINT cli_resenas_producto_pkey PRIMARY KEY (id);


--
-- Name: configuracion_sistema configuracion_sistema_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.configuracion_sistema
    ADD CONSTRAINT configuracion_sistema_pkey PRIMARY KEY (clave);


--
-- Name: inv_ajustes inv_ajustes_codigo_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_ajustes
    ADD CONSTRAINT inv_ajustes_codigo_key UNIQUE (codigo);


--
-- Name: inv_ajustes inv_ajustes_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_ajustes
    ADD CONSTRAINT inv_ajustes_pkey PRIMARY KEY (id);


--
-- Name: inv_detalle_ajuste inv_detalle_ajuste_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_detalle_ajuste
    ADD CONSTRAINT inv_detalle_ajuste_pkey PRIMARY KEY (id);


--
-- Name: inv_detalle_orden_compra inv_detalle_orden_compra_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_detalle_orden_compra
    ADD CONSTRAINT inv_detalle_orden_compra_pkey PRIMARY KEY (id);


--
-- Name: inv_movimientos_inventario inv_movimientos_inventario_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_movimientos_inventario
    ADD CONSTRAINT inv_movimientos_inventario_pkey PRIMARY KEY (id);


--
-- Name: inv_ordenes_compra inv_ordenes_compra_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_ordenes_compra
    ADD CONSTRAINT inv_ordenes_compra_pkey PRIMARY KEY (id);


--
-- Name: inv_proveedores inv_proveedores_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_proveedores
    ADD CONSTRAINT inv_proveedores_pkey PRIMARY KEY (id);


--
-- Name: inv_proveedores inv_proveedores_ruc_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_proveedores
    ADD CONSTRAINT inv_proveedores_ruc_key UNIQUE (ruc);


--
-- Name: inv_recepciones inv_recepciones_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_recepciones
    ADD CONSTRAINT inv_recepciones_pkey PRIMARY KEY (id);


--
-- Name: inv_stock_producto inv_stock_producto_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_stock_producto
    ADD CONSTRAINT inv_stock_producto_pkey PRIMARY KEY (id);


--
-- Name: inv_stock_producto inv_stock_producto_producto_id_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_stock_producto
    ADD CONSTRAINT inv_stock_producto_producto_id_key UNIQUE (producto_id);


--
-- Name: monedas monedas_codigo_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.monedas
    ADD CONSTRAINT monedas_codigo_key UNIQUE (codigo);


--
-- Name: monedas monedas_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.monedas
    ADD CONSTRAINT monedas_pkey PRIMARY KEY (id);


--
-- Name: ord_carritos ord_carritos_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_carritos
    ADD CONSTRAINT ord_carritos_pkey PRIMARY KEY (id);


--
-- Name: ord_estados_orden ord_estados_orden_codigo_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_estados_orden
    ADD CONSTRAINT ord_estados_orden_codigo_key UNIQUE (codigo);


--
-- Name: ord_estados_orden ord_estados_orden_nombre_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_estados_orden
    ADD CONSTRAINT ord_estados_orden_nombre_key UNIQUE (nombre);


--
-- Name: ord_estados_orden ord_estados_orden_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_estados_orden
    ADD CONSTRAINT ord_estados_orden_pkey PRIMARY KEY (id);


--
-- Name: ord_historial_estados ord_historial_estados_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_historial_estados
    ADD CONSTRAINT ord_historial_estados_pkey PRIMARY KEY (id);


--
-- Name: ord_items_carrito ord_items_carrito_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_items_carrito
    ADD CONSTRAINT ord_items_carrito_pkey PRIMARY KEY (id);


--
-- Name: ord_items_orden ord_items_orden_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_items_orden
    ADD CONSTRAINT ord_items_orden_pkey PRIMARY KEY (id);


--
-- Name: ord_metodos_envio ord_metodos_envio_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_metodos_envio
    ADD CONSTRAINT ord_metodos_envio_pkey PRIMARY KEY (id);


--
-- Name: ord_ordenes ord_ordenes_codigo_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_ordenes
    ADD CONSTRAINT ord_ordenes_codigo_key UNIQUE (codigo);


--
-- Name: ord_ordenes ord_ordenes_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_ordenes
    ADD CONSTRAINT ord_ordenes_pkey PRIMARY KEY (id);


--
-- Name: ord_pagos ord_pagos_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_pagos
    ADD CONSTRAINT ord_pagos_pkey PRIMARY KEY (id);


--
-- Name: ord_transacciones_pago ord_transacciones_pago_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_transacciones_pago
    ADD CONSTRAINT ord_transacciones_pago_pkey PRIMARY KEY (id);


--
-- Name: ord_transacciones_pago ord_transacciones_pago_transaccion_id_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_transacciones_pago
    ADD CONSTRAINT ord_transacciones_pago_transaccion_id_key UNIQUE (transaccion_id);


--
-- Name: refresh_token refresh_token_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.refresh_token
    ADD CONSTRAINT refresh_token_pkey PRIMARY KEY (id);


--
-- Name: refresh_token refresh_token_token_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.refresh_token
    ADD CONSTRAINT refresh_token_token_key UNIQUE (token);


--
-- Name: seg_permisos seg_permisos_modulo_accion_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_permisos
    ADD CONSTRAINT seg_permisos_modulo_accion_key UNIQUE (modulo, accion);


--
-- Name: seg_permisos seg_permisos_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_permisos
    ADD CONSTRAINT seg_permisos_pkey PRIMARY KEY (id);


--
-- Name: seg_rol_permiso seg_rol_permiso_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_rol_permiso
    ADD CONSTRAINT seg_rol_permiso_pkey PRIMARY KEY (rol_id, permiso_id);


--
-- Name: seg_roles seg_roles_nombre_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_roles
    ADD CONSTRAINT seg_roles_nombre_key UNIQUE (nombre);


--
-- Name: seg_roles seg_roles_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_roles
    ADD CONSTRAINT seg_roles_pkey PRIMARY KEY (id);


--
-- Name: seg_usuarios seg_usuarios_email_key; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_usuarios
    ADD CONSTRAINT seg_usuarios_email_key UNIQUE (email);


--
-- Name: seg_usuarios seg_usuarios_pkey; Type: CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_usuarios
    ADD CONSTRAINT seg_usuarios_pkey PRIMARY KEY (id);


--
-- Name: cli_lista_deseos_cliente_id_key; Type: INDEX; Schema: public; Owner: ecommerce_user
--

CREATE UNIQUE INDEX cli_lista_deseos_cliente_id_key ON public.cli_lista_deseos USING btree (cliente_id);


--
-- Name: cat_categorias cat_categorias_padre_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_categorias
    ADD CONSTRAINT cat_categorias_padre_id_fkey FOREIGN KEY (padre_id) REFERENCES public.cat_categorias(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cat_imagenes_producto cat_imagenes_producto_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_imagenes_producto
    ADD CONSTRAINT cat_imagenes_producto_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.cat_productos(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cat_producto_atributo cat_producto_atributo_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_producto_atributo
    ADD CONSTRAINT cat_producto_atributo_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.cat_productos(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cat_producto_atributo cat_producto_atributo_valor_atributo_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_producto_atributo
    ADD CONSTRAINT cat_producto_atributo_valor_atributo_id_fkey FOREIGN KEY (valor_atributo_id) REFERENCES public.cat_valores_atributo(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cat_producto_etiqueta cat_producto_etiqueta_etiqueta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_producto_etiqueta
    ADD CONSTRAINT cat_producto_etiqueta_etiqueta_id_fkey FOREIGN KEY (etiqueta_id) REFERENCES public.cat_etiquetas(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cat_producto_etiqueta cat_producto_etiqueta_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_producto_etiqueta
    ADD CONSTRAINT cat_producto_etiqueta_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.cat_productos(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cat_productos cat_productos_categoria_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_productos
    ADD CONSTRAINT cat_productos_categoria_id_fkey FOREIGN KEY (categoria_id) REFERENCES public.cat_categorias(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: cat_productos cat_productos_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_productos
    ADD CONSTRAINT cat_productos_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.seg_usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cat_productos cat_productos_marca_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_productos
    ADD CONSTRAINT cat_productos_marca_id_fkey FOREIGN KEY (marca_id) REFERENCES public.cat_marcas(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cat_productos cat_productos_unidad_medida_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_productos
    ADD CONSTRAINT cat_productos_unidad_medida_id_fkey FOREIGN KEY (unidad_medida_id) REFERENCES public.cat_unidades_medida(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cat_productos cat_productos_updated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_productos
    ADD CONSTRAINT cat_productos_updated_by_fkey FOREIGN KEY (updated_by) REFERENCES public.seg_usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cat_valores_atributo cat_valores_atributo_atributo_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cat_valores_atributo
    ADD CONSTRAINT cat_valores_atributo_atributo_id_fkey FOREIGN KEY (atributo_id) REFERENCES public.cat_atributos(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: cli_clientes cli_clientes_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_clientes
    ADD CONSTRAINT cli_clientes_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.seg_usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cli_direcciones cli_direcciones_cliente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_direcciones
    ADD CONSTRAINT cli_direcciones_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES public.cli_clientes(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cli_historial_navegacion cli_historial_navegacion_cliente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_historial_navegacion
    ADD CONSTRAINT cli_historial_navegacion_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES public.cli_clientes(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cli_historial_navegacion cli_historial_navegacion_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_historial_navegacion
    ADD CONSTRAINT cli_historial_navegacion_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.cat_productos(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cli_items_lista_deseos cli_items_lista_deseos_lista_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_items_lista_deseos
    ADD CONSTRAINT cli_items_lista_deseos_lista_id_fkey FOREIGN KEY (lista_id) REFERENCES public.cli_lista_deseos(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cli_lista_deseos cli_lista_deseos_cliente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_lista_deseos
    ADD CONSTRAINT cli_lista_deseos_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES public.cli_clientes(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: cli_resenas_producto cli_resenas_producto_cliente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_resenas_producto
    ADD CONSTRAINT cli_resenas_producto_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES public.cli_clientes(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: cli_resenas_producto cli_resenas_producto_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.cli_resenas_producto
    ADD CONSTRAINT cli_resenas_producto_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.cat_productos(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: inv_ajustes inv_ajustes_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_ajustes
    ADD CONSTRAINT inv_ajustes_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.seg_usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: inv_detalle_ajuste inv_detalle_ajuste_ajuste_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_detalle_ajuste
    ADD CONSTRAINT inv_detalle_ajuste_ajuste_id_fkey FOREIGN KEY (ajuste_id) REFERENCES public.inv_ajustes(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: inv_detalle_orden_compra inv_detalle_orden_compra_orden_compra_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_detalle_orden_compra
    ADD CONSTRAINT inv_detalle_orden_compra_orden_compra_id_fkey FOREIGN KEY (orden_compra_id) REFERENCES public.inv_ordenes_compra(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: inv_movimientos_inventario inv_movimientos_inventario_orden_venta_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_movimientos_inventario
    ADD CONSTRAINT inv_movimientos_inventario_orden_venta_id_fkey FOREIGN KEY (orden_venta_id) REFERENCES public.ord_ordenes(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: inv_movimientos_inventario inv_movimientos_inventario_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_movimientos_inventario
    ADD CONSTRAINT inv_movimientos_inventario_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.cat_productos(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: inv_movimientos_inventario inv_movimientos_inventario_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_movimientos_inventario
    ADD CONSTRAINT inv_movimientos_inventario_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.seg_usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: inv_ordenes_compra inv_ordenes_compra_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_ordenes_compra
    ADD CONSTRAINT inv_ordenes_compra_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.seg_usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: inv_ordenes_compra inv_ordenes_compra_proveedor_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_ordenes_compra
    ADD CONSTRAINT inv_ordenes_compra_proveedor_id_fkey FOREIGN KEY (proveedor_id) REFERENCES public.inv_proveedores(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: inv_recepciones inv_recepciones_orden_compra_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_recepciones
    ADD CONSTRAINT inv_recepciones_orden_compra_id_fkey FOREIGN KEY (orden_compra_id) REFERENCES public.inv_ordenes_compra(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: inv_recepciones inv_recepciones_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_recepciones
    ADD CONSTRAINT inv_recepciones_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.seg_usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: inv_stock_producto inv_stock_producto_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.inv_stock_producto
    ADD CONSTRAINT inv_stock_producto_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.cat_productos(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ord_carritos ord_carritos_cliente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_carritos
    ADD CONSTRAINT ord_carritos_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES public.cli_clientes(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ord_historial_estados ord_historial_estados_estado_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_historial_estados
    ADD CONSTRAINT ord_historial_estados_estado_id_fkey FOREIGN KEY (estado_id) REFERENCES public.ord_estados_orden(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ord_historial_estados ord_historial_estados_orden_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_historial_estados
    ADD CONSTRAINT ord_historial_estados_orden_id_fkey FOREIGN KEY (orden_id) REFERENCES public.ord_ordenes(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ord_historial_estados ord_historial_estados_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_historial_estados
    ADD CONSTRAINT ord_historial_estados_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.seg_usuarios(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ord_items_carrito ord_items_carrito_carrito_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_items_carrito
    ADD CONSTRAINT ord_items_carrito_carrito_id_fkey FOREIGN KEY (carrito_id) REFERENCES public.ord_carritos(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ord_items_carrito ord_items_carrito_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_items_carrito
    ADD CONSTRAINT ord_items_carrito_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.cat_productos(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ord_items_orden ord_items_orden_orden_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_items_orden
    ADD CONSTRAINT ord_items_orden_orden_id_fkey FOREIGN KEY (orden_id) REFERENCES public.ord_ordenes(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ord_items_orden ord_items_orden_producto_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_items_orden
    ADD CONSTRAINT ord_items_orden_producto_id_fkey FOREIGN KEY (producto_id) REFERENCES public.cat_productos(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ord_ordenes ord_ordenes_cliente_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_ordenes
    ADD CONSTRAINT ord_ordenes_cliente_id_fkey FOREIGN KEY (cliente_id) REFERENCES public.cli_clientes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ord_ordenes ord_ordenes_direccion_envio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_ordenes
    ADD CONSTRAINT ord_ordenes_direccion_envio_id_fkey FOREIGN KEY (direccion_envio_id) REFERENCES public.cli_direcciones(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ord_ordenes ord_ordenes_estado_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_ordenes
    ADD CONSTRAINT ord_ordenes_estado_id_fkey FOREIGN KEY (estado_id) REFERENCES public.ord_estados_orden(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ord_ordenes ord_ordenes_metodo_envio_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_ordenes
    ADD CONSTRAINT ord_ordenes_metodo_envio_id_fkey FOREIGN KEY (metodo_envio_id) REFERENCES public.ord_metodos_envio(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: ord_pagos ord_pagos_orden_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_pagos
    ADD CONSTRAINT ord_pagos_orden_id_fkey FOREIGN KEY (orden_id) REFERENCES public.ord_ordenes(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: ord_transacciones_pago ord_transacciones_pago_pago_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.ord_transacciones_pago
    ADD CONSTRAINT ord_transacciones_pago_pago_id_fkey FOREIGN KEY (pago_id) REFERENCES public.ord_pagos(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: refresh_token refresh_token_usuario_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.refresh_token
    ADD CONSTRAINT refresh_token_usuario_id_fkey FOREIGN KEY (usuario_id) REFERENCES public.seg_usuarios(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: seg_rol_permiso seg_rol_permiso_permiso_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_rol_permiso
    ADD CONSTRAINT seg_rol_permiso_permiso_id_fkey FOREIGN KEY (permiso_id) REFERENCES public.seg_permisos(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: seg_rol_permiso seg_rol_permiso_rol_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_rol_permiso
    ADD CONSTRAINT seg_rol_permiso_rol_id_fkey FOREIGN KEY (rol_id) REFERENCES public.seg_roles(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: seg_usuarios seg_usuarios_rol_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: ecommerce_user
--

ALTER TABLE ONLY public.seg_usuarios
    ADD CONSTRAINT seg_usuarios_rol_id_fkey FOREIGN KEY (rol_id) REFERENCES public.seg_roles(id) ON UPDATE CASCADE ON DELETE RESTRICT;


--
-- Name: DEFAULT PRIVILEGES FOR SEQUENCES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON SEQUENCES TO ecommerce_user;


--
-- Name: DEFAULT PRIVILEGES FOR TABLES; Type: DEFAULT ACL; Schema: public; Owner: postgres
--

ALTER DEFAULT PRIVILEGES FOR ROLE postgres IN SCHEMA public GRANT ALL ON TABLES TO ecommerce_user;


--
-- PostgreSQL database dump complete
--

\unrestrict Cm4YttWcPw2jG3XNy0ZiGebde2mQp7LDL5iBcAXJneGvf9MvSqflm1200vQGqpM

