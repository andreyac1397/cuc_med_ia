-- ============================================================
-- CUC MedAI
-- reset_data.sql
--
-- Limpia los datos normalizados para reconstruir la BD
-- mediante insert_data.sql.
--
-- IMPORTANTE:
-- No elimina las tablas de staging.
-- No elimina el catálogo fuente_datos A-E.
-- ============================================================

BEGIN;

TRUNCATE TABLE
    medai.enfermedad,
    medai.sintoma,
    medai.archivo_origen
RESTART IDENTITY CASCADE;

COMMIT;


-- ============================================================
-- VALIDACION
-- ============================================================

SELECT
    'enfermedad' AS entidad,
    COUNT(*) AS cantidad
FROM medai.enfermedad

UNION ALL

SELECT
    'sintoma',
    COUNT(*)
FROM medai.sintoma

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
FROM medai.perfil_enfermedad;