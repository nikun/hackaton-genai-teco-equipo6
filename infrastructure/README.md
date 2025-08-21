# Infraestructura AWS - Hub Omnicanal

## Despliegue

### 1. Preparar el backend
```bash
# En la raíz del proyecto
npm install
npm run build
```

### 2. Configurar infraestructura
```bash
cd infrastructure
npm install
```

### 3. Configurar AWS CLI
```bash
# Opción 1: Perfil por defecto
aws configure

# Opción 2: Perfil específico
aws configure --profile mi-perfil
```

### 4. Desplegar
```bash
# Opción 1: Perfil por defecto
npm run deploy

# Opción 2: Con perfil específico
AWS_PROFILE=mi-perfil npm run deploy

# Opción 3: Desde la raíz con script
AWS_PROFILE=mi-perfil ./deploy.sh
```

## Recursos Creados

- **Lambda Function**: Ejecuta el backend NestJS
- **API Gateway**: Expone endpoints REST
- **S3 Bucket**: Almacena datos de reclamos
- **IAM Roles**: Permisos para Bedrock y S3

## URLs de Prueba

Después del despliegue, usar la URL del API Gateway:

```bash
# Ejemplo de URL generada
https://abc123.execute-api.us-east-1.amazonaws.com/prod/agents/complaints?clientId=23399939
```

## Comandos Útiles

```bash
# Ver recursos desplegados
npm run synth

# Eliminar infraestructura
npm run destroy

# Ver logs de Lambda
aws logs tail /aws/lambda/HubOmnicanalStack-HubFunction --follow
```

## Costos Estimados

- **Lambda**: $0.20 por millón de requests
- **API Gateway**: $3.50 por millón de requests  
- **S3**: $0.023 por GB/mes
- **Bedrock Claude**: $0.003 por 1K tokens

**Total estimado**: ~$5-20/mes para uso moderado