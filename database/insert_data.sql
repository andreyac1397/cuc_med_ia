-- ============================================================
-- CUC MedAI
-- insert_data.sql
--
-- Transforma los datasets bilingües cargados en staging
-- hacia el modelo relacional normalizado.
--
-- Prerrequisitos:
--   staging.stg_datos_es = Datos_limpios_espanol.csv
--   staging.stg_datos_en = Datos_limpios_ingles.csv
-- ============================================================

BEGIN;

SET search_path TO medai, public;

-- ============================================================
-- 1. ENFERMEDADES
-- ============================================================

INSERT INTO medai.enfermedad (
    disease_key,
    registros_totales,
    severidad_maxima,
    severidad_promedio
)
SELECT
    disease_key,
    COALESCE(
        NULLIF(btrim(n_registros_totales), '')::integer,
        0
    ),
    NULLIF(btrim(severidad_max), '')::numeric,
    NULLIF(btrim(severidad_promedio), '')::numeric
FROM staging.stg_datos_es
WHERE disease_key IS NOT NULL
  AND btrim(disease_key) <> ''

ON CONFLICT (disease_key)
DO UPDATE SET
    registros_totales  = EXCLUDED.registros_totales,
    severidad_maxima   = EXCLUDED.severidad_maxima,
    severidad_promedio = EXCLUDED.severidad_promedio;

-- ============================================================
-- 2. NOMBRES DE ENFERMEDAD - ESPAÑOL
-- ============================================================

INSERT INTO medai.enfermedad_texto (
    enfermedad_id,
    idioma,
    nombre
)
SELECT
    e.enfermedad_id,
    'es',
    COALESCE(
        NULLIF(
            btrim(s.disease_raw_variantes::jsonb ->> 0),
            ''
        ),
        e.disease_key
    )
FROM staging.stg_datos_es s
JOIN medai.enfermedad e
    ON e.disease_key = s.disease_key

ON CONFLICT (enfermedad_id, idioma)
DO UPDATE SET
    nombre = EXCLUDED.nombre;


-- ============================================================
-- 3. NOMBRES DE ENFERMEDAD - INGLES
-- ============================================================

INSERT INTO medai.enfermedad_texto (
    enfermedad_id,
    idioma,
    nombre
)
SELECT
    e.enfermedad_id,
    'en',
    COALESCE(
        NULLIF(
            btrim(s.disease_raw_variantes::jsonb ->> 0),
            ''
        ),
        e.disease_key
    )
FROM staging.stg_datos_en s
JOIN medai.enfermedad e
    ON e.disease_key = s.disease_key

ON CONFLICT (enfermedad_id, idioma)
DO UPDATE SET
    nombre = EXCLUDED.nombre;


-- ============================================================
-- 4. CATALOGO DE SINTOMAS
-- ============================================================

INSERT INTO medai.sintoma (
    symptom_key
)
SELECT DISTINCT
    btrim(
        jsonb_array_elements_text(
            s.symptom_keys::jsonb
        )
    )
FROM staging.stg_datos_es s
WHERE s.symptom_keys IS NOT NULL
  AND btrim(s.symptom_keys) <> ''

ON CONFLICT (symptom_key)
DO NOTHING;


-- ============================================================
-- 5. TEXTO DE SINTOMAS - ESPAÑOL
-- ============================================================

INSERT INTO medai.sintoma_texto (
    sintoma_id,
    idioma,
    nombre
)
SELECT DISTINCT ON (s.sintoma_id)
    s.sintoma_id,
    'es',
    COALESCE(
        NULLIF(
            btrim(
                detalle -> 'symptom_raw_variantes' ->> 0
            ),
            ''
        ),
        s.symptom_key
    )
FROM staging.stg_datos_es stg

CROSS JOIN LATERAL
    jsonb_array_elements(
        stg.sintomas_detalle_json::jsonb
    ) detalle

JOIN medai.sintoma s
    ON s.symptom_key =
       detalle ->> 'symptom_key'

ORDER BY
    s.sintoma_id,
    COALESCE(
        NULLIF(
            btrim(
                detalle -> 'symptom_raw_variantes' ->> 0
            ),
            ''
        ),
        s.symptom_key
    )

ON CONFLICT (sintoma_id, idioma)
DO UPDATE SET
    nombre = EXCLUDED.nombre;


-- ============================================================
-- 6. TEXTO DE SINTOMAS - INGLES
-- ============================================================

INSERT INTO medai.sintoma_texto (
    sintoma_id,
    idioma,
    nombre
)
SELECT DISTINCT ON (s.sintoma_id)
    s.sintoma_id,
    'en',
    COALESCE(
        NULLIF(
            btrim(
                detalle -> 'symptom_raw_variantes' ->> 0
            ),
            ''
        ),
        s.symptom_key
    )
FROM staging.stg_datos_en stg

CROSS JOIN LATERAL
    jsonb_array_elements(
        stg.sintomas_detalle_json::jsonb
    ) detalle

JOIN medai.sintoma s
    ON s.symptom_key =
       detalle ->> 'symptom_key'

ORDER BY
    s.sintoma_id,
    COALESCE(
        NULLIF(
            btrim(
                detalle -> 'symptom_raw_variantes' ->> 0
            ),
            ''
        ),
        s.symptom_key
    )

ON CONFLICT (sintoma_id, idioma)
DO UPDATE SET
    nombre = EXCLUDED.nombre;


-- ============================================================
-- 7. RELACIONES ENFERMEDAD - SINTOMA
-- ============================================================

INSERT INTO medai.enfermedad_sintoma (
    enfermedad_id,
    sintoma_id,
    apariciones,
    peso_severidad
)
SELECT DISTINCT
    e.enfermedad_id,
    s.sintoma_id,

    COALESCE(
        NULLIF(
            detalle ->> 'apariciones',
            ''
        )::integer,
        0
    ),

    NULLIF(
        detalle ->> 'peso_severidad',
        ''
    )::numeric

FROM staging.stg_datos_es stg

CROSS JOIN LATERAL
    jsonb_array_elements(
        stg.sintomas_detalle_json::jsonb
    ) detalle

JOIN medai.enfermedad e
    ON e.disease_key =
       stg.disease_key

JOIN medai.sintoma s
    ON s.symptom_key =
       detalle ->> 'symptom_key'

ON CONFLICT (
    enfermedad_id,
    sintoma_id
)
DO UPDATE SET
    apariciones =
        EXCLUDED.apariciones,

    peso_severidad =
        EXCLUDED.peso_severidad;

-- ============================================================
-- 8. INFORMACION MEDICA - ESPAÑOL
-- ============================================================

INSERT INTO medai.informacion_medica (
    enfermedad_id,
    idioma,
    tipo,
    contenido,
    orden
)

SELECT
    e.enfermedad_id,
    'es',
    info.tipo,
    btrim(valor),
    ordinalidad

FROM staging.stg_datos_es stg

JOIN medai.enfermedad e
    ON e.disease_key = stg.disease_key

CROSS JOIN LATERAL (

    VALUES
        ('DESCRIPCION', stg.descripcion),
        ('PRECAUCION',  stg.precaucion),
        ('DIETA',       stg.dieta),
        ('EJERCICIO',   stg.ejercicio),
        ('MEDICACION',  stg.medicacion)

) AS info(tipo, json_texto)

CROSS JOIN LATERAL
    jsonb_array_elements_text(
        info.json_texto::jsonb
    )
    WITH ORDINALITY AS x(valor, ordinalidad)

WHERE info.json_texto IS NOT NULL
  AND btrim(info.json_texto) <> ''
  AND btrim(valor) <> ''

ON CONFLICT DO NOTHING;

-- ============================================================
-- 9. INFORMACION MEDICA - INGLES
-- ============================================================

INSERT INTO medai.informacion_medica (
    enfermedad_id,
    idioma,
    tipo,
    contenido,
    orden
)

SELECT
    e.enfermedad_id,
    'en',
    info.tipo,
    btrim(valor),
    ordinalidad

FROM staging.stg_datos_en stg

JOIN medai.enfermedad e
    ON e.disease_key = stg.disease_key

CROSS JOIN LATERAL (

    VALUES
        ('DESCRIPCION', stg.descripcion),
        ('PRECAUCION',  stg.precaucion),
        ('DIETA',       stg.dieta),
        ('EJERCICIO',   stg.ejercicio),
        ('MEDICACION',  stg.medicacion)

) AS info(tipo, json_texto)

CROSS JOIN LATERAL
    jsonb_array_elements_text(
        info.json_texto::jsonb
    )
    WITH ORDINALITY AS x(valor, ordinalidad)

WHERE info.json_texto IS NOT NULL
  AND btrim(info.json_texto) <> ''
  AND btrim(valor) <> ''

ON CONFLICT DO NOTHING;


-- ============================================================
-- 10. PERFIL AGREGADO POR ENFERMEDAD
-- ============================================================

INSERT INTO medai.perfil_enfermedad (
    enfermedad_id,
    cantidad_perfiles,
    edad_promedio,
    generos,
    presion_arterial,
    colesterol,
    outcomes
)
SELECT
    e.enfermedad_id,

    COALESCE(
        NULLIF(
            btrim(stg.n_perfiles_pacientes),
            ''
        )::integer,
        0
    ),

    NULLIF(
        btrim(stg.edad_promedio),
        ''
    )::numeric,

    COALESCE(
        NULLIF(stg.generos_raw, '')::jsonb,
        '[]'::jsonb
    ),

    COALESCE(
        NULLIF(stg.presion_arterial_raw, '')::jsonb,
        '[]'::jsonb
    ),

    COALESCE(
        NULLIF(stg.colesterol_raw, '')::jsonb,
        '[]'::jsonb
    ),

    COALESCE(
        NULLIF(stg.outcomes_raw, '')::jsonb,
        '[]'::jsonb
    )

FROM staging.stg_datos_es stg

JOIN medai.enfermedad e
    ON e.disease_key = stg.disease_key

WHERE COALESCE(
    NULLIF(btrim(stg.n_perfiles_pacientes), '')::integer,
    0
) > 0

ON CONFLICT (enfermedad_id)
DO UPDATE SET

    cantidad_perfiles =
        EXCLUDED.cantidad_perfiles,

    edad_promedio =
        EXCLUDED.edad_promedio,

    generos =
        EXCLUDED.generos,

    presion_arterial =
        EXCLUDED.presion_arterial,

    colesterol =
        EXCLUDED.colesterol,

    outcomes =
        EXCLUDED.outcomes;

-- ============================================================
-- 11. RELACION ENFERMEDAD - FUENTES
-- ============================================================

INSERT INTO medai.enfermedad_fuente (
    enfermedad_id,
    fuente_id
)
SELECT DISTINCT
    e.enfermedad_id,
    f.fuente_id
FROM staging.stg_datos_es stg

JOIN medai.enfermedad e
    ON e.disease_key = stg.disease_key

CROSS JOIN LATERAL
    unnest(
        string_to_array(
            stg.fuentes_dataset,
            '|'
        )
    ) AS fuente(nombre)

JOIN medai.fuente_datos f
    ON f.nombre = btrim(fuente.nombre)

WHERE stg.fuentes_dataset IS NOT NULL
  AND btrim(stg.fuentes_dataset) <> ''

ON CONFLICT (
    enfermedad_id,
    fuente_id
)
DO NOTHING;


-- ============================================================
-- 12. ARCHIVOS DE ORIGEN
-- ============================================================

INSERT INTO medai.archivo_origen (
    nombre_archivo
)
SELECT DISTINCT
    btrim(archivo)
FROM staging.stg_datos_es stg

CROSS JOIN LATERAL
    jsonb_array_elements_text(
        stg.archivos_origen::jsonb
    ) AS x(archivo)

WHERE stg.archivos_origen IS NOT NULL
  AND btrim(stg.archivos_origen) <> ''
  AND btrim(archivo) <> ''

ON CONFLICT (nombre_archivo)
DO NOTHING;

-- ============================================================
-- 13. RELACION ENFERMEDAD - ARCHIVO
-- ============================================================

INSERT INTO medai.enfermedad_archivo (
    enfermedad_id,
    archivo_id
)
SELECT DISTINCT
    e.enfermedad_id,
    a.archivo_id

FROM staging.stg_datos_es stg

JOIN medai.enfermedad e
    ON e.disease_key =
       stg.disease_key

CROSS JOIN LATERAL
    jsonb_array_elements_text(
        stg.archivos_origen::jsonb
    ) AS x(archivo)

JOIN medai.archivo_origen a
    ON a.nombre_archivo =
       btrim(archivo)

WHERE stg.archivos_origen IS NOT NULL
  AND btrim(stg.archivos_origen) <> ''
  AND btrim(archivo) <> ''

ON CONFLICT (
    enfermedad_id,
    archivo_id
)
DO NOTHING;


-- ============================================================
-- FIN DE LA CARGA
-- ============================================================

COMMIT;


-- ============================================================
-- VALIDACIONES
-- ============================================================

SELECT
    'enfermedad' AS entidad,
    COUNT(*) AS cantidad
FROM medai.enfermedad

UNION ALL

SELECT
    'enfermedad_texto',
    COUNT(*)
FROM medai.enfermedad_texto

UNION ALL

SELECT
    'sintoma',
    COUNT(*)
FROM medai.sintoma

UNION ALL

SELECT
    'sintoma_texto',
    COUNT(*)
FROM medai.sintoma_texto

UNION ALL

SELECT
    'enfermedad_sintoma',
    COUNT(*)
FROM medai.enfermedad_sintoma

UNION ALL

SELECT
    'informacion_medica',
    COUNT(*)
FROM medai.informacion_medica

UNION ALL

SELECT
    'perfil_enfermedad',
    COUNT(*)
FROM medai.perfil_enfermedad

UNION ALL

SELECT
    'fuente_datos',
    COUNT(*)
FROM medai.fuente_datos

UNION ALL

SELECT
    'enfermedad_fuente',
    COUNT(*)
FROM medai.enfermedad_fuente

UNION ALL

SELECT
    'archivo_origen',
    COUNT(*)
FROM medai.archivo_origen

UNION ALL

SELECT
    'enfermedad_archivo',
    COUNT(*)
FROM medai.enfermedad_archivo

ORDER BY entidad;


