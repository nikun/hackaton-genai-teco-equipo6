import boto3
import pandas as pd
from crewai import Agent, Task, Crew
from datetime import datetime, timedelta
import json

class SpamFilterAgent:
    def __init__(self, s3_bucket: str, csv_file_key: str):
        self.s3_client = boto3.client('s3')
        self.bucket = s3_bucket
        self.csv_key = csv_file_key
        
        # Agente CrewAI para filtro contextual
        self.agent = Agent(
            role='Filtro Anti-Spam Contextual',
            goal='Prevenir envío de notificaciones irrelevantes basándose en contexto del cliente',
            backstory='Especialista en análisis de contexto de telecomunicaciones que identifica cuándo NO enviar comunicaciones comerciales',
            verbose=True
        )
    
    def load_customer_context(self) -> pd.DataFrame:
        """Carga contexto del cliente desde S3"""
        response = self.s3_client.get_object(Bucket=self.bucket, Key=self.csv_key)
        return pd.read_csv(response['Body'])
    
    def should_block_notification(self, dni: str, notification_type: str) -> dict:
        """Determina si bloquear notificación basándose en contexto"""
        
        # Tarea para el agente
        task = Task(
            description=f"""
            Analizar contexto del cliente DNI {dni} para determinar si bloquear notificación tipo '{notification_type}'.
            
            Criterios de bloqueo:
            1. Cliente reportó problemas técnicos en últimas 24h
            2. Interacción de soporte activa
            3. Sentimiento negativo reciente
            4. Frecuencia alta de comunicaciones
            """,
            agent=self.agent
        )
        
        # Cargar datos del cliente
        df = self.load_customer_context()
        customer_data = df[df['dni'] == dni]
        
        if customer_data.empty:
            return {"block": False, "reason": "DNI no encontrado"}
        
        # Análisis contextual
        latest_record = customer_data.iloc[-1]
        
        # Reglas de filtro contextual
        block_reasons = []
        
        # 1. Problemas técnicos recientes
        if latest_record.get('has_technical_issue', False):
            block_reasons.append("Problema técnico activo")
        
        # 2. Soporte activo
        if latest_record.get('support_interaction_active', False):
            block_reasons.append("Interacción de soporte activa")
        
        # 3. Sentimiento negativo
        if latest_record.get('sentiment_score', 0) < -0.5:
            block_reasons.append("Sentimiento negativo")
        
        # 4. Frecuencia alta
        if latest_record.get('notifications_last_24h', 0) > 3:
            block_reasons.append("Frecuencia alta de notificaciones")
        
        should_block = len(block_reasons) > 0
        
        return {
            "block": should_block,
            "reasons": block_reasons,
            "customer_context": {
                "sentiment_score": latest_record.get('sentiment_score', 0),
                "last_interaction": latest_record.get('last_interaction_date'),
                "channel": latest_record.get('preferred_channel'),
                "notifications_count": latest_record.get('notifications_last_24h', 0)
            }
        }

# Función Lambda para AWS
def lambda_handler(event, context):
    """Handler para AWS Lambda"""
    
    # Configuración desde variables de entorno
    import os
    bucket = os.environ.get('S3_BUCKET', 'telco-customer-context')
    csv_key = os.environ.get('CSV_KEY', 'customer_interactions.csv')
    
    # Inicializar agente
    spam_filter = SpamFilterAgent(bucket, csv_key)
    
    # Extraer parámetros del evento
    dni = event.get('dni')
    notification_type = event.get('notification_type', 'promotional')
    
    if not dni:
        return {
            'statusCode': 400,
            'body': json.dumps({'error': 'dni requerido'})
        }
    
    # Ejecutar filtro
    result = spam_filter.should_block_notification(dni, notification_type)
    
    return {
        'statusCode': 200,
        'body': json.dumps(result)
    }

# Ejemplo de uso
if __name__ == "__main__":
    agent = SpamFilterAgent('telco-bucket', 'customer_context_schema.csv')
    result = agent.should_block_notification('12345678', 'promotional')
    print(json.dumps(result, indent=2))