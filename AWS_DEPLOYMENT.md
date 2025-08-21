# Despliegue en AWS

## Opción 1: AWS Lambda + API Gateway (Serverless)

### Prerrequisitos
```bash
npm install -g aws-cdk
npm install @aws-cdk/aws-lambda @aws-cdk/aws-apigateway
```

### Estructura CDK
```typescript
// cdk/lib/hub-stack.ts
import * as lambda from '@aws-cdk/aws-lambda';
import * as apigateway from '@aws-cdk/aws-apigateway';

export class HubStack extends Stack {
  constructor(scope: Construct, id: string) {
    super(scope, id);

    const lambdaFunction = new lambda.Function(this, 'HubFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'dist/lambda.handler',
      code: lambda.Code.fromAsset('.'),
      environment: {
        USE_MOCK_DATA: 'false',
        BEDROCK_MODEL_ID: 'anthropic.claude-3-sonnet-20240229-v1:0'
      }
    });

    new apigateway.LambdaRestApi(this, 'HubApi', {
      handler: lambdaFunction
    });
  }
}
```

### Comandos de despliegue
```bash
# 1. Compilar
npm run build

# 2. Desplegar
cdk deploy
```

## Opción 2: ECS Fargate (Contenedores)

### Dockerfile
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY dist/ ./dist/
COPY mocks/ ./mocks/
EXPOSE 3000
CMD ["node", "dist/main.js"]
```

### Despliegue
```bash
# 1. Build imagen
docker build -t hub-omnicanal .

# 2. Push a ECR
aws ecr create-repository --repository-name hub-omnicanal
docker tag hub-omnicanal:latest {account}.dkr.ecr.us-east-1.amazonaws.com/hub-omnicanal
docker push {account}.dkr.ecr.us-east-1.amazonaws.com/hub-omnicanal

# 3. Crear servicio ECS
aws ecs create-service --cluster default --service-name hub-omnicanal
```

## Opción 3: Elastic Beanstalk (Más Simple)

### Preparación
```bash
# 1. Instalar EB CLI
pip install awsebcli

# 2. Inicializar
eb init hub-omnicanal --region us-east-1

# 3. Crear entorno
eb create production

# 4. Desplegar
eb deploy
```

## Recursos AWS Necesarios

### IAM Roles
```json
{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Allow",
      "Action": [
        "bedrock:InvokeModel",
        "s3:GetObject"
      ],
      "Resource": "*"
    }
  ]
}
```

### S3 Bucket
```bash
aws s3 mb s3://hub-omnicanal-data-{random}
aws s3 cp mocks/complaints/clients-complaints.json s3://hub-omnicanal-data-{random}/complaints/
```

### Variables de Entorno (Producción)
```bash
USE_MOCK_DATA=false
AWS_REGION=us-east-1
S3_BUCKET_NAME=hub-omnicanal-data-{random}
BEDROCK_MODEL_ID=anthropic.claude-3-sonnet-20240229-v1:0
```

## Costos Estimados (us-east-1)

### Lambda + API Gateway
- **Lambda**: ~$0.20/millón requests
- **API Gateway**: ~$3.50/millón requests
- **Bedrock Claude**: ~$0.003/1K tokens

### ECS Fargate
- **Fargate**: ~$30/mes (0.25 vCPU, 0.5GB RAM)
- **ALB**: ~$16/mes

### Elastic Beanstalk
- **EC2 t3.micro**: ~$8/mes
- **ALB**: ~$16/mes

## Recomendación

**Para desarrollo/demo**: Elastic Beanstalk
**Para producción**: Lambda + API Gateway (más escalable y económico)