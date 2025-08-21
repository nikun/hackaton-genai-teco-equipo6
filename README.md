# Hub Omnicanal - Sistema de Contexto Unificado del Cliente

## Descripción

Sistema de concentración omnicanal que centraliza el contexto del cliente distribuido en múltiples canales de comunicación. Utiliza análisis de sentimiento y perfilado inteligente para optimizar las comunicaciones y reducir la saturación de notificaciones irrelevantes.

## Problema a Resolver

- **Inundación de notificaciones** no relacionadas al contexto actual del cliente
- **Pérdida de oportunidades** de cross-selling y up-selling por falta de contexto unificado
- **Fragmentación del contexto** del cliente entre diferentes canales (WhatsApp, email, IVR, SMS)

## Arquitectura

### Componentes Principales

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Amazon S3     │    │    Agentes       │    │   Orquestador   │
│ (Fuentes Datos) │───▶│  Especializados  │───▶│    Principal    │
└─────────────────┘    └──────────────────┘    └─────────────────┘
                                                        │
                                                        ▼
                                               ┌─────────────────┐
                                               │   Consumidores  │
                                               │   (Canales)     │
                                               └─────────────────┘
```

### Fuentes de Información

- **Conversaciones previas**: Email, IVR, WhatsApp, SMS
- **Reclamos técnicos**: Historial de incidencias y resoluciones
- **Compras realizadas**: Transacciones y comportamiento de compra
- **Encuestas NPS**: Feedback y satisfacción del cliente

### Agentes Especializados

Cada agente analiza una fuente específica y genera un perfil del cliente:

- **Agente de Conversaciones**: Analiza sentimiento y patrones comunicacionales
- **Agente de Reclamos**: Evalúa nivel de satisfacción y problemas recurrentes
- **Agente de Compras**: Identifica preferencias y oportunidades comerciales
- **Agente NPS**: Procesa feedback y predisposición del cliente

### Orquestador Principal

Agente coordinador que:
- Consulta todos los agentes especializados
- Cada agente accede directamente a S3 para obtener datos del cliente
- Determina la permeabilidad del cliente a comunicaciones
- Proporciona recomendaciones contextuales a los consumidores

## Tecnologías

### Stack Principal
- **Cloud Provider**: AWS
- **Framework**: NestJS + TypeScript
- **Arquitectura**: Multiagente con AWS Bedrock

### Servicios AWS
- **Amazon Bedrock**: Agentes de IA y orquestación multiagente
- **Amazon S3**: Almacenamiento de fuentes de datos (acceso directo por agentes)
- **AWS Lambda**: Funciones serverless para procesamiento
- **Amazon API Gateway**: Exposición de APIs REST
- **Amazon CloudWatch**: Monitoreo y logging

## Flujo de Operación

### Tiempo Real
1. Llega una consulta al orquestador principal
2. Cada agente especializado consulta directamente S3 para obtener datos del cliente
3. Agentes procesan la información y generan perfiles de sentimiento propios de fuente de información
4. Orquestador evalúa el sentimiento en base a las respuestas de los agentes
5. Consumidores reciben resultado del análisis de sentimiento

## Consumidores

- **WhatsApp Business**: Mensajes contextualizados
- **IVR**: Personalización de flujos telefónicos  
- **Push Notifications**: Notificaciones móviles relevantes

## Beneficios Esperados

- **Reducción de spam**: Notificaciones contextuales y oportunas
- **Incremento en conversión**: Cross-selling y up-selling inteligente
- **Mejora en experiencia**: Comunicaciones personalizadas
- **Optimización de recursos**: Menor saturación de canales

## Arquitectura AWS Multiagente

### Agentes Bedrock
- **Agente Orquestador**: Coordinador principal usando Amazon Bedrock Agents
- **Agente de Conversaciones**: Análisis de sentimiento con Bedrock Claude
- **Agente de Reclamos**: Procesamiento de incidencias con Bedrock
- **Agente de Compras**: Análisis de patrones comerciales
- **Agente NPS**: Evaluación de satisfacción del cliente

### Infraestructura
- **Amazon Bedrock**: Runtime de agentes de IA con acceso directo a S3
- **AWS Lambda**: Funciones de procesamiento específicas
- **Amazon EventBridge**: Comunicación entre agentes
- **AWS Step Functions**: Orquestación de workflows
- **Amazon S3**: Data Lake de fuentes omnicanal (acceso directo)
- **Amazon API Gateway**: APIs para consumidores

### Flujo de Agentes
```
Consulta → Bedrock Orchestrator → [Agentes Especializados] → S3 Data → Respuesta
```

## Roadmap

- [ ] Implementación de agentes base
- [ ] Configuración de acceso S3 para agentes
- [ ] Desarrollo del orquestador
- [ ] APIs para consumidores
- [ ] Dashboard de monitoreo
- [ ] Métricas y analytics

## Licencia

MIT License - ver archivo [LICENSE](LICENSE) para más detalles.