-- ============================================================
-- CUC MedAI
-- schema.sql
--
-- PostgreSQL relational model
-- Bilingual medical information: Spanish / English
-- Target database: medai
-- ============================================================

BEGIN;

-- ============================================================
-- 1. SCHEMAS
-- ============================================================

CREATE SCHEMA IF NOT EXISTS medai;
CREATE SCHEMA IF NOT EXISTS staging;

SET search_path TO medai, public;


-- ============================================================
-- 2. ENFERMEDAD
-- Entidad comun para ambos idiomas.
-- Una enfermedad existe una sola vez.
-- ============================================================

CREATE TABLE medai.enfermedad (

    enfermedad_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    disease_key
        varchar(255) NOT NULL UNIQUE,

    registros_totales
        integer NOT NULL DEFAULT 0,

    severidad_maxima
        numeric(6,2),

    severidad_promedio
        numeric(6,2),

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT ck_enfermedad_key
        CHECK (btrim(disease_key) <> ''),

    CONSTRAINT ck_enfermedad_registros
        CHECK (registros_totales >= 0),

    CONSTRAINT ck_enfermedad_severidad_max
        CHECK (
            severidad_maxima IS NULL
            OR severidad_maxima >= 0
        ),

    CONSTRAINT ck_enfermedad_severidad_prom
        CHECK (
            severidad_promedio IS NULL
            OR severidad_promedio >= 0
        )
);


-- ============================================================
-- 3. TEXTO LOCALIZADO DE LA ENFERMEDAD
--
-- Permite tener:
-- disease = migraine
-- es = Migraña
-- en = Migraine
-- ============================================================

CREATE TABLE medai.enfermedad_texto (

    enfermedad_id
        bigint NOT NULL,

    idioma
        varchar(2) NOT NULL,

    nombre
        text NOT NULL,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (
        enfermedad_id,
        idioma
    ),

    CONSTRAINT fk_enfermedad_texto
        FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad(enfermedad_id)
        ON DELETE CASCADE,

    CONSTRAINT ck_enfermedad_texto_idioma
        CHECK (idioma IN ('es', 'en')),

    CONSTRAINT ck_enfermedad_texto_nombre
        CHECK (btrim(nombre) <> '')
);


-- ============================================================
-- 4. ALIAS DE ENFERMEDAD
-- ============================================================

CREATE TABLE medai.enfermedad_alias (

    enfermedad_alias_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    enfermedad_id
        bigint NOT NULL,

    idioma
        varchar(2) NOT NULL,

    nombre_alias
        text NOT NULL,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_enfermedad_alias
        FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad(enfermedad_id)
        ON DELETE CASCADE,

    CONSTRAINT ck_enfermedad_alias_idioma
        CHECK (idioma IN ('es', 'en')),

    UNIQUE (
        enfermedad_id,
        idioma,
        nombre_alias
    )
);


-- ============================================================
-- 5. SINTOMA
-- Entidad normalizada independiente del idioma.
-- ============================================================

CREATE TABLE medai.sintoma (

    sintoma_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    symptom_key
        varchar(255) NOT NULL UNIQUE,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT ck_sintoma_key
        CHECK (btrim(symptom_key) <> '')
);


-- ============================================================
-- 6. TEXTO LOCALIZADO DEL SINTOMA
-- ============================================================

CREATE TABLE medai.sintoma_texto (

    sintoma_id
        bigint NOT NULL,

    idioma
        varchar(2) NOT NULL,

    nombre
        text NOT NULL,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (
        sintoma_id,
        idioma
    ),

    CONSTRAINT fk_sintoma_texto
        FOREIGN KEY (sintoma_id)
        REFERENCES medai.sintoma(sintoma_id)
        ON DELETE CASCADE,

    CONSTRAINT ck_sintoma_texto_idioma
        CHECK (idioma IN ('es', 'en')),

    CONSTRAINT ck_sintoma_texto_nombre
        CHECK (btrim(nombre) <> '')
);


-- ============================================================
-- 7. ALIAS DE SINTOMA
-- ============================================================

CREATE TABLE medai.sintoma_alias (

    sintoma_alias_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    sintoma_id
        bigint NOT NULL,

    idioma
        varchar(2) NOT NULL,

    nombre_alias
        text NOT NULL,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_sintoma_alias
        FOREIGN KEY (sintoma_id)
        REFERENCES medai.sintoma(sintoma_id)
        ON DELETE CASCADE,

    CONSTRAINT ck_sintoma_alias_idioma
        CHECK (idioma IN ('es', 'en')),

    UNIQUE (
        sintoma_id,
        idioma,
        nombre_alias
    )
);


-- ============================================================
-- 8. RELACION ENFERMEDAD - SINTOMA
--
-- Esta relacion NO depende del idioma.
-- ============================================================

CREATE TABLE medai.enfermedad_sintoma (

    enfermedad_id
        bigint NOT NULL,

    sintoma_id
        bigint NOT NULL,

    apariciones
        integer NOT NULL DEFAULT 0,

    peso_severidad
        numeric(6,2),

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    PRIMARY KEY (
        enfermedad_id,
        sintoma_id
    ),

    CONSTRAINT fk_es_enfermedad
        FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad(enfermedad_id)
        ON DELETE CASCADE,

    CONSTRAINT fk_es_sintoma
        FOREIGN KEY (sintoma_id)
        REFERENCES medai.sintoma(sintoma_id)
        ON DELETE CASCADE,

    CONSTRAINT ck_es_apariciones
        CHECK (apariciones >= 0),

    CONSTRAINT ck_es_severidad
        CHECK (
            peso_severidad IS NULL
            OR peso_severidad >= 0
        )
);


-- ============================================================
-- 9. INFORMACION MEDICA
--
-- Aqui almacenamos:
-- DESCRIPCION
-- PRECAUCION
-- DIETA
-- EJERCICIO
-- MEDICACION
--
-- Cada contenido tiene idioma.
-- ============================================================

CREATE TABLE medai.informacion_medica (

    informacion_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    enfermedad_id
        bigint NOT NULL,

    idioma
        varchar(2) NOT NULL,

    tipo
        varchar(20) NOT NULL,

    contenido
        text NOT NULL,

    orden
        integer NOT NULL DEFAULT 1,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_info_enfermedad
        FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad(enfermedad_id)
        ON DELETE CASCADE,

    CONSTRAINT ck_info_idioma
        CHECK (idioma IN ('es', 'en')),

    CONSTRAINT ck_info_tipo
        CHECK (
            tipo IN (
                'DESCRIPCION',
                'PRECAUCION',
                'DIETA',
                'EJERCICIO',
                'MEDICACION'
            )
        ),

    CONSTRAINT ck_info_contenido
        CHECK (btrim(contenido) <> ''),

    CONSTRAINT ck_info_orden
        CHECK (orden > 0)
);


-- Evita duplicados exactos de contenido

CREATE UNIQUE INDEX
    ux_informacion_medica
ON medai.informacion_medica (
    enfermedad_id,
    idioma,
    tipo,
    md5(contenido)
);


-- ============================================================
-- 10. PERFIL AGREGADO POR ENFERMEDAD
--
-- No representa pacientes individuales.
-- ============================================================

CREATE TABLE medai.perfil_enfermedad (

    enfermedad_id
        bigint PRIMARY KEY,

    cantidad_perfiles
        integer NOT NULL DEFAULT 0,

    edad_promedio
        numeric(6,2),

    generos
        jsonb NOT NULL DEFAULT '[]'::jsonb,

    presion_arterial
        jsonb NOT NULL DEFAULT '[]'::jsonb,

    colesterol
        jsonb NOT NULL DEFAULT '[]'::jsonb,

    outcomes
        jsonb NOT NULL DEFAULT '[]'::jsonb,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_perfil_enfermedad
        FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad(enfermedad_id)
        ON DELETE CASCADE,

    CONSTRAINT ck_perfil_count
        CHECK (cantidad_perfiles >= 0)
);


-- ============================================================
-- 11. FUENTES
-- ============================================================

CREATE TABLE medai.fuente_datos (

    fuente_id
        smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    codigo
        varchar(10) NOT NULL UNIQUE,

    nombre
        varchar(150) NOT NULL UNIQUE,

    descripcion
        text
);


CREATE TABLE medai.enfermedad_fuente (

    enfermedad_id
        bigint NOT NULL,

    fuente_id
        smallint NOT NULL,

    PRIMARY KEY (
        enfermedad_id,
        fuente_id
    ),

    FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad(enfermedad_id)
        ON DELETE CASCADE,

    FOREIGN KEY (fuente_id)
        REFERENCES medai.fuente_datos(fuente_id)
        ON DELETE RESTRICT
);


-- ============================================================
-- 12. ARCHIVOS DE ORIGEN
-- ============================================================

CREATE TABLE medai.archivo_origen (

    archivo_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    nombre_archivo
        text NOT NULL UNIQUE
);


CREATE TABLE medai.enfermedad_archivo (

    enfermedad_id
        bigint NOT NULL,

    archivo_id
        bigint NOT NULL,

    PRIMARY KEY (
        enfermedad_id,
        archivo_id
    ),

    FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad(enfermedad_id)
        ON DELETE CASCADE,

    FOREIGN KEY (archivo_id)
        REFERENCES medai.archivo_origen(archivo_id)
        ON DELETE RESTRICT
);


-- ============================================================
-- 13. STAGING ESPAÑOL
-- Datos_limpios_espanol.csv
-- ============================================================

CREATE TABLE staging.stg_datos_es (

    disease_key text,
    disease_raw_variantes text,
    fuentes_dataset text,
    archivos_origen text,
    n_registros_totales text,

    en_a text,
    en_b text,
    en_c text,
    en_d text,
    en_e text,

    symptom_keys text,
    symptom_raw_variantes text,

    severidad_max text,
    severidad_promedio text,

    sintomas_detalle_json text,

    descripcion text,
    dieta text,
    ejercicio text,
    medicacion text,
    precaucion text,

    n_perfiles_pacientes text,
    edad_promedio text,

    generos_raw text,
    presion_arterial_raw text,
    colesterol_raw text,
    outcomes_raw text,

    n_sintomas_raw_limpios text,

    imported_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- 14. STAGING INGLES
-- Datos_limpios_ingles.csv
-- ============================================================

CREATE TABLE staging.stg_datos_en (

    disease_key text,
    disease_raw_variantes text,
    fuentes_dataset text,
    archivos_origen text,
    n_registros_totales text,

    en_a text,
    en_b text,
    en_c text,
    en_d text,
    en_e text,

    symptom_keys text,
    symptom_raw_variantes text,

    severidad_max text,
    severidad_promedio text,

    sintomas_detalle_json text,

    descripcion text,
    dieta text,
    ejercicio text,
    medicacion text,
    precaucion text,

    n_perfiles_pacientes text,
    edad_promedio text,

    generos_raw text,
    presion_arterial_raw text,
    colesterol_raw text,
    outcomes_raw text,

    n_sintomas_raw_limpios text,

    imported_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- 15. INDICES PARA RECUPERACION
-- ============================================================

CREATE INDEX ix_enfermedad_key
ON medai.enfermedad(disease_key);


CREATE INDEX ix_enfermedad_texto_idioma
ON medai.enfermedad_texto(
    idioma,
    nombre
);


CREATE INDEX ix_sintoma_key
ON medai.sintoma(symptom_key);


CREATE INDEX ix_sintoma_texto_idioma
ON medai.sintoma_texto(
    idioma,
    nombre
);


CREATE INDEX ix_enfermedad_sintoma_sintoma
ON medai.enfermedad_sintoma(
    sintoma_id,
    enfermedad_id
);


CREATE INDEX ix_info_enfermedad_idioma
ON medai.informacion_medica(
    enfermedad_id,
    idioma,
    tipo
);


CREATE INDEX ix_staging_es_key
ON staging.stg_datos_es(disease_key);


CREATE INDEX ix_staging_en_key
ON staging.stg_datos_en(disease_key);


-- ============================================================
-- 16. CATALOGO DE FUENTES
-- ============================================================

INSERT INTO medai.fuente_datos (
    codigo,
    nombre,
    descripcion
)
VALUES

(
    'A',
    'A_disease_symptom_prediction',
    'Dataset de prediccion enfermedad-sintoma'
),

(
    'B',
    'B_diseases_symptoms',
    'Dataset de enfermedades y sintomas'
),

(
    'C',
    'C_diseases_symptoms_augmented',
    'Dataset aumentado de enfermedades y sintomas'
),

(
    'D',
    'D_patient_profile',
    'Dataset de perfiles agregados de pacientes'
),

(
    'E',
    'E_info_complementaria',
    'Dataset de informacion medica complementaria'
);


COMMIT;


-- ============================================================
-- 17. VALIDACION DEL ESQUEMA
-- ============================================================

SELECT
    table_schema,
    table_name
FROM information_schema.tables
WHERE table_schema IN ('medai', 'staging')
ORDER BY
    table_schema,
    table_name;