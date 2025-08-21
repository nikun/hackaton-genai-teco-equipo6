# Guía de Despliegue - Hub Omnicanal

## Configuración de los Agentes (Complaints + NPS)

### Variables de Entorno

Copia el archivo `.env.example` a `.env` y configura las variables:

```bash
cp .env.example .env
```

Variables principales:
- `USE_MOCK_DATA=true` - Usar datos mock locales (desarrollo)
- `USE_MOCK_DATA=false` - Usar datos reales de S3 (producción)
- `AWS_REGION` - Región de AWS
- `S3_BUCKET_NAME` - Nombre del bucket S3
- `BEDROCK_MODEL_ID` - ID del modelo de Bedrock

### Instalación y Ejecución

```bash
# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env

# 3. Levantar en localhost (modo desarrollo)
npm run start:dev
```

La aplicación estará disponible en: `http://localhost:3000`

### Endpoints Disponibles

- `GET /agents/complaints?clientId={dni}` - Análisis de reclamos específico
- `GET /agents/nps?clientId={dni}` - Análisis de NPS específico
- `GET /agents/combined?clientId={dni}` - Análisis combinado (complaints + NPS)
- `GET /agents/analyze?clientId={dni}` - Análisis completo orquestado

### Pruebas

```bash
# 1. Probar agentes con datos mock (sin levantar servidor)
node test-agent.js        # Agente de complaints
node test-nps-agent.js    # Agente de NPS

# 2. Levantar la aplicación
npm run start:dev

# 3. Probar endpoints en otra terminal
# Análisis de reclamos
curl "http://localhost:3000/agents/complaints?clientId=23399939"

# Análisis de NPS
curl "http://localhost:3000/agents/nps?clientId=23399939"

# Análisis combinado (complaints + NPS)
curl "http://localhost:3000/agents/combined?clientId=23399939"

# Análisis completo orquestado
curl "http://localhost:3000/agents/analyze?clientId=23399939"

# Otros clientes de prueba
curl "http://localhost:3000/agents/combined?clientId=37140515"
curl "http://localhost:3000/agents/combined?clientId=34469587"
```

### Clientes de Prueba Disponibles

- `23399939` - Cliente con reclamos mixtos
- `37140515` - Cliente con baja satisfacción  
- `34469587` - Cliente con múltiples reclamos pendientes

### Estructura de Datos Mock

**Complaints:** `mocks/complaints/clients-complaints.json`
**NPS:** `mocks/nps/nps-results.json`

**Estructura de reclamos:**

```json
{
  "dni": 23399939,
  "email": "cliente@email.com",
  "telefono": "1131655368",
  "fecha_reclamo": "2024-10-30",
  "tipo_reclamo": "Calidad Señal",
  "servicio_afectado": "Telefonía Móvil",
  "descripcion_breve": "Cobro indebido",
  "estado_reclamo": "Cerrado",
  "prioridad": "Baja",
  "satisfaccion_resolucion": 4,
  "canal_reclamo": "WhatsApp",
  "tiempo_resolucion_dias": 11,
  "compensacion_otorgada": "Parcial"
}
```

### Configuración AWS Bedrock (Producción)

Para usar Bedrock necesitas:

**1. Habilitar modelos en AWS Console:**
- Ir a AWS Bedrock Console
- Seleccionar "Model access" en el menú lateral
- Solicitar acceso a "Claude 3 Sonnet" de Anthropic
- Esperar aprobación (puede tomar unos minutos)

**2. Configurar credenciales AWS:**
```bash
# Opción 1: AWS CLI
aws configure

# Opción 2: Variables de entorno
export AWS_ACCESS_KEY_ID=tu_access_key
export AWS_SECRET_ACCESS_KEY=tu_secret_key
export AWS_REGION=us-east-1
```

**3. Configurar S3:**
- Crear bucket S3 con estructura:
   ```
   s3://bucket-name/
   └── complaints/
       └── clients-complaints.json
   ```

**4. Activar modo producción:**
```bash
# En .env
USE_MOCK_DATA=false
AWS_REGION=us-east-1
S3_BUCKET_NAME=tu-bucket-name
```

**Estructura de NPS:**
```json
{
  "dni": 23399939,
  "email": "cliente@email.com",
  "telefono": "1131655368",
  "fecha_encuesta": "2025-03-31",
  "puntuacion_nps": 6,
  "categoria_nps": "Detractor",
  "servicio_evaluado": "Televisión",
  "canal_encuesta": "App",
  "comentario_adicional": "Excelente",
  "recomendaria_empresa": "Sí"
}
```

### Análisis de los Agentes

**Modo Mock (`USE_MOCK_DATA=true`):**
- Análisis local simplificado
- Sin costos AWS
- Ideal para desarrollo

**Modo Bedrock (`USE_MOCK_DATA=false`):**
- Análisis con IA de Amazon Bedrock
- Requiere configuración AWS
- Análisis más sofisticado

**Métricas analizadas:**
- **Sentimiento**: positive/neutral/negative
- **Permeabilidad**: 0-100 (probabilidad de aceptar comunicaciones)
- **Insights**: Métricas clave del cliente

**Agente de Complaints:** Analiza historial de reclamos, satisfacción de resolución, prioridades
**Agente de NPS:** Analiza encuestas de satisfacción, categorías NPS (Promotor/Pasivo/Detractor)
**Análisis Combinado:** Promedia permeabilidad y determina sentimiento general