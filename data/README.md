# Esquema CSV - Contexto del Cliente

## Campos Mínimos Requeridos

| Campo | Tipo | Descripción | Ejemplo |
|-------|------|-------------|---------|
| `dni` | string | DNI del cliente (clave única) | "12345678" |
| `has_technical_issue` | boolean | Problema técnico activo | true/false |
| `support_interaction_active` | boolean | Interacción de soporte en curso | true/false |
| `sentiment_score` | float | Score de sentimiento (-1 a 1) | -0.8, 0.6 |
| `notifications_last_24h` | integer | Notificaciones enviadas últimas 24h | 0, 3, 5 |
| `last_interaction_date` | datetime | Fecha última interacción | "2024-01-15 14:30:00" |
| `preferred_channel` | string | Canal preferido del cliente | "whatsapp", "email", "ivr" |
| `last_interaction_type` | string | Tipo de última interacción | "soporte_tecnico", "consulta_comercial" |

## Criterios de Filtro Anti-Spam

1. **Problema técnico activo** (`has_technical_issue = true`) → BLOQUEAR
2. **Soporte activo** (`support_interaction_active = true`) → BLOQUEAR  
3. **Sentimiento negativo** (`sentiment_score < -0.5`) → BLOQUEAR
4. **Frecuencia alta** (`notifications_last_24h > 3`) → BLOQUEAR

## Tipos de Interacción

- `soporte_tecnico`: Problemas de conectividad, fallas
- `reclamo_facturacion`: Consultas sobre facturación
- `consulta_comercial`: Información sobre planes/servicios
- `upgrade_plan`: Cambios de plan exitosos
- `soporte_general`: Consultas generales