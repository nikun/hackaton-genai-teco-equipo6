import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import { Construct } from 'constructs';
import * as path from 'path';

export class HubOmnicanalStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // S3 Bucket para datos
    const dataBucket = new s3.Bucket(this, 'HubDataBucket', {
      bucketName: `hub-omnicanal-data-${this.account}`,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // Subir datos mock a S3
    new s3deploy.BucketDeployment(this, 'DeployMockData', {
      sources: [s3deploy.Source.asset(path.join(__dirname, '../../mocks'))],
      destinationBucket: dataBucket,
    });

    // IAM Role para Lambda
    const lambdaRole = new iam.Role(this, 'HubLambdaRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
      inlinePolicies: {
        BedrockS3Policy: new iam.PolicyDocument({
          statements: [
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                'bedrock:InvokeModel',
                'bedrock:ListFoundationModels',
              ],
              resources: ['*'],
            }),
            new iam.PolicyStatement({
              effect: iam.Effect.ALLOW,
              actions: [
                's3:GetObject',
                's3:ListBucket',
              ],
              resources: [
                dataBucket.bucketArn,
                `${dataBucket.bucketArn}/*`,
              ],
            }),
          ],
        }),
      },
    });

    // Lambda Function con código inline (evita assets)
    const hubFunction = new lambda.Function(this, 'HubFunction', {
      runtime: lambda.Runtime.NODEJS_18_X,
      handler: 'index.handler',
      code: lambda.Code.fromInline(`
        exports.handler = async (event) => {
          return {
            statusCode: 200,
            headers: {
              'Content-Type': 'application/json',
              'Access-Control-Allow-Origin': '*',
              'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
              'Access-Control-Allow-Headers': 'Content-Type'
            },
            body: JSON.stringify({
              message: 'Hub Omnicanal API - Placeholder',
              path: event.path,
              method: event.httpMethod,
              note: 'Deploy your NestJS code here'
            })
          };
        };
      `),
      role: lambdaRole,
      timeout: cdk.Duration.seconds(30),
      memorySize: 512,
      environment: {
        USE_MOCK_DATA: 'false',
        S3_BUCKET_NAME: dataBucket.bucketName,
        BEDROCK_MODEL_ID: 'anthropic.claude-3-sonnet-20240229-v1:0',
      },
    });

    // API Gateway
    const api = new apigateway.RestApi(this, 'HubApi', {
      restApiName: 'Hub Omnicanal API',
      description: 'API para análisis de sentimiento y permeabilidad de clientes',
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: ['Content-Type', 'X-Amz-Date', 'Authorization', 'X-Api-Key'],
      },
    });

    // Lambda Integration
    const lambdaIntegration = new apigateway.LambdaIntegration(hubFunction, {
      requestTemplates: { 'application/json': '{ "statusCode": "200" }' },
    });

    // API Routes
    const agentsResource = api.root.addResource('agents');
    agentsResource.addMethod('ANY', lambdaIntegration);
    agentsResource.addProxy({
      defaultIntegration: lambdaIntegration,
    });

    // Outputs
    new cdk.CfnOutput(this, 'ApiUrl', {
      value: api.url,
      description: 'URL del API Gateway',
    });

    new cdk.CfnOutput(this, 'S3BucketName', {
      value: dataBucket.bucketName,
      description: 'Nombre del bucket S3',
    });

    new cdk.CfnOutput(this, 'LambdaFunctionName', {
      value: hubFunction.functionName,
      description: 'Nombre de la función Lambda',
    });
  }
}