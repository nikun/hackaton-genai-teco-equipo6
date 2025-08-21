import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { Handler, Context, APIGatewayProxyEvent, APIGatewayProxyResult } from 'aws-lambda';
import { Server } from 'http';
import { createServer, proxy } from 'aws-serverless-express';
import { eventContext } from 'aws-serverless-express/middleware';

let server: Server;

async function bootstrap(): Promise<Server> {
  const app = await NestFactory.create(AppModule);
  app.use(eventContext());
  app.enableCors();
  await app.init();

  const expressApp = app.getHttpAdapter().getInstance();
  return createServer(expressApp);
}

export const handler: Handler = async (
  event: APIGatewayProxyEvent,
  context: Context,
): Promise<APIGatewayProxyResult> => {
  if (!server) {
    server = await bootstrap();
  }
  return proxy(server, event, context, 'PROMISE').promise;
};