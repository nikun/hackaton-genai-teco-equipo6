#!/bin/bash

# Script de despliegue para Agente Anti-Spam
set -e

STACK_NAME="spam-filter-agent-stack"
TEMPLATE_FILE="../cloudformation/spam_filter_infrastructure.yaml"
REGION="us-east-1"

echo "🚀 Desplegando infraestructura del Agente Anti-Spam..."

# Validar template
echo "📋 Validando template CloudFormation..."
aws cloudformation validate-template --template-body file://$TEMPLATE_FILE

# Desplegar stack
echo "🏗️ Desplegando stack: $STACK_NAME"
aws cloudformation deploy \
    --template-file $TEMPLATE_FILE \
    --stack-name $STACK_NAME \
    --capabilities CAPABILITY_NAMED_IAM \
    --region $REGION \
    --parameter-overrides \
        S3BucketName=telco-context-$(date +%s) \
        CSVFileName=customer_interactions.csv

echo "⏳ Esperando que el stack se complete..."
aws cloudformation wait stack-deploy-complete \
    --stack-name $STACK_NAME \
    --region $REGION

# Obtener outputs
echo "📊 Obteniendo información del despliegue..."
aws cloudformation describe-stacks \
    --stack-name $STACK_NAME \
    --region $REGION \
    --query 'Stacks[0].Outputs'

# Obtener nombre del bucket creado
BUCKET_NAME=$(aws cloudformation describe-stacks \
    --stack-name $STACK_NAME \
    --region $REGION \
    --query 'Stacks[0].Outputs[?OutputKey==`S3BucketName`].OutputValue' \
    --output text)

echo "📁 Subiendo archivo CSV al bucket: $BUCKET_NAME"
aws s3 cp ../../hub/storage/customer_context_schema.csv s3://$BUCKET_NAME/customer_interactions.csv

echo "✅ Despliegue completado!"
echo "📝 Próximos pasos:"
echo "   1. ✅ Archivo CSV subido al S3"
echo "   2. Actualizar código Lambda: ./update_lambda.sh"
echo "   3. Probar endpoint API con DNI argentino"