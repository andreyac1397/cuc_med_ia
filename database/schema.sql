
-- ============================================================
-- CUC MedAI - schema.sql
-- Base de datos: medai
-- PostgreSQL 18 / Azure Database for PostgreSQL Flexible Server
-- ============================================================

BEGIN;

-- ============================================================
-- 1. SCHEMAS
-- ============================================================

CREATE SCHEMA IF NOT EXISTS medai;
CREATE SCHEMA IF NOT EXISTS staging;

COMMENT ON SCHEMA medai IS
'Modelo relacional normalizado de CUC MedAI';

COMMENT ON SCHEMA staging IS
'Tablas temporales para importar los CSV procesados';

SET search_path TO medai, public;


-- ============================================================
-- 2. FUNCION PARA UPDATED_AT
-- ============================================================

CREATE OR REPLACE FUNCTION medai.fn_set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
    NEW.updated_at := CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$;


-- ============================================================
-- 3. ENFERMEDAD
-- ============================================================

CREATE TABLE IF NOT EXISTS medai.enfermedad (
    enfermedad_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    disease_key
        varchar(255) NOT NULL,

    nombre_principal
        text NOT NULL,

    registros_totales
        integer NOT NULL DEFAULT 0,

    sintomas_unicos
        integer NOT NULL DEFAULT 0,

    severidad_maxima
        numeric(6,2),

    severidad_promedio
        numeric(6,2),

    sintomas_raw_limpios
        integer NOT NULL DEFAULT 0,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_enfermedad_disease_key
        UNIQUE (disease_key),

    CONSTRAINT ck_enfermedad_disease_key_no_vacio
        CHECK (btrim(disease_key) <> ''),

    CONSTRAINT ck_enfermedad_nombre_no_vacio
        CHECK (btrim(nombre_principal) <> ''),

    CONSTRAINT ck_enfermedad_registros_no_negativos
        CHECK (registros_totales >= 0),

    CONSTRAINT ck_enfermedad_sintomas_no_negativos
        CHECK (sintomas_unicos >= 0),

    CONSTRAINT ck_enfermedad_sintomas_raw_no_negativos
        CHECK (sintomas_raw_limpios >= 0),

    CONSTRAINT ck_enfermedad_severidad_maxima
        CHECK (
            severidad_maxima IS NULL
            OR severidad_maxima >= 0
        ),

    CONSTRAINT ck_enfermedad_severidad_promedio
        CHECK (
            severidad_promedio IS NULL
            OR severidad_promedio >= 0
        )
);

COMMENT ON TABLE medai.enfermedad IS
'Catalogo principal de enfermedades normalizadas';

COMMENT ON COLUMN medai.enfermedad.disease_key IS
'Clave normalizada proveniente de los CSV';


DROP TRIGGER IF EXISTS
    trg_enfermedad_updated_at
ON medai.enfermedad;

CREATE TRIGGER trg_enfermedad_updated_at
BEFORE UPDATE ON medai.enfermedad
FOR EACH ROW
EXECUTE FUNCTION medai.fn_set_updated_at();


-- ============================================================
-- 4. ALIAS DE ENFERMEDAD
-- ============================================================

CREATE TABLE IF NOT EXISTS medai.enfermedad_alias (

    enfermedad_alias_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    enfermedad_id
        bigint NOT NULL,

    nombre_alias
        text NOT NULL,

    nombre_normalizado
        text,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_enfermedad_alias_enfermedad
        FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad (enfermedad_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT uq_enfermedad_alias
        UNIQUE (enfermedad_id, nombre_alias),

    CONSTRAINT ck_enfermedad_alias_no_vacio
        CHECK (btrim(nombre_alias) <> '')
);


-- ============================================================
-- 5. SINTOMA
-- ============================================================

CREATE TABLE IF NOT EXISTS medai.sintoma (

    sintoma_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    symptom_key
        varchar(255) NOT NULL,

    nombre_normalizado
        text NOT NULL,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_sintoma_symptom_key
        UNIQUE (symptom_key),

    CONSTRAINT ck_sintoma_key_no_vacio
        CHECK (btrim(symptom_key) <> ''),

    CONSTRAINT ck_sintoma_nombre_no_vacio
        CHECK (btrim(nombre_normalizado) <> '')
);

COMMENT ON TABLE medai.sintoma IS
'Catalogo normalizado de sintomas';


DROP TRIGGER IF EXISTS
    trg_sintoma_updated_at
ON medai.sintoma;

CREATE TRIGGER trg_sintoma_updated_at
BEFORE UPDATE ON medai.sintoma
FOR EACH ROW
EXECUTE FUNCTION medai.fn_set_updated_at();


-- ============================================================
-- 6. ALIAS DE SINTOMA
-- ============================================================

CREATE TABLE IF NOT EXISTS medai.sintoma_alias (

    sintoma_alias_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    sintoma_id
        bigint NOT NULL,

    nombre_alias
        text NOT NULL,

    nombre_normalizado
        text,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_sintoma_alias_sintoma
        FOREIGN KEY (sintoma_id)
        REFERENCES medai.sintoma (sintoma_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT uq_sintoma_alias
        UNIQUE (sintoma_id, nombre_alias),

    CONSTRAINT ck_sintoma_alias_no_vacio
        CHECK (btrim(nombre_alias) <> '')
);


-- ============================================================
-- 7. RELACION ENFERMEDAD <-> SINTOMA
-- ============================================================

CREATE TABLE IF NOT EXISTS medai.enfermedad_sintoma (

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

    CONSTRAINT pk_enfermedad_sintoma
        PRIMARY KEY (enfermedad_id, sintoma_id),

    CONSTRAINT fk_enfermedad_sintoma_enfermedad
        FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad (enfermedad_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_enfermedad_sintoma_sintoma
        FOREIGN KEY (sintoma_id)
        REFERENCES medai.sintoma (sintoma_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT ck_enfermedad_sintoma_apariciones
        CHECK (apariciones >= 0),

    CONSTRAINT ck_enfermedad_sintoma_severidad
        CHECK (
            peso_severidad IS NULL
            OR peso_severidad >= 0
        )
);

COMMENT ON TABLE medai.enfermedad_sintoma IS
'Relacion muchos-a-muchos usada para recuperar enfermedades segun sintomas';


-- ============================================================
-- 8. FUENTES DE DATOS
-- ============================================================

CREATE TABLE IF NOT EXISTS medai.fuente_datos (

    fuente_id
        smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    codigo
        varchar(10) NOT NULL,

    nombre
        varchar(150) NOT NULL,

    descripcion
        text,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_fuente_codigo
        UNIQUE (codigo),

    CONSTRAINT uq_fuente_nombre
        UNIQUE (nombre),

    CONSTRAINT ck_fuente_codigo_no_vacio
        CHECK (btrim(codigo) <> ''),

    CONSTRAINT ck_fuente_nombre_no_vacio
        CHECK (btrim(nombre) <> '')
);


CREATE TABLE IF NOT EXISTS medai.enfermedad_fuente (

    enfermedad_id
        bigint NOT NULL,

    fuente_id
        smallint NOT NULL,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_enfermedad_fuente
        PRIMARY KEY (enfermedad_id, fuente_id),

    CONSTRAINT fk_enfermedad_fuente_enfermedad
        FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad (enfermedad_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_enfermedad_fuente_fuente
        FOREIGN KEY (fuente_id)
        REFERENCES medai.fuente_datos (fuente_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);


-- ============================================================
-- 9. ARCHIVOS DE ORIGEN
-- ============================================================

CREATE TABLE IF NOT EXISTS medai.archivo_origen (

    archivo_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    nombre_archivo
        text NOT NULL,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT uq_archivo_origen_nombre
        UNIQUE (nombre_archivo),

    CONSTRAINT ck_archivo_origen_no_vacio
        CHECK (btrim(nombre_archivo) <> '')
);


CREATE TABLE IF NOT EXISTS medai.enfermedad_archivo (

    enfermedad_id
        bigint NOT NULL,

    archivo_id
        bigint NOT NULL,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT pk_enfermedad_archivo
        PRIMARY KEY (enfermedad_id, archivo_id),

    CONSTRAINT fk_enfermedad_archivo_enfermedad
        FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad (enfermedad_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT fk_enfermedad_archivo_archivo
        FOREIGN KEY (archivo_id)
        REFERENCES medai.archivo_origen (archivo_id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT
);


-- ============================================================
-- 10. INFORMACION MEDICA
-- ============================================================

CREATE TABLE IF NOT EXISTS medai.informacion_medica (

    informacion_id
        bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    enfermedad_id
        bigint NOT NULL,

    tipo
        varchar(20) NOT NULL,

    contenido
        text NOT NULL,

    orden
        smallint NOT NULL DEFAULT 1,

    created_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    updated_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_informacion_medica_enfermedad
        FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad (enfermedad_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT ck_informacion_medica_tipo
        CHECK (
            tipo IN (
                'DESCRIPCION',
                'PRECAUCION',
                'DIETA',
                'EJERCICIO',
                'MEDICACION'
            )
        ),

    CONSTRAINT ck_informacion_medica_contenido
        CHECK (btrim(contenido) <> ''),

    CONSTRAINT ck_informacion_medica_orden
        CHECK (orden > 0)
);

COMMENT ON TABLE medai.informacion_medica IS
'Descripciones, precauciones, dieta, ejercicio y medicacion de cada enfermedad';


DROP TRIGGER IF EXISTS
    trg_informacion_medica_updated_at
ON medai.informacion_medica;

CREATE TRIGGER trg_informacion_medica_updated_at
BEFORE UPDATE ON medai.informacion_medica
FOR EACH ROW
EXECUTE FUNCTION medai.fn_set_updated_at();


CREATE UNIQUE INDEX IF NOT EXISTS
    ux_informacion_medica_contenido_md5
ON medai.informacion_medica (
    enfermedad_id,
    tipo,
    md5(contenido)
);


-- ============================================================
-- 11. PERFIL AGREGADO DE PACIENTES
-- ============================================================

CREATE TABLE IF NOT EXISTS medai.perfil_enfermedad (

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

    updated_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_perfil_enfermedad
        FOREIGN KEY (enfermedad_id)
        REFERENCES medai.enfermedad (enfermedad_id)
        ON UPDATE CASCADE
        ON DELETE CASCADE,

    CONSTRAINT ck_perfil_cantidad_no_negativa
        CHECK (cantidad_perfiles >= 0),

    CONSTRAINT ck_perfil_edad_no_negativa
        CHECK (
            edad_promedio IS NULL
            OR edad_promedio >= 0
        ),

    CONSTRAINT ck_perfil_generos_array
        CHECK (jsonb_typeof(generos) = 'array'),

    CONSTRAINT ck_perfil_presion_array
        CHECK (jsonb_typeof(presion_arterial) = 'array'),

    CONSTRAINT ck_perfil_colesterol_array
        CHECK (jsonb_typeof(colesterol) = 'array'),

    CONSTRAINT ck_perfil_outcomes_array
        CHECK (jsonb_typeof(outcomes) = 'array')
);

COMMENT ON TABLE medai.perfil_enfermedad IS
'Resumen agregado de perfiles de pacientes; no representa pacientes individuales';


DROP TRIGGER IF EXISTS
    trg_perfil_enfermedad_updated_at
ON medai.perfil_enfermedad;

CREATE TRIGGER trg_perfil_enfermedad_updated_at
BEFORE UPDATE ON medai.perfil_enfermedad
FOR EACH ROW
EXECUTE FUNCTION medai.fn_set_updated_at();


-- ============================================================
-- 12. STAGING
-- medai_unificado_enfermedades_limpio.csv
--
-- Dejamos las columnas como TEXT deliberadamente.
-- Primero importamos el CSV sin transformar y posteriormente
-- insert_data.sql convertira cada valor a su tipo correcto.
-- ============================================================

CREATE TABLE IF NOT EXISTS staging.stg_medai_unificado (

    disease_key
        text,

    disease_raw_variantes
        text,

    fuentes_dataset
        text,

    archivos_origen
        text,

    n_registros_totales
        text,

    en_a
        text,

    en_b
        text,

    en_c
        text,

    en_d
        text,

    en_e
        text,

    symptom_keys
        text,

    symptom_raw_variantes
        text,

    n_sintomas_unicos
        text,

    severidad_max
        text,

    severidad_promedio
        text,

    sintomas_detalle_json
        text,

    descripcion
        text,

    dieta
        text,

    ejercicio
        text,

    medicacion
        text,

    precaucion
        text,

    n_perfiles_pacientes
        text,

    edad_promedio
        text,

    generos_raw
        text,

    presion_arterial_raw
        text,

    colesterol_raw
        text,

    outcomes_raw
        text,

    n_sintomas_raw_limpios
        text,

    imported_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);


-- ============================================================
-- 13. STAGING
-- dim_enfermedad_limpio.csv
-- ============================================================

CREATE TABLE IF NOT EXISTS staging.stg_dim_enfermedad (

    disease_key
        text,

    disease_raw_variantes
        text,

    fuentes
        text,

    en_a
        text,

    en_b
        text,

    en_c
        text,

    en_d
        text,

    en_e
        text,

    tiene_sintomas
        text,

    tiene_descripcion
        text,

    tiene_precaucion
        text,

    tiene_dieta
        text,

    tiene_medicacion
        text,

    tiene_ejercicio
        text,

    tiene_perfil
        text,

    nombre_principal
        text,

    n_variantes_nombre
        text,

    imported_at
        timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP
);


COMMENT ON TABLE staging.stg_medai_unificado IS
'Carga sin transformar de medai_unificado_enfermedades_limpio.csv';

COMMENT ON TABLE staging.stg_dim_enfermedad IS
'Carga sin transformar de dim_enfermedad_limpio.csv';


-- ============================================================
-- 14. INDICES PARA CONSULTAS Y RAG
-- ============================================================

CREATE INDEX IF NOT EXISTS ix_enfermedad_nombre_lower
ON medai.enfermedad (
    lower(nombre_principal)
);


CREATE INDEX IF NOT EXISTS ix_enfermedad_alias_nombre_lower
ON medai.enfermedad_alias (
    lower(nombre_alias)
);


CREATE INDEX IF NOT EXISTS ix_sintoma_nombre_lower
ON medai.sintoma (
    lower(nombre_normalizado)
);


CREATE INDEX IF NOT EXISTS ix_sintoma_alias_nombre_lower
ON medai.sintoma_alias (
    lower(nombre_alias)
);


CREATE INDEX IF NOT EXISTS ix_enfermedad_sintoma_por_sintoma
ON medai.enfermedad_sintoma (
    sintoma_id,
    enfermedad_id
);


CREATE INDEX IF NOT EXISTS ix_enfermedad_sintoma_por_enfermedad
ON medai.enfermedad_sintoma (
    enfermedad_id,
    sintoma_id
);


CREATE INDEX IF NOT EXISTS ix_informacion_medica_enfermedad_tipo
ON medai.informacion_medica (
    enfermedad_id,
    tipo,
    orden
);


CREATE INDEX IF NOT EXISTS ix_perfil_generos_gin
ON medai.perfil_enfermedad
USING gin (generos);


CREATE INDEX IF NOT EXISTS ix_perfil_presion_gin
ON medai.perfil_enfermedad
USING gin (presion_arterial);


CREATE INDEX IF NOT EXISTS ix_perfil_colesterol_gin
ON medai.perfil_enfermedad
USING gin (colesterol);


CREATE INDEX IF NOT EXISTS ix_perfil_outcomes_gin
ON medai.perfil_enfermedad
USING gin (outcomes);


CREATE INDEX IF NOT EXISTS ix_stg_unificado_disease_key
ON staging.stg_medai_unificado (
    disease_key
);


CREATE INDEX IF NOT EXISTS ix_stg_dim_disease_key
ON staging.stg_dim_enfermedad (
    disease_key
);


-- ============================================================
-- 15. CATALOGO DE FUENTES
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
)

ON CONFLICT (codigo)
DO UPDATE SET

    nombre = EXCLUDED.nombre,

    descripcion = EXCLUDED.descripcion;


-- ============================================================
-- 16. VISTA DE VALIDACION DIMENSION ENFERMEDAD
-- ============================================================

CREATE OR REPLACE VIEW medai.vw_dimension_enfermedad AS

SELECT

    e.enfermedad_id,

    e.disease_key,

    e.nombre_principal,

    EXISTS (
        SELECT 1
        FROM medai.enfermedad_sintoma es
        WHERE es.enfermedad_id = e.enfermedad_id
    ) AS tiene_sintomas,

    EXISTS (
        SELECT 1
        FROM medai.informacion_medica im
        WHERE im.enfermedad_id = e.enfermedad_id
          AND im.tipo = 'DESCRIPCION'
    ) AS tiene_descripcion,

    EXISTS (
        SELECT 1
        FROM medai.informacion_medica im
        WHERE im.enfermedad_id = e.enfermedad_id
          AND im.tipo = 'PRECAUCION'
    ) AS tiene_precaucion,

    EXISTS (
        SELECT 1
        FROM medai.informacion_medica im
        WHERE im.enfermedad_id = e.enfermedad_id
          AND im.tipo = 'DIETA'
    ) AS tiene_dieta,

    EXISTS (
        SELECT 1
        FROM medai.informacion_medica im
        WHERE im.enfermedad_id = e.enfermedad_id
          AND im.tipo = 'MEDICACION'
    ) AS tiene_medicacion,

    EXISTS (
        SELECT 1
        FROM medai.informacion_medica im
        WHERE im.enfermedad_id = e.enfermedad_id
          AND im.tipo = 'EJERCICIO'
    ) AS tiene_ejercicio,

    EXISTS (
        SELECT 1
        FROM medai.perfil_enfermedad pe
        WHERE pe.enfermedad_id = e.enfermedad_id
    ) AS tiene_perfil

FROM medai.enfermedad e;


COMMENT ON VIEW medai.vw_dimension_enfermedad IS
'Vista derivada para validar las banderas de dim_enfermedad_limpio.csv';


COMMIT;


-- ============================================================
-- 17. VERIFICACION
-- ============================================================

SELECT
    current_database() AS base_actual;


SELECT
    table_schema,
    table_name
FROM information_schema.tables
WHERE table_schema IN (
    'medai',
    'staging'
)
ORDER BY
    table_schema,
    table_name;


