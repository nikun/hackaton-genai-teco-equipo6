# Guía de Despliegue - Hub Omnicanal

## Configuración del Agente de Reclamos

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
- `GET /agents/analyze?clientId={dni}` - Análisis completo del cliente

### Pruebas

```bash
# 1. Probar el agente con datos mock (sin levantar servidor)
node test-agent.js

# 2. Levantar la aplicación
npm run start:dev

# 3. Probar endpoints en otra terminal
# Análisis de reclamos
curl "http://localhost:3000/agents/complaints?clientId=23399939"

# Análisis completo
curl "http://localhost:3000/agents/analyze?clientId=23399939"

# Otros clientes de prueba
curl "http://localhost:3000/agents/complaints?clientId=37140515"
curl "http://localhost:3000/agents/complaints?clientId=34469587"
```

### Clientes de Prueba Disponibles

- `23399939` - Cliente con reclamos mixtos
- `37140515` - Cliente con baja satisfacción  
- `34469587` - Cliente con múltiples reclamos pendientes

### Estructura de Datos Mock

Los datos de prueba están en `mocks/complaints/clients-complaints.json` con la estructura:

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

### Configuración S3 (Producción)

Para usar datos reales de S3:

1. Configurar credenciales AWS válidas
2. Crear bucket S3 con estructura:
   ```
   s3://bucket-name/
   └── complaints/
       ├── {clientId}/
       │   └── complaints.json
   ```
3. Cambiar `USE_MOCK_DATA=false` en `.env`

### Análisis del Agente

El agente de reclamos analiza:
- **Sentimiento**: positive/neutral/negative
- **Permeabilidad**: 0-100 (probabilidad de aceptar comunicaciones)
- **Insights**: Métricas clave del cliente

Factores que afectan la permeabilidad:
- Satisfacción promedio < 2: Permeabilidad baja (20%)
- Satisfacción promedio > 4: Permeabilidad alta (80%)
- Reclamos críticos: Reduce permeabilidad (-30%)
- Reclamos abiertos: Reduce permeabilidad (-20%)