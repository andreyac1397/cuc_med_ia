
## Instalación y ejecución del frontend

### Requisitos previos

- Git.
- Python 3.
- Node.js y npm (para el servicio de correo electrónico).
- Visual Studio Code (recomendado).
- Navegador web actualizado.

### 1. Clonar el repositorio

```bash
git clone https://github.com/andreyac1397/cuc_med_ia.git
cd cuc_med_ia
```

Si ya dispone del repositorio local, actualícelo:

```bash
git switch main
git pull origin main
```

### 2. Ejecutar la interfaz gráfica

Desde la raíz del proyecto, ejecutar:

```bash
cd frontend
python -m http.server 5500
```

Abrir la siguiente dirección en el navegador:

http://localhost:5500

La interfaz gráfica incluye:

- Diseño adaptable a computadoras y dispositivos móviles.
- Sistema bilingüe en español e inglés.
- Fondo neuronal animado e interactivo.
- Formulario de análisis de síntomas en seis etapas.
- Detección de señales de alarma.
- Selección de síntomas y antecedentes médicos.
- Visualización de resultados.
- Exportación de informes en PDF.
- Envío autorizado de resultados por correo electrónico.

La interfaz puede visualizarse sin ejecutar n8n. Sin embargo, para realizar análisis completos es necesario conectar los servicios correspondientes.

### 3. Configurar la conexión con n8n

Abrir el archivo:

```text
frontend/js/config.js
```

Configurar la dirección del webhook correspondiente al flujo de automatización de n8n.

Ejemplo:

```javascript
webhookUrl: 'http://localhost:5678/webhook/medai',
```

La dirección debe coincidir con el webhook configurado en n8n.

El flujo debe estar publicado o activo para utilizar su URL de producción.

### 4. Configurar el servicio de correo electrónico

Desde la raíz del proyecto, ingresar al directorio del servicio:

```bash
cd email-service
npm install
```

Crear un archivo `.env` en la raíz del repositorio con las siguientes variables:

```env
PORT=3001
GMAIL_USER=correo@example.com
GMAIL_APP_PASSWORD=contraseña_de_aplicacion
EMAIL_TEST_RECIPIENTS=
```

Para utilizar Gmail, se requiere habilitar la verificación en dos pasos y generar una contraseña de aplicación.

Las direcciones adicionales autorizadas para las pruebas pueden indicarse en `EMAIL_TEST_RECIPIENTS`, separadas por comas.

El archivo `.env` contiene información confidencial y no debe publicarse en GitHub.

### 5. Ejecutar el servicio de correo

Desde el directorio `email-service`, ejecutar:

```bash
node server.js
```

El servicio estará disponible localmente en:

http://localhost:3001

Este componente utiliza Node.js, Express y Nodemailer para gestionar el envío autorizado de los resultados.

El envío de correo es opcional y no es necesario para visualizar la interfaz ni exportar informes en PDF.

### 6. Servicios requeridos para la ejecución completa

| Servicio | Dirección local de referencia |
|---|---|
| Interfaz web | http://localhost:5500 |
| Servicio de correo | http://localhost:3001 |
| n8n | http://localhost:5678 |
| PostgreSQL | localhost:5432 |

Los servicios deben ejecutarse de forma simultánea para realizar las pruebas completas de integración. Las direcciones pueden variar según la configuración del entorno.

### Consideraciones

- Utilizar exclusivamente datos ficticios durante las pruebas.
- No compartir credenciales ni claves de API.
- Mantener el archivo `.env` fuera del control de versiones.
- Verificar la disponibilidad del webhook antes de realizar un análisis.
- Autorizar expresamente el envío de resultados por correo electrónico.
- Los informes PDF tienen carácter orientativo y no constituyen un diagnóstico médico.
