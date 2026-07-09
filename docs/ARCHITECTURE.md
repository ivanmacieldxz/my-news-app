# Architecture & Technical Design

## 1. Capas del Sistema

Para garantizar un código limpio, mantenible y desacoplado, el sistema sigue una arquitectura por capas:

- **Domain (`/domain/`)**: Contiene los modelos de datos lógicos, contratos/interfaces de repositorios y tipos principales de la aplicación.
- **Infrastructure (`/infrastructure/`)**: Implementaciones concretas de llamadas a servicios externos (`NewsApiClient`, `TranslationClient`), autenticación (`ClerkAdapter`) y acceso a la base de datos (`PrismaRepository`).
- **Presentation (`/components/` o `/app/`)**: Componentes visuales de la interfaz de usuario (UI), páginas/pantallas, y controladores de estado reactivos.
- **Shared (`/shared/`)**: Constantes, tipos auxiliares, utilidades globales y formateadores de fecha/texto.

---

## 2. Modelos de Datos

### 2.1 Modelo de Datos Core (Lógica y UI)
Modelos utilizados para el flujo de información en la capa de presentación y dominio temporal:
- **`Article` (Noticia)**: Representa la entidad obtenida de NewsAPI. Propiedades: `id` (URL hash), `title`, `description`, `sourceName`, `publishedAt`, `url`, `imageUrl`, `translatedTitle`, `estimatedReadingTime`.
- **`UserPreferences`**: Estado en memoria de preferencias de UI (ej. `theme: 'light' | 'dark'`).

### 2.2 Modelo de Datos Persistente (Base de Datos - Prisma)
Esquema de entidades relacionales que se persistirán en la base de datos **Neon (PostgreSQL)** mediante **Prisma ORM**:

- **`User`**:
  - `id` (String, PK): ID interno de la BD.
  - `clerkUserId` (String, Unique): ID provisto por Clerk para vincular la autenticación.
  - `email` (String, Unique): Correo del usuario.
  - `topicsOfInterest` (String[]): Array de tópicos o categorías elegidas para el feed personalizado.
  - `createdAt` / `updatedAt` (DateTime).
- **`SavedArticle`** (Caché de Artículos interactuados):
  - `id` (String, PK): Hash o URL de la noticia.
  - `title`, `url`, `imageUrl`, `sourceName`, `publishedAt` (Strings/Date): Datos mínimos para renderizar favoritos/historial sin volver a llamar a la API externa.
- **`UserArticleInteraction`** (Relación Usuario-Artículo):
  - `id` (String, PK).
  - `userId` (String, FK -> User).
  - `articleId` (String, FK -> SavedArticle).
  - `isFavorite` (Boolean): Indica si está en favoritos.
  - `savedAt` (DateTime?): Fecha en la que se añadió a favoritos.
  - `readAt` (DateTime?): Fecha de la última lectura (para el historial).
  - *Índice Único compuesto por `[userId, articleId]`*.

---

## 3. Manejo de Estado y Persistencia

- **Persistencia en Base de Datos (Neon + Prisma)**: Los datos de usuarios (intereses), favoritos y el historial de lectura se persisten en una base de datos PostgreSQL alojada en Neon. La capa de *Infrastructure* expondrá repositorios que utilizan el cliente de Prisma (`prisma.user`, `prisma.userArticleInteraction`) para abstraer el acceso a datos.
- **Estado de Autenticación**: Administrado de manera global por los providers de **Clerk** (ej. `ClerkProvider`), facilitando el acceso al `userId` actual desde cualquier componente o endpoint.
- **Estado de la UI**: La capa de *Presentation* será responsable de gestionar estados como:
  - Tema actual (Oscuro/Claro).
  - Feed activo (Principal vs Personalizado).
  - Filtros y término de búsqueda activo.
  - Estado de las peticiones a la API o BD (loading, error, success).

---

## 4. Integraciones Externas (Infrastructure)

- **Neon (PostgreSQL) + Prisma ORM**: Proveedor de persistencia transaccional y relacional.
- **Clerk**: Gestión completa de identidades, sesiones y flujos de login/registro (UI preconstruida y webhooks de sincronización).
- **NewsAPI Client**:
  - `fetchTopHeadlines(category)`: Para cargar el feed principal.
  - `fetchCustomFeed(topics)`: Para cargar el feed personalizado iterando o combinando las búsquedas de los tópicos del usuario.
  - `searchArticles(query)`: Búsqueda por palabra clave.
- **MyMemory Translation Client**:
  - `translate(text, sourceLang, targetLang)`: Obtención asíncrona de traducciones de titulares.
