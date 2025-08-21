# Cliente Analysis Demo

Demo frontend para análisis de clientes con arquitectura multiagente.

## Características

- ✅ Interfaz dividida en dos paneles
- ✅ Formulario para identificación de clientes (DNI, Email, Teléfono)
- ✅ Visualización de resultados simple y detallada (JSON)
- ✅ Modo oscuro/claro
- ✅ Header con logo personalizable
- ✅ Responsive design
- ✅ TypeScript para type safety

## Tecnologías

- **Next.js 14** - Framework React con App Router
- **TypeScript** - Tipado estático
- **Tailwind CSS** - Styling utility-first
- **Lucide React** - Iconos

## Desarrollo Local

```bash
# Instalar dependencias
npm install

# Ejecutar en modo desarrollo
npm run dev

# Build para producción
npm run build
```

## Despliegue en AWS

### Opción 1: AWS Amplify (Recomendado)

1. Conecta tu repositorio Git a AWS Amplify
2. Amplify detectará automáticamente la configuración de Next.js
3. El archivo `amplify.yml` está configurado para el build

### Opción 2: AWS S3 + CloudFront

```bash
# Build estático
npm run build

# Los archivos estarán en la carpeta 'out/'
# Subir a S3 y configurar CloudFront
```

## Configuración de API

Edita el archivo `src/app/page.tsx` y reemplaza la función mock `analyzeClient` con tu API Gateway:

```typescript
const analyzeClient = async (request: ClientAnalysisRequest): Promise<ClientAnalysisResponse> => {
  const response = await fetch('TU_API_GATEWAY_URL', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(request)
  });
  return response.json();
};
```

## Personalización

### Logo
Reemplaza el logo en `src/components/Header.tsx` línea 15-17 con tu logo:

```tsx
<img src="/logo.png" alt="Logo" className="w-10 h-10" />
```

### Colores
Modifica los colores en `tailwind.config.ts` en la sección `colors.primary`.

### Tipos de Datos
Ajusta las interfaces en `src/types/index.ts` según tu API.

## Estructura del Proyecto

```
src/
├── app/
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx
├── components/
│   ├── Header.tsx
│   ├── ClientForm.tsx
│   └── ResultDisplay.tsx
└── types/
    └── index.ts
```