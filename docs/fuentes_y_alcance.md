# Fuentes, cobertura y reglas de integridad — CUC MedAI

## 1. Fuentes de datos originales (Kaggle)
- **SympScan - Symptomps to Disease:** https://www.kaggle.com/datasets/behzadhassan/sympscan-symptomps-to-disease
- **Disease-Symptom Dataset:** https://www.kaggle.com/datasets/dhivyeshrk/diseases-and-symptoms-dataset
- **Disease and Symptoms dataset:** https://www.kaggle.com/datasets/choongqianzheng/disease-and-symptoms-dataset
- **Disease Symptom Prediction:** https://www.kaggle.com/datasets/itachi9604/disease-symptom-description-dataset
- **Disease Symptoms and Patient Profile Dataset:** https://www.kaggle.com/datasets/uom190346a/disease-symptoms-and-patient-profile-dataset

## 2. Datasets procesados (`data/processed/`)
- `dim_enfermedad_limpio.csv`: 839 filas y 17 columnas (`disease_key` único, banderas `en_A`–`en_E` y `tiene_*`, `nombre_principal`, `n_variantes_nombre`).
- `medai_unificado_enfermedades_limpio.csv`: 839 filas y 28 columnas (`disease_key` único, síntomas, severidades, textos de apoyo, variables de perfil y `n_sintomas_raw_limpios`).

## 3. Cobertura real sobre 839 enfermedades
- Exclusivas de fuente `C` (`en_C = True` y resto en `False`): 619 (73.8%).
- Con síntomas (`tiene_sintomas = True`): 838 (99.9%); sin síntomas: 1.
- Con descripción y precaución (`tiene_descripcion` y `tiene_precaucion`): 133 cada una (132 con ambas).
- Con perfil de pacientes (`tiene_perfil = True`): 116 (13.8%).
- Con dieta, medicación y ejercicio (`tiene_dieta`, `tiene_medicacion`, `tiene_ejercicio`): 100 cada una (11.9%).
- Con severidad numérica (`severidad_promedio` / `severidad_max`): 488 registros (351 sin dato).

## 4. Transformaciones y control de alucinaciones
- Se desempaquetaron y deduplicaron listas anidadas/serializadas (100 filas en `dieta`, `ejercicio` y `medicacion`).
- Se normalizaron espacios en variantes de síntomas y se excluyó `prognosis` de las listas de síntomas.
- Los campos vacíos o ausentes se mantienen vacíos/nulos; el asistente y el flujo en `n8n` deben reportar solo lo respaldado por los datos sin inventar diagnósticos ni tratamientos.S