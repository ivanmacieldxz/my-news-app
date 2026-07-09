# Antigravity Rules & Coding Guidelines

## 1. Principios de Arquitectura y Estilado
- **Principios SOLID y Clean Code**: Mantén una estricta separación de responsabilidades entre la lógica de negocio (`domain`), la captura de datos (`infrastructure`) y la vista (`presentation`).
- **Tipado Estricto**: Usa TypeScript de forma estricta. Evita el uso de `any` y define interfaces o tipos para todas las entidades y props de componentes.
- **Modularidad Visual**: Evita componentes monolíticos. Divide la interfaz en componentes pequeños, reutilizables y con una sola responsabilidad.

## 2. Manejo de APIs y Errores
- **Variables de Entorno**: Las claves de API (como la de NewsAPI) NUNCA deben estar hardcodeadas. Consúmelas mediante variables de entorno (`.env`).
- **Manejo de Estados de Carga y Error**:
  - Todo flujo asíncrono debe manejar explícitamente estados de `loading`, `error` y `success`.
  - Provee fallbacks visuales oportunos cuando falle la conexión a la API o el límite de solicitudes sea alcanzado.
- **Optimización de Traducciones**: No solicites traducciones repetidas a MyMemory API para un mismo titular. Reutiliza el resultado traduciendo solo bajo demanda explícita del usuario.

## 3. Experiencia de Usuario (UX)
- Provee estados vacíos (*empty states*) descriptivos cuando la lista de favoritos o el historial de leídas no contengan elementos.
- Garantiza un diseño responsivo y accesible para navegación en pantallas móviles y de escritorio.
- Nunca uses `window.alert`, `window.confirm`, `window.prompt`, ni muestres mensajes de error o carga mediante popups nativos. Utiliza siempre componentes de UI (Toast, Banner, o estado visual en el componente) para notificar al usuario.
- El diseño de la ui debe ser mobile-first y responsive.

## 4. Reglas para Next.js App Router
- La carpeta `app/` solo debe contener rutas, layouts y contenedores de páginas. No coloques componentes de negocio complejos ni clientes de API directamente dentro de `app/`.
- Marca explícitamente con `'use client'` únicamente aquellos componentes que utilicen hooks de React, eventos de usuario o `localStorage`.