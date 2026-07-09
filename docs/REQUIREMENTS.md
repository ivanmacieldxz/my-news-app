# Product Requirements Document (PRD) - News Explorer MVP

## Objetivo
Aplicación web para explorar noticias por categorías, traducirlas y gestionar lecturas/favoritos. Incluye un sistema de autenticación para ofrecer feeds personalizados según los intereses del usuario, persistiendo toda la información de manera segura en una base de datos.

## Autenticación y Usuarios
- Registro e inicio de sesión gestionado mediante **Clerk**.
- Durante o después del registro, el usuario podrá seleccionar sus **tópicos de interés** para personalizar su experiencia de descubrimiento de noticias.

## Pantallas (Vistas)
1. **Feed de Noticias**:
   - **Feed Principal**: Selector de categorías generales (e.g., Technology, Business, Science, Sports) y lista de noticias filtradas.
   - **Feed Personalizado (Para Ti)**: Lista de noticias basadas en los tópicos de interés guardados en el perfil del usuario.
   - Búsqueda de noticias por palabra clave.
   - Botón de traducción rápida para el titular (vía MyMemory API).
2. **Detalle de Noticia**:
   - Vista ampliada de la noticia (imagen, descripción, fuente, fecha, link original).
   - **Tiempo estimado de lectura** (calculado en base a la longitud del texto).
   - **Compartir artículo** (funcionalidad de copiar enlace o uso de Web Share API).
   - Opción de guardar/quitar de favoritos.
   - Marcar como leída explícita o implícitamente al acceder.
3. **Lista de Favoritos**:
   - Vista de artículos guardados, obtenidos desde la base de datos.
   - Filtros o búsqueda rápida dentro de favoritos.
4. **Historial de Leídas**:
   - Registro cronológico de artículos consultados con fecha de lectura.
5. **Perfil / Configuración**:
   - Gestión de cuenta y sesión (Clerk).
   - Selección y actualización de **tópicos de interés**.
   - Selector de **Modo Oscuro/Claro** (Dark/Light Theme) para personalización de UI.

## Integraciones Externas y Herramientas
- **NewsAPI**: Fetching de titulares y noticias por categoría, query o tópicos de interés.
- **MyMemory Translation API**: Traducción de titulares.
- **Clerk**: Gestión de usuarios y flujos de autenticación.
- **Neon Database + Prisma ORM**: Base de datos Serverless (PostgreSQL) para persistir datos de usuarios, sus intereses, favoritos e historial.