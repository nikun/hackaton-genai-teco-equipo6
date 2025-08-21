# Tasks - Hub Omnicanal Telco

## Objetivo: Reducir Spam y Maximizar Oportunidades en Servicios Telco

### 1. Setup AWS + CrewAI
- [ ] Configurar AWS CLI y permisos
- [ ] Setup Amazon RDS (PostgreSQL) + ElastiCache
- [ ] Instalar y configurar CrewAI
- [ ] Estructura de datos para contexto cliente telco

### 2. Agentes CrewAI - Ingesta
- [ ] Agente WhatsApp: AWS Lambda + Business API
- [ ] Agente Email: AWS Lambda + SES/WorkMail
- [ ] Parser con AWS Step Functions
- [ ] Cola AWS SQS para procesamiento

### 3. Agente Anti-Spam (CrewAI) - ✅ COMPLETADO
- [x] Detectar interacciones soporte técnico telco
- [x] Identificar problemas de conectividad/facturación
- [x] Filtros contextuales con lógica de negocio
- [x] Sistema frecuencia adaptativa
- [x] Integración con S3 para contexto del cliente
- [x] Búsqueda por DNI argentino

### 4. Agente Sentimiento (CrewAI)
- [ ] Integrar AWS Bedrock (Claude/Titan)
- [ ] Clasificar emociones específicas telco
- [ ] Detectar escalaciones de servicio
- [ ] Scoring satisfacción cliente

### 5. Agente Oportunidades (CrewAI)
- [ ] Detectar upgrades de plan exitosos
- [ ] Identificar momentos para servicios adicionales
- [ ] Detectar churn potencial
- [ ] Algoritmo timing óptimo con ML

### 6. API Gateway AWS
- [ ] Configurar AWS API Gateway
- [ ] Endpoints clave:
  - GET /customer/{id}/spam-filter
  - GET /customer/{id}/telco-opportunities
  - GET /customer/{id}/sentiment
  - POST /notification/validate
- [ ] AWS Cognito para autenticación
- [ ] Documentación con AWS API Gateway

### 7. Monitoreo AWS
- [ ] CloudWatch para métricas agentes
- [ ] X-Ray para trazabilidad CrewAI
- [ ] Dashboard ROI servicios telco
- [ ] Alertas CloudWatch

### 8. Expansión
- [ ] Agente IVR con AWS Connect
- [ ] SNS para webhooks
- [ ] SDK con AWS SDK
- [ ] Optimización SageMaker

## Entregables Telco

**Anti-Spam Telco (2 meses):**
- Filtros para soporte técnico
- Detección problemas conectividad
- API validación notificaciones

**Oportunidades Telco (2 meses):**
- Motor upgrades de plan
- Timing servicios adicionales
- APIs cross-sell telco

**Expansión AWS (1 mes):**
- AWS Connect + SNS
- Métricas CloudWatch

**Total: 5 meses**