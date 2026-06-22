# A Ideas Dashboard — Instrucciones de instalación

## Estructura del proyecto

```
a-ideas-dashboard/
├── backend/          ← API Node.js (proxy a Notion)
│   ├── server.js
│   ├── package.json
│   └── .env.example
├── frontend/         ← React + Tailwind
│   ├── src/
│   │   ├── App.jsx
│   │   ├── config.js         ← ⚠️ CONFIGURAR IDs del equipo
│   │   ├── components/
│   │   ├── hooks/
│   │   └── utils/
│   └── package.json
└── vercel.json
```

---

## 1. Configurar Notion

1. Ir a https://www.notion.so/my-integrations
2. Crear una nueva integración ("A Ideas Dashboard")
3. Copiar el token (empieza con `secret_...`)
4. En cada base de datos (TAREAS y CLIENTES):
   - Abrir la base → "..." → "Add connections" → seleccionar tu integración

---

## 2. Configurar el backend

```bash
cd backend
cp .env.example .env
# Editar .env y pegar el token de Notion
npm install
npm run dev
```

El backend corre en http://localhost:3001

---

## 3. Configurar IDs del equipo en el frontend

Editar `frontend/src/config.js` y completar los IDs de Notion de cada diseñador.

**Cómo encontrar el ID de un diseñador:**
1. Abrir la página del diseñador en Notion
2. Copiar la URL: `https://www.notion.so/Nombre-del-diseñador-XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX`
3. El ID son los últimos 32 caracteres (con guiones: `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx`)

---

## 4. Iniciar el frontend

```bash
cd frontend
npm install
npm run dev
```

El dashboard corre en http://localhost:5173

---

## 5. Deploy en Vercel (opcional)

### Opción A: Deploy separado (recomendado)

**Backend:**
```bash
cd backend
vercel --prod
# Agregar variable de entorno NOTION_TOKEN en el dashboard de Vercel
```

**Frontend:**
```bash
cd frontend
# Editar vite.config.js: cambiar el proxy target a la URL del backend desplegado
vercel --prod
```

### Opción B: Monorepo (vercel.json incluido)
```bash
# En la raíz del proyecto
vercel --prod
# Agregar variable de entorno NOTION_TOKEN
```

---

## Funcionalidades

| Sección | Descripción |
|---------|-------------|
| Stats | 4 tarjetas: activas, para validar, briefs, publicadas este mes |
| Calendario | Vista mensual con chips de colores por estado |
| Para validar | Lista de tareas en "Validación cliente" |
| Publicar hoy | Tareas con fecha = hoy, tildables (actualiza Notion) |
| Equipo ahora | Card por diseñador con sus tareas activas |
| Clientes | Grid con progreso del mes y badge de estado |
| Tabla | Tabla filtrable por estado/cliente/mes con agrupación |
| Modal tarea | Detalle completo, editar estado/pauta, links a Drive/Slide |
| Panel cliente | Tareas del mes agrupadas por tanda |

## Polling automático

El dashboard se actualiza automáticamente cada **60 segundos**. El cache del backend dura **2 minutos** para no saturar la API de Notion.
