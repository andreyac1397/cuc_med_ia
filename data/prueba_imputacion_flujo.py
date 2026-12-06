from pathlib import Path
import numpy as np
import pandas as pd

# Paths inside data/processed/
BASE_DIR = Path("data/processed")
ARCHIVO_ORIGINAL = BASE_DIR / "medai_unificado_enfermedades_limpio.csv"
ARCHIVO_PRUEBA = BASE_DIR / "Datos_limpios_ingles.csv"

# 1. Load original clean dataset (never overwritten)
df = pd.read_csv(ARCHIVO_ORIGINAL)


def evaluar_imputacion_mascara(serie: pd.Series, frac_ocultar: float = 0.2, semilla: int = 42):
    """Temporarily masks a fraction of known values and compares mean vs. median."""
    validos = serie.dropna()
    if len(validos) < 5:
        return {"n_validos": int(len(validos)), "error": "Too few values to evaluate"}

    rng = np.random.default_rng(semilla)
    n_ocultar = max(1, int(len(validos) * frac_ocultar))
    idx_ocultos = rng.choice(validos.index, size=n_ocultar, replace=False)

    reales = serie.loc[idx_ocultos].astype(float)
    entrenamiento = serie.drop(index=idx_ocultos).dropna().astype(float)

    pred_media = float(entrenamiento.mean())
    pred_mediana = float(entrenamiento.median())

    mae_media = float(np.mean(np.abs(reales - pred_media)))
    rmse_media = float(np.sqrt(np.mean((reales - pred_media) ** 2)))

    mae_mediana = float(np.mean(np.abs(reales - pred_mediana)))
    rmse_mediana = float(np.sqrt(np.mean((reales - pred_mediana) ** 2)))

    mejor = "mediana" if mae_mediana <= mae_media else "media"

    return {
        "n_validos": int(len(validos)),
        "n_evaluados": int(n_ocultar),
        "mae_media": round(mae_media, 4),
        "rmse_media": round(rmse_media, 4),
        "mae_mediana": round(mae_mediana, 4),
        "rmse_mediana": round(rmse_mediana, 4),
        "mejor_por_mae": mejor,
        "valor_media": round(pred_media, 4),
        "valor_mediana": round(pred_mediana, 4),
    }


# 2. Compare mean vs. median on numeric columns
resultados = {}
for col in ["severidad_promedio", "edad_promedio"]:
    if col in df.columns:
        res = evaluar_imputacion_mascara(df[col], frac_ocultar=0.2, semilla=42)
        resultados[col] = res
        print(f"\n--- {col} ---")
        for k, v in res.items():
            print(f"  {k}: {v}")

# 3. Create trial copy without modifying the original file
df_prueba = df.copy()

for col, res in resultados.items():
  if "mejor_por_mae" in res:
    valor_imputar = (
        res["valor_mediana"]
        if res["mejor_por_mae"] == "mediana"
        else res["valor_media"]
    )
    df_prueba[col] = df_prueba[col].fillna(valor_imputar)

# 4. Keep empty list columns formatted as [] instead of broken NaNs
cols_listas = [
    "descripcion",
    "dieta",
    "ejercicio",
    "medicacion",
    "precaucion",
    "generos_raw",
    "presion_arterial_raw",
    "colesterol_raw",
    "outcomes_raw",
    "symptom_keys",
    "symptom_raw_variantes",
]
for col in cols_listas:
    if col in df_prueba.columns:
        def limpiar_lista(val):
            if pd.isna(val):
                return "[]"
            txt = str(val).strip()
            if txt == "" or txt.lower() == "nan":
                return "[]"
            return txt

        df_prueba[col] = df_prueba[col].apply(limpiar_lista)

# 5. Drop redundant column in trial copy only
cols_a_quitar_prueba = [
    "n_sintomas_unicos",
]
df_prueba = df_prueba.drop(columns=[c for c in cols_a_quitar_prueba if c in df_prueba.columns])

# 6. Save to data/processed/ without touching the original file
ARCHIVO_PRUEBA.parent.mkdir(parents=True, exist_ok=True)
df_prueba.to_csv(ARCHIVO_PRUEBA, index=False)
print(f"\nListo! Guardado en: {ARCHIVO_PRUEBA}")
print(f"Original intacto en: {ARCHIVO_ORIGINAL}")