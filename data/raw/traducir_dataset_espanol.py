import ast
import json
from pathlib import Path
import time
from deep_translator import GoogleTranslator
import pandas as pd

RUTA_INGLES = Path("data/processed/Datos_limpios_ingles.csv")
RUTA_ESPANOL = Path("data/processed/Datos_limpios_espanol.csv")
RUTA_CACHE = Path("data/processed/cache_traduccion_es.json")

# Máximo de textos nuevos a traducir por ejecución (evita bloqueos largos)
MAX_POR_CORRIDA = 150

# Columnas principales visibles (puedes agregar o quitar según lo que ocupe Andrey)
COLUMNAS_A_TRADUCIR = [
    "disease_raw_variantes",
    "symptom_raw_variantes",
    "descripcion",
    "dieta",
    "ejercicio",
    "medicacion",
    "precaucion",
    "generos_raw",
    "presion_arterial_raw",
    "colesterol_raw",
    "outcomes_raw",
]

translator = GoogleTranslator(source="en", target="es")

if RUTA_CACHE.exists():
  cache = json.loads(RUTA_CACHE.read_text(encoding="utf-8"))
else:
  cache = {}


def guardar_cache():
  RUTA_CACHE.parent.mkdir(parents=True, exist_ok=True)
  RUTA_CACHE.write_text(
      json.dumps(cache, ensure_ascii=False, indent=2), encoding="utf-8"
  )


def parsear_estructura(valor):
  if isinstance(valor, (list, dict)):
    return valor, True
  if not isinstance(valor, str):
    return valor, False
  s = valor.strip()
  if not s:
    return valor, False
  if s.startswith("[") or s.startswith("{"):
    try:
      return json.loads(s), True
    except Exception:
      try:
        return ast.literal_eval(s), True
      except Exception:
        return valor, False
  return valor, False


def recolectar_textos(obj, encontrados: set):
  if isinstance(obj, list):
    for x in obj:
      recolectar_textos(x, encontrados)
  elif isinstance(obj, dict):
    for v in obj.values():
      recolectar_textos(v, encontrados)
  elif isinstance(obj, str):
    limpio = obj.strip()
    if limpio and limpio not in cache:
      encontrados.add(limpio)


def traducir_lote(textos: list[str]):
  if not textos:
    print("No hay textos nuevos pendientes en este lote.")
    return

  total = len(textos)
  print(f"Procesando lote de {total} textos nuevos...")
  bloqueos_seguidos = 0

  for i, texto in enumerate(textos, start=1):
    if texto in cache:
      continue

    try:
      time.sleep(1.1)
      traducido = translator.translate(texto)
      if traducido:
        cache[texto] = traducido
        bloqueos_seguidos = 0
      if i % 15 == 0 or i == total:
        guardar_cache()
        print(f"Lote: {i}/{total} | Total en caché: {len(cache)}")
    except Exception as e:
      bloqueos_seguidos += 1
      print(f"[{i}/{total}] Aviso en '{texto[:28]}...': {str(e)[:80]}")
      # Si Google sigue limitando, corta este lote para no perder tiempo
      if bloqueos_seguidos >= 5:
        print(
            "Google está limitando las peticiones ahorita. Detengo el lote y"
            " guardo caché."
        )
        guardar_cache()
        break
      time.sleep(2.5)


def traducir_estructura(obj):
  if isinstance(obj, list):
    if len(obj) == 0:
      return []
    return [traducir_estructura(x) for x in obj]
  if isinstance(obj, dict):
    return {k: traducir_estructura(v) for k, v in obj.items()}
  if isinstance(obj, str):
    limpio = obj.strip()
    return cache.get(limpio, obj)
  return obj


def main():
  if not RUTA_INGLES.exists():
    raise FileNotFoundError(f"No se encontró {RUTA_INGLES}")

  df = pd.read_csv(RUTA_INGLES)
  df_es = df.copy()

  pendientes = set()
  for col in COLUMNAS_A_TRADUCIR:
    if col not in df_es.columns:
      continue
    for val in df_es[col]:
      if pd.isna(val):
        continue
      est, es_est = parsear_estructura(val)
      if es_est:
        recolectar_textos(est, pendientes)
      else:
        limpio = str(val).strip()
        if limpio and limpio not in cache:
          pendientes.add(limpio)

  lote = sorted(pendientes)[:MAX_POR_CORRIDA]
  traducir_lote(lote)
  guardar_cache()

  # Reconstruir CSV con lo que ya esté traducido en caché
  for col in COLUMNAS_A_TRADUCIR:
    if col not in df_es.columns:
      continue
    nuevos = []
    for val in df_es[col]:
      if pd.isna(val):
        nuevos.append(val)
        continue
      est, es_est = parsear_estructura(val)
      if es_est:
        nuevos.append(
            json.dumps(traducir_estructura(est), ensure_ascii=False)
        )
      else:
        limpio = str(val).strip()
        nuevos.append(cache.get(limpio, str(val)))
    df_es[col] = nuevos

  RUTA_ESPANOL.parent.mkdir(parents=True, exist_ok=True)
  df_es.to_csv(RUTA_ESPANOL, index=False, encoding="utf-8-sig")
  print(f"CSV actualizado en: {RUTA_ESPANOL}")


if __name__ == "__main__":
  main()