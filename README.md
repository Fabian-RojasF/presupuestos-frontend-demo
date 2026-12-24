# Frontend Demo – Plataforma de Presupuestos

Repositorio **demo** del frontend de una plataforma para la gestión de presupuestos.

Este proyecto corresponde a una **versión de prueba**, no a la versión en producción.

---

## Stack técnico

- TypeScript
- React
- Next.js
- Tailwind CSS
- CSS Modules

---

## Funcionalidades

Frontend que permite a un usuario autenticarse y gestionar presupuestos a través de una interfaz web.

Incluye:

- Login simple mediante autenticación JWT
- Vista principal con acceso a:
  - Creación de presupuestos
  - Listado de presupuestos previamente creados
- Formulario de creación de presupuestos que incluye:
  - Datos generales del presupuesto
  - Información del cliente
  - Detalle de materiales
  - Detalle de mano de obra
- Generación de un presupuesto mediante consumo de la API
- Visualización de un modal con opción de descarga del archivo **PDF** recién generado
- Módulo de listado de presupuestos con opción de edición y descarga individual del PDF
- Edición de presupuestos existentes con recálculo automático de subtotales, IVA y total

*Nota:* El manejo del token de autenticación se realiza mediante `localStorage`.  
Si bien esta no es una práctica recomendada en entornos abiertos, en este caso se utilizó debido a que el proyecto está pensado para un uso personal, bajo un entorno controlado y con un único usuario en producción.

---

## Cómo probar el proyecto en local

### 1. Clonar el repositorio

```bash
git clone https://github.com/Fabian-RojasF/presupuestos-frontend-demo.git
cd presupuestos-frontend-demo
```
### 2. Instalar dependencias
```bash
npm install
```

### 3. Variables de entorno

El proyecto utiliza variables de entorno para definir la URL de la API.
Se incluye un archivo .env.example con la configuración necesaria.

Ejemplo de variable requerida:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```
### 4. Levantar proyecto

```bash
npm run dev
```
La aplicación quedará disponible en: http://localhost:3000.

