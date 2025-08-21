# Infraestructura como Código - Agente Anti-Spam

## Despliegue Completo

### 1. Desplegar Infraestructura
```bash
cd iac/
./deploy.sh
```

**Recursos creados:**
- S3 Bucket con archivo CSV de contexto
- Lambda Function con agente CrewAI
- API Gateway con endpoint `/validate`
- IAM Role con permisos mínimos

### 2. Actualizar Código del Agente
```bash
./update_lambda.sh
```

**Acciones realizadas:**
- Empaqueta agente + dependencias
- Actualiza función Lambda
- Prueba con DNI argentino

## Uso del API

### Endpoint
```
POST https://{api-id}.execute-api.us-east-1.amazonaws.com/prod/validate
```

### Payload
```json
{
  "dni": "12345678",
  "notification_type": "promotional"
}
```

### Respuesta
```json
{
  "block": true,
  "reasons": ["Problema técnico activo", "Sentimiento negativo"],
  "customer_context": {
    "sentiment_score": -0.8,
    "last_interaction": "2024-01-15 14:30:00",
    "channel": "whatsapp",
    "notifications_count": 5
  }
}
```

## Esquema de Datos

El archivo CSV en S3 contiene:
- `dni`: Documento único argentino (clave)
- `has_technical_issue`: Boolean
- `support_interaction_active`: Boolean  
- `sentiment_score`: Float (-1 a 1)
- `notifications_last_24h`: Integer
- `last_interaction_date`: Timestamp
- `preferred_channel`: String
- `last_interaction_type`: String

## Limpieza

```bash
aws cloudformation delete-stack --stack-name spam-filter-agent-stack
```