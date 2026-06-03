# Mirmi Inventario — Guía de Instalación

## Requisitos
- PHP 8.2+
- Node.js 18+
- MySQL 8+
- Composer

---

## Backend (Laravel)

```bash
cd inventario-backend

# 1. Instalar dependencias
composer install

# 2. Copiar configuración
cp .env.example .env

# 3. Generar clave
php artisan key:generate

# 4. Configurar base de datos en .env
#    DB_DATABASE=mirmi_inventario
#    DB_USERNAME=tu_usuario
#    DB_PASSWORD=tu_password

# 5. Crear base de datos y ejecutar migraciones
php artisan migrate --seed

# 6. Iniciar servidor
php artisan serve
# API disponible en: http://localhost:8000/api/v1
```

---

## Frontend (React + Vite)

```bash
cd inventario-frontend

# 1. Instalar dependencias
npm install

# 2. Iniciar en desarrollo
npm run dev
# App disponible en: http://localhost:3000

# 3. Build para producción
npm run build
```

---

## Endpoints principales

| Método | Endpoint | Descripción |
|--------|----------|-------------|
| GET | /api/v1/dashboard | KPIs y métricas |
| GET | /api/v1/products | Listar productos |
| POST | /api/v1/products | Crear producto |
| GET | /api/v1/categories | Listar categorías |
| POST | /api/v1/movements | Registrar movimiento |

---

## Personalización por cliente

Para adaptar el tema visual, editar `inventario-frontend/src/styles/theme.css`
y cambiar las variables CSS del bloque `:root`.
