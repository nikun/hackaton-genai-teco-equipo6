import { S3Client, ListObjectsV2Command, GetObjectCommand } from '@aws-sdk/client-s3';
import { config } from 'dotenv';

config();

const s3Client = new S3Client({
  region: process.env.AWS_REGION,
});

async function testS3Access() {
  const bucketName = process.env.S3_BUCKET_NAME;
  
  try {
    console.log(`🔍 Probando acceso al bucket: ${bucketName}`);
    
    // Listar objetos
    const listCommand = new ListObjectsV2Command({
      Bucket: bucketName,
      MaxKeys: 10
    });
    
    const listResponse = await s3Client.send(listCommand);
    console.log(`✅ Conexión exitosa. Objetos encontrados: ${listResponse.KeyCount}`);
    
    if (listResponse.Contents?.length) {
      console.log('\n📁 Primeros archivos:');
      listResponse.Contents.slice(0, 5).forEach(obj => {
        console.log(`  - ${obj.Key} (${obj.Size} bytes)`);
      });
      
      // Probar lectura del primer archivo
      const firstKey = listResponse.Contents[0].Key;
      console.log(`\n📖 Probando lectura de: ${firstKey}`);
      
      const getCommand = new GetObjectCommand({
        Bucket: bucketName,
        Key: firstKey
      });
      
      const getResponse = await s3Client.send(getCommand);
      const content = await getResponse.Body?.transformToString();
      console.log(`✅ Archivo leído exitosamente (${content?.length} caracteres)`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

testS3Access();