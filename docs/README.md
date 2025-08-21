# Documentación del Hub Omnicanal

## Arquitectura

### Hub Omnicanal (Capa Central)
El hub centraliza y procesa el contexto del cliente:

- **Ingestion**: Captura datos de WhatsApp, Email, IVR
- **Context Processor**: Unifica identidades, construye timeline
- **Storage**: Almacena contexto unificado con DNI como clave
- **API Gateway**: Expone datos a consumidores

### Agentes CrewAI (Especializados)
Los agentes toman decisiones basadas en el contexto:

- **Anti-Spam**: Filtra notificaciones irrelevantes
- **Sentiment**: Analiza emociones del cliente
- **Opportunities**: Identifica momentos de venta
- **Coordinator**: Orquesta decisiones finales

## Flujo de Datos

1. **Ingestion** → Captura interacciones multicanal
2. **Context Processor** → Unifica y enriquece datos
3. **Storage** → Almacena contexto por DNI
4. **Agentes** → Analizan contexto y toman decisiones
5. **API** → Expone recomendaciones a sistemas externos

## Despliegue

```bash
cd infrastructure/
./deploy.sh    # Despliega infraestructura
./update_lambda.sh  # Actualiza código agentes
```