# Hub Omnicanal - Centralizador de Contexto del Cliente

## 📋 Descripción del Proyecto

### 🚨 Problema a Resolver
- **Inundación de notificaciones**: Los usuarios de telecomunicaciones reciben comunicaciones no relacionadas con su contexto actual
- **Pérdida de oportunidades**: Falta de información contextual impide identificar momentos óptimos para cross-selling y up-selling de servicios telco

### 💡 Solución
Este proyecto desarrolla un **hub omnicanal** en AWS que centraliza el contexto del cliente desde múltiples canales (WhatsApp, email, IVR) para crear una vista unificada. El sistema utiliza CrewAI para coordinar agentes especializados que analizan el sentimiento y contexto del cliente, optimizando el timing y relevancia de las comunicaciones comerciales de servicios de telecomunicaciones.

## 🎯 Objetivos

- **Reducir Spam**: Eliminar notificaciones irrelevantes basándose en contexto actual
- **Maximizar Oportunidades**: Identificar momentos óptimos para ofertas comerciales
- **Personalización Inteligente**: Adaptar comunicaciones según sentimiento y comportamiento
- **ROI de Marketing**: Mejorar conversión mediante targeting contextual

## 📁 Estructura del Proyecto

```
hackaton-genai-teco-equipo6/
├── hub/                        # HUB OMNICANAL (Capa Central)
│   ├── ingestion/             # Conectores de canales
│   ├── context_processor/     # Motor de procesamiento contextual
│   └── storage/               # Almacenamiento y esquemas
│       ├── customer_context_schema.csv
│       └── README.md
├── agents/                     # AGENTES CREWAI (Especializados)
│   ├── anti_spam/             # ✅ Agente Anti-Spam
│   │   └── spam_filter_agent.py
│   ├── sentiment/             # Agente Análisis Sentimiento
│   ├── opportunities/         # Agente Oportunidades
│   └── coordinator/           # Agente Coordinador
├── infrastructure/             # INFRAESTRUCTURA AWS
│   ├── cloudformation/        # Templates CloudFormation
│   │   └── spam_filter_infrastructure.yaml
│   └── scripts/               # Scripts de despliegue
│       ├── deploy.sh
│       └── update_lambda.sh
├── docs/                       # DOCUMENTACIÓN
│   └── README.md              # Documentación de IaC
├── README.md                   # Documentación principal
├── requirements.txt            # Dependencias Python
└── TASKS.md                   # Plan de implementación
```

### Estado Actual
- ✅ **Hub - Storage**: Esquema CSV con DNI argentino
- ✅ **Agente Anti-Spam**: Implementado con CrewAI + AWS Lambda
- ✅ **Infraestructura AWS**: CloudFormation + S3 + API Gateway
- 🔄 **Pendientes**: Context Processor, Ingestion, otros Agentes

## 🏗️ Arquitectura del Sistema

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   WhatsApp      │    │     Email       │    │      IVR        │
│   Messages      │    │   Messages      │    │   Interactions  │
└─────────┬───────┘    └─────────┬───────┘    └─────────┬───────┘
          │                      │                      │
          └──────────────────────┼──────────────────────┘
                                 │
                    ┌─────────────▼─────────────┐
                    │     HUB OMNICANAL        │
                    │  ┌─────────────────────┐  │
                    │  │  Data Ingestion     │  │
                    │  └─────────────────────┘  │
                    │  ┌─────────────────────┐  │
                    │  │ Context Processing  │  │
                    │  └─────────────────────┘  │
                    │  ┌─────────────────────┐  │
                    │  │ Sentiment Analysis  │  │
                    │  └─────────────────────┘  │
                    │  ┌─────────────────────┐  │
                    │  │   Data Storage      │  │
                    │  └─────────────────────┘  │
                    └─────────────┬─────────────┘
                                  │
                    ┌─────────────▼─────────────┐
                    │      API Gateway         │
                    └─────────────┬─────────────┘
                                  │
          ┌───────────────────────┼───────────────────────┐
          │                       │                       │
┌─────────▼───────┐    ┌─────────▼───────┐    ┌─────────▼───────┐
│ Notification    │    │   CRM System    │    │  Analytics      │
│   Service       │    │                 │    │   Platform      │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🔧 Componentes Principales

### 1. **Ingesta de Datos**
- Conectores para WhatsApp Business API
- Integración con servicios de email (IMAP/POP3)
- Captura de interacciones IVR
- Normalización de datos de entrada

### 2. **Procesamiento de Contexto**
- Unificación de identidades de cliente
- Construcción de timeline de interacciones
- Enriquecimiento de datos del cliente
- Detección de patrones de comportamiento

### 3. **Análisis de Sentimiento**
- Procesamiento de lenguaje natural (NLP)
- Clasificación de emociones
- Scoring de satisfacción del cliente
- Detección de escalaciones

### 4. **Almacenamiento**
- Base de datos de contexto unificado
- Histórico de interacciones
- Métricas de sentimiento
- Metadatos de cliente

### 5. **API de Consumo**
- RESTful API para acceso a datos
- Webhooks para notificaciones en tiempo real
- SDK para integración simplificada
- Documentación interactiva

## 📊 Casos de Uso

### Prevención de Spam
- **Filtro contextual**: No enviar promociones si el cliente reportó problemas técnicos
- **Timing inteligente**: Evitar notificaciones durante interacciones de soporte
- **Frecuencia adaptativa**: Reducir comunicaciones si el sentimiento es negativo

### Maximización de Ventas
- **Cross-selling contextual**: Ofrecer productos complementarios tras compras exitosas
- **Up-selling oportuno**: Detectar satisfacción alta para proponer upgrades
- **Recuperación de carritos**: Identificar abandono y momento óptimo para reactivar

### Personalización Avanzada
- **Canales preferidos**: Usar el canal donde el cliente está más activo
- **Horarios óptimos**: Comunicar cuando el cliente suele responder positivamente
- **Tono adaptativo**: Ajustar mensaje según el estado emocional detectado

## 🚀 Tecnologías Propuestas

### Sistema Multiagente
- **Framework de Agentes**: CrewAI (tecnología preferida)
- **Orquestador**: AWS Step Functions
- **Comunicación Inter-Agentes**: AWS SQS + SNS
- **Coordinación**: AWS EventBridge

### Hub Omnicanal (Capa Central)
- **Data Ingestion**: Conectores WhatsApp, Email, IVR
- **Context Processing**: Motor de unificación y enriquecimiento
- **Data Storage**: ✅ S3 + CSV con esquema DNI (IMPLEMENTADO)
- **API Gateway**: ✅ Endpoints REST (IMPLEMENTADO)

### Agentes CrewAI (Especializados)
- **Anti-Spam**: ✅ Python + AWS Lambda (IMPLEMENTADO)
- **Sentiment**: AWS Bedrock (Claude/Titan)
- **Opportunities**: Python + AWS SageMaker
- **Coordinator**: AWS Lambda + Step Functions

### Infraestructura AWS
- **Base de Datos**: Amazon RDS (PostgreSQL) + ElastiCache (Redis)
- **Vector DB**: Amazon OpenSearch / AWS Kendra
- **Message Queue**: AWS SQS + SNS
- **API Gateway**: AWS API Gateway
- **Monitoreo**: CloudWatch + X-Ray para observabilidad de agentes
- **Contenedores**: AWS ECS / EKS

## 📈 Métricas y KPIs

### Reducción de Spam
- **Tasa de Opt-out**: Reducción en cancelaciones de suscripción
- **Quejas por Spam**: Disminución de reportes de comunicaciones irrelevantes
- **Engagement Rate**: Aumento en apertura y clicks de notificaciones

### Incremento de Ventas
- **Cross-sell Success**: % de ofertas complementarias aceptadas
- **Up-sell Conversion**: Tasa de conversión en upgrades
- **Revenue per Customer**: Incremento en ingresos por cliente
- **Time to Purchase**: Reducción en ciclo de venta

### Eficiencia Operacional
- **Precisión Contextual**: Accuracy en detección de momento oportuno
- **ROI de Campañas**: Retorno de inversión en marketing
- **Customer Satisfaction**: Mejora en NPS y CSAT

## 🔐 Consideraciones de Seguridad

- Encriptación de datos en tránsito y reposo
- Autenticación y autorización robusta
- Cumplimiento con GDPR/LGPD
- Anonimización de datos sensibles
- Auditoría completa de accesos

## 📋 Roadmap de Desarrollo

### Fase 1: MVP (3 meses)
- [ ] Ingesta básica de WhatsApp y Email
- [ ] Análisis de sentimiento simple
- [ ] API REST básica
- [ ] Dashboard de monitoreo

### Fase 2: Expansión (3 meses)
- [ ] Integración con IVR
- [ ] Análisis de sentimiento avanzado
- [ ] Webhooks y notificaciones
- [ ] SDK para desarrolladores

### Fase 3: Optimización (2 meses)
- [ ] Machine Learning personalizado
- [ ] Escalabilidad horizontal
- [ ] Integraciones adicionales
- [ ] Analytics avanzados

## 🤝 Contribución

Este proyecto busca crear una solución robusta y escalable para la gestión omnicanal del contexto del cliente. Las contribuciones son bienvenidas siguiendo las mejores prácticas de desarrollo y documentación.

## 📞 Contacto

Para más información sobre el proyecto o colaboraciones, contactar al equipo de desarrollo.

---

*Este README será actualizado conforme el proyecto evolucione y se definan más detalles técnicos específicos.*