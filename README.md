
# CUC MedAI

## Sistema inteligente de análisis de síntomas y orientación médica mediante IA y n8n

**Colegio Universitario de Cartago (CUC)**  
Proyecto Final: IA y Automatización con n8n

## Descripción del proyecto

CUC MedAI es un proyecto académico orientado al desarrollo de un sistema inteligente capaz de analizar síntomas, consultar información médica y generar posibles enfermedades y recomendaciones de atención mediante inteligencia artificial y automatización.

El sistema integra una interfaz web, una base de datos médica y un agente de inteligencia artificial, utilizando n8n como plataforma central de automatización.

## Problemática

Las personas pueden presentar dificultades para interpretar sus síntomas, identificar posibles enfermedades y reconocer situaciones que requieren atención médica inmediata.

CUC MedAI busca proporcionar una herramienta de orientación preliminar basada en información médica confiable, sin sustituir la evaluación de un profesional de la salud.

## Objetivo general

Desarrollar un sistema inteligente de orientación médica que integre inteligencia artificial, bases de datos y automatización mediante n8n para analizar síntomas y proporcionar información fundamentada.

## Objetivos específicos

- Recopilar y procesar información médica de fuentes confiables.
- Diseñar una base de datos de enfermedades y síntomas.
- Implementar un flujo automatizado mediante n8n.
- Integrar un agente de inteligencia artificial con Gemini.
- Implementar un mecanismo RAG para recuperar información médica relevante.
- Incorporar reglas de detección de señales de emergencia.
- Desarrollar una interfaz web para la interacción con el usuario.
- Evaluar el funcionamiento del sistema mediante casos ficticios.

## Tecnologías

| Tecnología | Aplicación |
|---|---|
| n8n | Automatización y coordinación del sistema |
| Gemini API | Inteligencia artificial |
| AI Agent | Análisis y consulta de información |
| RAG | Recuperación de conocimiento médico |
| PostgreSQL | Almacenamiento y consulta de datos |
| Python | Procesamiento de datos |
| Pandas | EDA y ETL |
| HTML | Estructura de la interfaz web |
| CSS | Diseño visual |
| JavaScript | Interacción y comunicación con n8n |
| JSON | Intercambio de información |
| Git y GitHub | Control de versiones |

## Arquitectura del sistema

El sistema estará compuesto por los siguientes componentes:

- Frontend desarrollado con HTML, CSS y JavaScript.
- Backend de automatización mediante n8n.
- Base de datos médica en PostgreSQL.
- Agente de inteligencia artificial conectado a Gemini.
- Mecanismo de recuperación de información RAG.
- Sistema de validación y alertas médicas.
- Comunicación mediante peticiones HTTP y respuestas JSON.

## Funcionamiento general

1. El usuario ingresa sus síntomas mediante la interfaz web.
2. El frontend envía la información a n8n.
3. Se validan los datos y las posibles señales de emergencia.
4. Si existe una emergencia evidente, se genera una alerta inmediata.
5. En los demás casos, el agente consulta la base de datos.
6. La IA analiza los síntomas y la información recuperada.
7. Se realiza una segunda validación de riesgos.
8. Se genera una respuesta orientativa.
9. n8n devuelve los resultados al frontend en formato JSON.

## Estructura del repositorio

```text
CUC_MedAI/
├── data/
│   ├── raw/
│   └── processed/
├── notebooks/
│   ├── 01_EDA.ipynb
│   └── 02_ETL.ipynb
├── database/
│   ├── schema.sql
│   ├── insert_data.sql
│   └── queries.sql
├── workflows/
│   └── CUC_MedAI_workflow.json
├── ai/
│   ├── system_prompt.md
│   └── reglas_emergencia.json
├── frontend/
│   ├── index.html
│   ├── css/
│   │   └── styles.css
│   ├── js/
│   │   └── app.js
│   └── assets/
├── tests/
│   ├── casos_prueba.json
│   ├── resultados_pruebas.md
│   └── reporte_errores.md
├── docs/
├── entregables/
├── README.md
├── .gitignore
├── .env.example
└── requirements.txt
```

## Distribución de responsabilidades

| Área de trabajo | Responsable |
|---|---|
| Investigación, EDA y ETL | Pendiente |
| Base de datos y recuperación de información | Pendiente |
| Automatización y lógica de negocio | Pendiente |
| Inteligencia artificial y RAG | Pendiente |
| Frontend, documentación e integración general | Pendiente |

## Estado del proyecto

**En desarrollo**

- [ ] Investigación y recopilación de datos.
- [ ] Análisis exploratorio y ETL.
- [ ] Diseño e implementación de la base de datos.
- [ ] Desarrollo del flujo de automatización.
- [ ] Integración del agente de inteligencia artificial.
- [ ] Implementación de RAG.
- [ ] Desarrollo del frontend.
- [ ] Pruebas de integración.
- [ ] Documentación final.
- [ ] Exportación del flujo JSON.
- [ ] Presentación y demostración.

## Fuentes de información

- [DDXPlus](https://github.com/mila-iqia/ddxplus)
- [MedlinePlus](https://medlineplus.gov/spanish/)
- [MedlinePlus XML](https://medlineplus.gov/xml.html)
- [Human Phenotype Ontology](https://hpo.jax.org/)
- [Organización Mundial de la Salud](https://www.who.int/es)
- [Organización Panamericana de la Salud](https://www.paho.org/es)
- [Manual MSD](https://www.msdmanuals.com/es)
- [Ministerio de Salud de Costa Rica](https://www.ministeriodesalud.go.cr/)

## Seguridad y privacidad

- No almacenar información médica personal de pacientes.
- Utilizar casos ficticios durante el desarrollo y las pruebas.
- No publicar credenciales ni claves de API.
- Verificar las licencias de los datasets utilizados.
- Fundamentar las reglas de emergencia en fuentes médicas confiables.
- Solicitar validación profesional antes de cualquier uso clínico.

## Advertencia médica

CUC MedAI es un prototipo desarrollado exclusivamente con fines académicos. Los resultados generados constituyen una orientación preliminar y no representan un diagnóstico médico definitivo.

Toda información proporcionada por el sistema deberá ser evaluada por un profesional de la salud.

Este proyecto no constituye un servicio médico oficial del Colegio Universitario de Cartago.

---

**CUC MedAI | Colegio Universitario de Cartago | 2026**
