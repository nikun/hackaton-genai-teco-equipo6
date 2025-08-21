#!/bin/bash

# Script para actualizar código Lambda del agente
set -e

FUNCTION_NAME="spam-filter-agent"
AGENT_FILE="../../agents/anti_spam/spam_filter_agent.py"
REQUIREMENTS_FILE="../../requirements.txt"

echo "📦 Empaquetando código del agente..."

# Crear directorio temporal
mkdir -p temp_package
cd temp_package

# Copiar código del agente
cp $AGENT_FILE .

# Instalar dependencias
pip install -r $REQUIREMENTS_FILE -t .

# Crear ZIP
zip -r spam_filter_agent.zip .

echo "🚀 Actualizando función Lambda..."

# Actualizar código Lambda
aws lambda update-function-code \
    --function-name $FUNCTION_NAME \
    --zip-file fileb://spam_filter_agent.zip

echo "✅ Código actualizado!"

# Limpiar
cd ..
rm -rf temp_package

echo "🧪 Probando función con DNI argentino..."
aws lambda invoke \
    --function-name $FUNCTION_NAME \
    --payload '{"dni": "12345678", "notification_type": "promotional"}' \
    response.json

echo "Respuesta del agente:"
cat response.json
echo ""

echo "🧪 Probando con DNI sin problemas..."
aws lambda invoke \
    --function-name $FUNCTION_NAME \
    --payload '{"dni": "87654321", "notification_type": "promotional"}' \
    response2.json

echo "Respuesta del agente:"
cat response2.json