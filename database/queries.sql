-- ============================================================
-- CUC MedAI
-- queries.sql
--
-- Consultas de recuperacion para PostgreSQL / n8n / RAG.
-- Estas consultas recuperan candidatos y contexto disponible.
-- NO representan un diagnostico medico.
-- ============================================================

SET search_path TO medai, public;


-- ============================================================
-- 1. RANKING DE ENFERMEDADES POR SINTOMAS
--
-- Ejemplo fijo para pruebas en DBeaver:
-- sintomas = headache + nausea
-- idioma   = es
-- ============================================================

WITH sintomas_usuario AS (
    SELECT sintoma_id
    FROM medai.sintoma
    WHERE symptom_key IN (
        'headache',
        'nausea'
    )
)

SELECT
    e.disease_key,
    et.nombre AS enfermedad,
    et.idioma,

    COUNT(DISTINCT es.sintoma_id)
        AS sintomas_coincidentes,

    SUM(es.apariciones)
        AS evidencia_total,

    ROUND(
        AVG(es.peso_severidad)
            FILTER (
                WHERE es.peso_severidad IS NOT NULL
            ),
        2
    ) AS severidad_promedio

FROM sintomas_usuario su

JOIN medai.enfermedad_sintoma es
    ON es.sintoma_id = su.sintoma_id

JOIN medai.enfermedad e
    ON e.enfermedad_id = es.enfermedad_id

JOIN medai.enfermedad_texto et
    ON et.enfermedad_id = e.enfermedad_id
   AND et.idioma = 'es'

GROUP BY
    e.enfermedad_id,
    e.disease_key,
    et.nombre,
    et.idioma

ORDER BY
    sintomas_coincidentes DESC,
    evidencia_total DESC

LIMIT 10;


-- ============================================================
-- 2. CONTEXTO MEDICO DETALLADO DE UNA ENFERMEDAD
--
-- Ejemplo fijo para pruebas en DBeaver:
-- disease_key = actinickeratosis
-- idioma      = es
-- ============================================================

SELECT
    e.disease_key,
    et.nombre AS enfermedad,
    et.idioma,
    im.tipo,
    im.contenido,
    im.orden

FROM medai.enfermedad e

JOIN medai.enfermedad_texto et
    ON et.enfermedad_id = e.enfermedad_id
   AND et.idioma = 'es'

LEFT JOIN medai.informacion_medica im
    ON im.enfermedad_id = e.enfermedad_id
   AND im.idioma = et.idioma

WHERE e.disease_key = 'actinickeratosis'

ORDER BY
    im.tipo,
    im.orden;


-- ============================================================
-- 3. CONTEXTO MEDICO AGRUPADO PARA RAG
--
-- Devuelve una fila por enfermedad.
-- Ejemplo fijo para pruebas en DBeaver:
-- disease_key = actinickeratosis
-- idioma      = es
-- ============================================================

SELECT
    e.disease_key,
    et.nombre AS enfermedad,
    et.idioma,

    COALESCE(
        jsonb_agg(im.contenido ORDER BY im.orden)
            FILTER (
                WHERE im.tipo = 'DESCRIPCION'
            ),
        '[]'::jsonb
    ) AS descripcion,

    COALESCE(
        jsonb_agg(im.contenido ORDER BY im.orden)
            FILTER (
                WHERE im.tipo = 'PRECAUCION'
            ),
        '[]'::jsonb
    ) AS precauciones,

    COALESCE(
        jsonb_agg(im.contenido ORDER BY im.orden)
            FILTER (
                WHERE im.tipo = 'DIETA'
            ),
        '[]'::jsonb
    ) AS dieta,

    COALESCE(
        jsonb_agg(im.contenido ORDER BY im.orden)
            FILTER (
                WHERE im.tipo = 'EJERCICIO'
            ),
        '[]'::jsonb
    ) AS ejercicio,

    COALESCE(
        jsonb_agg(im.contenido ORDER BY im.orden)
            FILTER (
                WHERE im.tipo = 'MEDICACION'
            ),
        '[]'::jsonb
    ) AS medicacion

FROM medai.enfermedad e

JOIN medai.enfermedad_texto et
    ON et.enfermedad_id = e.enfermedad_id
   AND et.idioma = 'es'

LEFT JOIN medai.informacion_medica im
    ON im.enfermedad_id = e.enfermedad_id
   AND im.idioma = et.idioma

WHERE e.disease_key = 'actinickeratosis'

GROUP BY
    e.enfermedad_id,
    e.disease_key,
    et.nombre,
    et.idioma;


-- ============================================================
-- 4. TOP ENFERMEDADES + CONTEXTO MEDICO PARA RAG
--
-- Ejemplo fijo para pruebas en DBeaver:
-- sintomas = headache + nausea
-- idioma   = es
-- limite   = 5
-- ============================================================

WITH sintomas_usuario AS (
    SELECT sintoma_id
    FROM medai.sintoma
    WHERE symptom_key IN (
        'headache',
        'nausea'
    )
),

ranking AS (
    SELECT
        e.enfermedad_id,
        e.disease_key,

        COUNT(DISTINCT es.sintoma_id)
            AS sintomas_coincidentes,

        SUM(es.apariciones)
            AS evidencia_total,

        ROUND(
            AVG(es.peso_severidad)
                FILTER (
                    WHERE es.peso_severidad IS NOT NULL
                ),
            2
        ) AS severidad_promedio

    FROM sintomas_usuario su

    JOIN medai.enfermedad_sintoma es
        ON es.sintoma_id = su.sintoma_id

    JOIN medai.enfermedad e
        ON e.enfermedad_id = es.enfermedad_id

    GROUP BY
        e.enfermedad_id,
        e.disease_key

    ORDER BY
        sintomas_coincidentes DESC,
        evidencia_total DESC

    LIMIT 5
)

SELECT
    r.disease_key,
    et.nombre AS enfermedad,
    et.idioma,

    r.sintomas_coincidentes,
    r.evidencia_total,
    r.severidad_promedio,

    COALESCE(
        jsonb_agg(im.contenido ORDER BY im.orden)
            FILTER (
                WHERE im.tipo = 'DESCRIPCION'
            ),
        '[]'::jsonb
    ) AS descripcion,

    COALESCE(
        jsonb_agg(im.contenido ORDER BY im.orden)
            FILTER (
                WHERE im.tipo = 'PRECAUCION'
            ),
        '[]'::jsonb
    ) AS precauciones,

    COALESCE(
        jsonb_agg(im.contenido ORDER BY im.orden)
            FILTER (
                WHERE im.tipo = 'DIETA'
            ),
        '[]'::jsonb
    ) AS dieta,

    COALESCE(
        jsonb_agg(im.contenido ORDER BY im.orden)
            FILTER (
                WHERE im.tipo = 'EJERCICIO'
            ),
        '[]'::jsonb
    ) AS ejercicio,

    COALESCE(
        jsonb_agg(im.contenido ORDER BY im.orden)
            FILTER (
                WHERE im.tipo = 'MEDICACION'
            ),
        '[]'::jsonb
    ) AS medicacion

FROM ranking r

JOIN medai.enfermedad_texto et
    ON et.enfermedad_id = r.enfermedad_id
   AND et.idioma = 'es'

LEFT JOIN medai.informacion_medica im
    ON im.enfermedad_id = r.enfermedad_id
   AND im.idioma = et.idioma

GROUP BY
    r.enfermedad_id,
    r.disease_key,
    et.nombre,
    et.idioma,
    r.sintomas_coincidentes,
    r.evidencia_total,
    r.severidad_promedio

ORDER BY
    r.sintomas_coincidentes DESC,
    r.evidencia_total DESC;


-- ============================================================
-- 5. CONSULTA PARAMETRIZADA PARA N8N
--
-- $1 = symptom_keys separados por "|"
--      ejemplo: headache|nausea
--
-- $2 = idioma: es o en
--
-- Query Parameters en n8n:
-- {{ $json.symptoms }},{{ $json.language }}
--
-- Recuperacion de candidatos, NO diagnostico.
-- ============================================================

WITH parametros AS (
    SELECT
        CASE
            WHEN lower(btrim($2::text)) IN ('es', 'en')
                THEN lower(btrim($2::text))
            ELSE 'es'
        END AS idioma
),

sintomas_entrada AS (
    SELECT DISTINCT
        btrim(lower(valor)) AS symptom_key
    FROM unnest(
        string_to_array($1::text, '|')
    ) AS entrada(valor)
    WHERE btrim(valor) <> ''
),

conteo_solicitado AS (
    SELECT
        COUNT(*)::integer AS sintomas_solicitados
    FROM sintomas_entrada
),

sintomas_usuario AS (
    SELECT
        s.sintoma_id,
        s.symptom_key
    FROM sintomas_entrada entrada
    JOIN medai.sintoma s
        ON s.symptom_key = entrada.symptom_key
),

conteo_reconocido AS (
    SELECT
        COUNT(*)::integer AS sintomas_reconocidos
    FROM sintomas_usuario
),

ranking AS (
    SELECT
        e.enfermedad_id,
        e.disease_key,

        COUNT(DISTINCT es.sintoma_id)::integer
            AS sintomas_coincidentes,

        cs.sintomas_solicitados,

        cr.sintomas_reconocidos,

        ROUND(
            COUNT(DISTINCT es.sintoma_id)::numeric
            / NULLIF(cs.sintomas_solicitados, 0),
            4
        ) AS porcentaje_coincidencia,

        COALESCE(
            SUM(es.apariciones),
            0
        )::bigint AS evidencia_total,

        ROUND(
            AVG(es.peso_severidad)
                FILTER (
                    WHERE es.peso_severidad IS NOT NULL
                ),
            2
        ) AS severidad_promedio

    FROM sintomas_usuario su

    JOIN medai.enfermedad_sintoma es
        ON es.sintoma_id = su.sintoma_id

    JOIN medai.enfermedad e
        ON e.enfermedad_id = es.enfermedad_id

    CROSS JOIN conteo_solicitado cs
    CROSS JOIN conteo_reconocido cr

    GROUP BY
        e.enfermedad_id,
        e.disease_key,
        cs.sintomas_solicitados,
        cr.sintomas_reconocidos

    ORDER BY
        sintomas_coincidentes DESC,
        porcentaje_coincidencia DESC,
        evidencia_total DESC,
        e.disease_key

    LIMIT 5
)

SELECT
    r.disease_key,
    et.nombre AS enfermedad,
    et.idioma,

    r.sintomas_coincidentes,
    r.sintomas_solicitados,
    r.sintomas_reconocidos,
    r.porcentaje_coincidencia,
    r.evidencia_total,
    r.severidad_promedio,

    COALESCE(
        jsonb_agg(
            im.contenido
            ORDER BY im.orden
        ) FILTER (
            WHERE im.tipo = 'DESCRIPCION'
        ),
        '[]'::jsonb
    ) AS descripcion,

    COALESCE(
        jsonb_agg(
            im.contenido
            ORDER BY im.orden
        ) FILTER (
            WHERE im.tipo = 'PRECAUCION'
        ),
        '[]'::jsonb
    ) AS precauciones,

    COALESCE(
        jsonb_agg(
            im.contenido
            ORDER BY im.orden
        ) FILTER (
            WHERE im.tipo = 'DIETA'
        ),
        '[]'::jsonb
    ) AS dieta,

    COALESCE(
        jsonb_agg(
            im.contenido
            ORDER BY im.orden
        ) FILTER (
            WHERE im.tipo = 'EJERCICIO'
        ),
        '[]'::jsonb
    ) AS ejercicio,

    COALESCE(
        jsonb_agg(
            im.contenido
            ORDER BY im.orden
        ) FILTER (
            WHERE im.tipo = 'MEDICACION'
        ),
        '[]'::jsonb
    ) AS medicacion

FROM ranking r

CROSS JOIN parametros p

JOIN medai.enfermedad_texto et
    ON et.enfermedad_id = r.enfermedad_id
   AND et.idioma = p.idioma

LEFT JOIN medai.informacion_medica im
    ON im.enfermedad_id = r.enfermedad_id
   AND im.idioma = p.idioma

GROUP BY
    r.enfermedad_id,
    r.disease_key,
    et.nombre,
    et.idioma,
    r.sintomas_coincidentes,
    r.sintomas_solicitados,
    r.sintomas_reconocidos,
    r.porcentaje_coincidencia,
    r.evidencia_total,
    r.severidad_promedio

ORDER BY
    r.sintomas_coincidentes DESC,
    r.porcentaje_coincidencia DESC,
    r.evidencia_total DESC,
    r.disease_key;

-- ============================================================
-- 6. VALIDACION DE SYMPTOM_KEYS RECIBIDOS
--
-- $1 = symptom_keys separados por "|"
-- ejemplo: headache|nausea|unknownsymptom
-- ============================================================

WITH entrada AS (
    SELECT DISTINCT
        btrim(lower(valor)) AS symptom_key
    FROM unnest(
        string_to_array($1::text, '|')
    ) AS datos(valor)
    WHERE btrim(valor) <> ''
)

SELECT
    entrada.symptom_key,

    s.sintoma_id,

    COALESCE(
        st_es.nombre,
        entrada.symptom_key
    ) AS nombre_es,

    COALESCE(
        st_en.nombre,
        entrada.symptom_key
    ) AS nombre_en,

    (s.sintoma_id IS NOT NULL)
        AS reconocido

FROM entrada

LEFT JOIN medai.sintoma s
    ON s.symptom_key = entrada.symptom_key

LEFT JOIN medai.sintoma_texto st_es
    ON st_es.sintoma_id = s.sintoma_id
   AND st_es.idioma = 'es'

LEFT JOIN medai.sintoma_texto st_en
    ON st_en.sintoma_id = s.sintoma_id
   AND st_en.idioma = 'en'

ORDER BY
    reconocido DESC,
    entrada.symptom_key;

-- ============================================================
-- 7. BUSQUEDA DE SYMPTOM_KEY POR TEXTO LOCALIZADO
--
-- $1 = texto del sintoma
--      ejemplo: dolor de cabeza
--
-- $2 = idioma
--      es o en
-- ============================================================

SELECT
    s.symptom_key,
    st.nombre,
    st.idioma

FROM medai.sintoma s

JOIN medai.sintoma_texto st
    ON st.sintoma_id = s.sintoma_id

WHERE st.idioma = CASE
    WHEN lower(btrim($2::text)) IN ('es', 'en')
        THEN lower(btrim($2::text))
    ELSE 'es'
END

AND lower(btrim(st.nombre))
    = lower(btrim($1::text))

LIMIT 10;

-- ============================================================
-- 8. TRAZABILIDAD DE UNA ENFERMEDAD
--
-- $1 = disease_key
-- ejemplo: actinickeratosis
-- ============================================================

SELECT
    e.disease_key,

    COALESCE(
        jsonb_agg(
            DISTINCT jsonb_build_object(
                'codigo',
                f.codigo,

                'fuente',
                f.nombre
            )
        ) FILTER (
            WHERE f.fuente_id IS NOT NULL
        ),
        '[]'::jsonb
    ) AS fuentes,

    COALESCE(
        jsonb_agg(
            DISTINCT a.nombre_archivo
        ) FILTER (
            WHERE a.archivo_id IS NOT NULL
        ),
        '[]'::jsonb
    ) AS archivos_origen

FROM medai.enfermedad e

LEFT JOIN medai.enfermedad_fuente ef
    ON ef.enfermedad_id = e.enfermedad_id

LEFT JOIN medai.fuente_datos f
    ON f.fuente_id = ef.fuente_id

LEFT JOIN medai.enfermedad_archivo ea
    ON ea.enfermedad_id = e.enfermedad_id

LEFT JOIN medai.archivo_origen a
    ON a.archivo_id = ea.archivo_id

WHERE e.disease_key = lower(
    btrim($1::text)
)

GROUP BY
    e.enfermedad_id,
    e.disease_key;
