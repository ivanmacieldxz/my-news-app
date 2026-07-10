# My News Feed 📰

Una aplicación web moderna para explorar noticias por categorías, descubrir contenido personalizado basado en tus intereses y gestionar tus lecturas y favoritos.

🌍 **Live Demo:** [https://my-news-feed-ivanmacieldxzs-projects.vercel.app/](https://my-news-feed-ivanmacieldxzs-projects.vercel.app/)

## 🚀 Características Principales

- **Feed Principal y Personalizado**: Explora noticias por categorías generales o recibe un feed "Para Ti" basado en tus tópicos de interés.
- **Búsqueda y Traducción**: Busca noticias específicas y traduce titulares en tiempo real.
- **Gestión de Lectura**: Consulta el tiempo estimado de lectura de una noticia, guarda artículos en Favoritos y mantén un Historial de los artículos consultados.
- **Autenticación Segura**: Registro, inicio de sesión y gestión de perfiles de usuario a través de Clerk.
- **Experiencia de Usuario**: Soporte para Modo Oscuro/Claro y funcionalidad para compartir artículos.

## 🛠️ Tecnologías Utilizadas

- **Framework**: [Next.js](https://nextjs.org/) (React)
- **Base de Datos**: [Neon](https://neon.tech/) (PostgreSQL Serverless)
- **ORM**: [Prisma](https://www.prisma.io/)
- **Autenticación**: [Clerk](https://clerk.com/)
- **APIs Externas**:
  - [NewsAPI](https://newsapi.org/) - Provisión de artículos y titulares.
  - [MyMemory API](https://mymemory.translated.net/) - Traducción de titulares al instante.

## 📚 Documentación

La especificación detallada del proyecto reside en el directorio `docs/`:

- [Requerimientos del Producto (PRD)](./docs/REQUIREMENTS.md)
- [Diseño y Arquitectura del Sistema](./docs/ARCHITECTURE.md)

## 🏁 Cómo Empezar (Getting Started)

### Requisitos Previos
- Node.js (v18+)
- Gestor de paquetes (npm, pnpm o yarn)
- Credenciales y claves de API para Clerk, Neon y NewsAPI.

### Variables de Entorno
Crea un archivo `.env` o `.env.local` en la raíz del proyecto y configura las siguientes variables:

```env
# Clerk Auth
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
CLERK_SECRET_KEY=sk_test_...

# Prisma / Neon Database
DATABASE_URL="postgresql://usuario:password@host.neon.tech/neondb?sslmode=require"

# NewsAPI
NEWS_API_KEY=tu_api_key_de_newsapi
```

### Instalación y Ejecución Local

1. Instala las dependencias del proyecto:
   ```bash
   npm install
   ```

2. Sincroniza y genera el cliente de Prisma para tu base de datos:
   ```bash
   npx prisma db push
   npx prisma generate
   ```

3. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

4. Abre [http://localhost:3000](http://localhost:3000) en tu navegador para comenzar.
