#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { HubOmnicanalStack } from '../lib/hub-omnicanal-stack';

const app = new cdk.App();

new HubOmnicanalStack(app, 'HubOmnicanalStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: 'us-west-2', // Forzar us-east-1 para Bedrock
  },
});