#!/bin/bash

# Configurar AWS Profile si se proporciona
if [ ! -z "$AWS_PROFILE" ]; then
    echo "🔧 Usando AWS Profile: $AWS_PROFILE"
    export AWS_PROFILE=$AWS_PROFILE
fi

echo "🚀 Desplegando Hub Omnicanal en AWS..."

# 1. Compilar backend
echo "📦 Compilando backend..."
npm install
npm run build

# 2. Preparar infraestructura
echo "🏗️ Preparando infraestructura..."
cd infrastructure
npm install

# 3. Verificar AWS CLI
echo "🔐 Verificando credenciales AWS..."
aws sts get-caller-identity

if [ $? -ne 0 ]; then
    echo "❌ Error: Configurar AWS CLI primero con 'aws configure'"
    echo "💡 O usar: AWS_PROFILE=tu-perfil ./deploy.sh"
    exit 1
fi

# 4. Limpiar stacks fallidos si existen
echo "🧹 Limpiando stacks fallidos..."
aws cloudformation delete-stack --stack-name CDKToolkit 2>/dev/null || true
aws cloudformation delete-stack --stack-name CDKToolkit-Minimal 2>/dev/null || true

# 5. Desplegar directamente (sin bootstrap)
echo "🚀 Desplegando en AWS (sin bootstrap)..."
npx cdk deploy --require-approval never

echo "✅ Despliegue completado!"
echo "📋 Revisar los outputs para obtener la URL del API"