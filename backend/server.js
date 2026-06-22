require('dotenv').config();
const express = require('express');
const axios = require('axios');
const NodeCache = require('node-cache');
const cors = require('cors');

const app = express();
const cache = new NodeCache({ stdTTL: 120 }); // 2 minutos de cache

// ──────────────────────────────────────────────
//  Configuración
// ──────────────────────────────────────────────
const NOTION_TOKEN = process.env.NOTION_TOKEN;
const NOTION_VERSION = '2022-06-28';
const TAREAS_DB_ID = '9cf9acb4-a25b-4d56-b2b8-c0f0889d9e74';
const CLIENTES_DB_ID = '11717814-2eac-4d54-bafa-a488f74fca59';

if (!NOTION_TOKEN) {
  console.error('❌ NOTION_TOKEN no configurado. Copiá .env.example a .env y completá el token.');
  process.exit(1);
}

const notionHeaders = {
  Authorization: `Bearer ${NOTION_TOKEN}`,
  'Notion-Version': NOTION_VERSION,
  'Content-Type': 'application/json',
};

// ──────────────────────────────────────────────
//  CORS
// ──────────────────────────────────────────────
app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://localhost:3000',
    process.env.FRONTEND_URL,
  ].filter(Boolean),
  methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type'],
}));
app.use(express.json());

// ──────────────────────────────────────────────
//  Helper: consulta paginada a Notion
// ──────────────────────────────────────────────
async function queryDatabase(databaseId, filter, sorts = []) {
  const results = [];
  let hasMore = true;
  let startCursor = undefined;

  while (hasMore) {
    const body = { page_size: 100, sorts };
    if (filter && Object.keys(filter).length > 0) body.filter = filter;
    if (startCursor) body.start_cursor = startCursor;

    const response = await axios.post(
      `https://api.notion.com/v1/databases/${databaseId}/query`,
      body,
      { headers: notionHeaders }
    );

    results.push(...response.data.results);
    hasMore = response.data.has_more;
    startCursor = response.data.next_cursor;
  }

  return results;
}

// ──────────────────────────────────────────────
//  Helper: construir filtro Notion desde params
// ──────────────────────────────────────────────
function buildFilter(filters = {}) {
  const conditions = [];

  if (filters.estado) {
    const estados = Array.isArray(filters.estado) ? filters.estado : [filters.estado];
    if (estados.length === 1) {
      conditions.push({ property: 'Estado', multi_select: { contains: estados[0] } });
    } else {
      conditions.push({ or: estados.map(s => ({ property: 'Estado', multi_select: { contains: s } })) });
    }
  }

  if (filters.exclude_estados) {
    filters.exclude_estados.forEach(s => {
      conditions.push({ property: 'Estado', multi_select: { does_not_contain: s } });
    });
  }

  if (filters.mes) {
    conditions.push({ property: 'Mes', select: { equals: filters.mes } });
  }

  if (filters.cliente_id) {
    conditions.push({ property: 'CLIENTES', relation: { contains: filters.cliente_id } });
  }

  if (conditions.length === 0) return {};
  if (conditions.length === 1) return conditions[0];
  return { and: conditions };
}

// ──────────────────────────────────────────────
//  Parsers
// ──────────────────────────────────────────────
function parseTarea(page) {
  const p = page.properties || {};

  const title = (prop) => prop?.title?.map(t => t.plain_text).join('') || '';
  const multiSelect = (prop) => prop?.multi_select?.map(s => s.name) || [];
  const select = (prop) => prop?.select?.name ?? null;
  const relation = (prop) => prop?.relation?.map(r => r.id) || [];
  const date = (prop) => prop?.date?.start ?? null;
  const url = (prop) => prop?.url ?? null;
  const checkbox = (prop) => prop?.checkbox ?? false;

  return {
    id: page.id,
    nombre: title(p['Nombre']),
    estado: multiSelect(p['Estado']),
    clientes: relation(p['CLIENTES']),
    disenadores: relation(p['Diseñadores']),
    mes: select(p['Mes']),
    fechaPublicacion: date(p['Fecha publicación']),
    formato: select(p['Formato']),
    pilar: select(p['Pilar']),
    redes: multiSelect(p['Redes']),
    pauta: checkbox(p['Pauta']),
    tanda: select(p['Tanda']),
    linkDrive: url(p['Link Drive']),
    linkPPT: url(p['Link PPT slide']),
    notionUrl: page.url,
    lastEdited: page.last_edited_time,
  };
}

function parseCliente(page) {
  const p = page.properties || {};
  let nombre = '';
  for (const [, value] of Object.entries(p)) {
    if (value.type === 'title') {
      nombre = value.title?.map(t => t.plain_text).join('') || '';
      break;
    }
  }
  // Buscar un campo de diseñador si existe (common patterns)
  const disenador = p['Diseñador']?.select?.name
    || p['Disenador']?.select?.name
    || p['Account Manager']?.select?.name
    || null;

  return {
    id: page.id,
    nombre: nombre || 'Sin nombre',
    disenador,
    notionUrl: page.url,
    lastEdited: page.last_edited_time,
  };
}

// ──────────────────────────────────────────────
//  Endpoints
// ──────────────────────────────────────────────

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// GET todas las tareas (con cache)
app.post('/api/tareas', async (req, res) => {
  try {
    const { filters, force_refresh } = req.body || {};
    const cacheKey = `tareas_${JSON.stringify(filters || {})}`;

    if (!force_refresh) {
      const cached = cache.get(cacheKey);
      if (cached) return res.json({ data: cached, fromCache: true });
    }

    const filter = buildFilter(filters || {});
    const sorts = [{ property: 'Fecha publicación', direction: 'ascending' }];
    const results = await queryDatabase(TAREAS_DB_ID, filter, sorts);
    const tasks = results.map(parseTarea);

    cache.set(cacheKey, tasks);
    res.json({ data: tasks, fromCache: false });
  } catch (err) {
    console.error('Error /api/tareas:', err.response?.data || err.message);
    res.status(500).json({ error: 'Error al consultar tareas', detail: err.message });
  }
});

// GET todos los clientes
app.post('/api/clientes', async (req, res) => {
  try {
    const { force_refresh } = req.body || {};
    const cacheKey = 'clientes_all';

    if (!force_refresh) {
      const cached = cache.get(cacheKey);
      if (cached) return res.json({ data: cached, fromCache: true });
    }

    const sorts = [{ property: 'Nombre', direction: 'ascending' }];
    const results = await queryDatabase(CLIENTES_DB_ID, {}, sorts);
    const clients = results.map(parseCliente);

    cache.set(cacheKey, clients);
    res.json({ data: clients, fromCache: false });
  } catch (err) {
    console.error('Error /api/clientes:', err.response?.data || err.message);
    res.status(500).json({ error: 'Error al consultar clientes', detail: err.message });
  }
});

// Resolver páginas relacionadas (para nombres de diseñadores)
app.post('/api/resolve-pages', async (req, res) => {
  try {
    const { ids } = req.body || {};
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.json({ data: {} });
    }

    const uniqueIds = [...new Set(ids)];
    const cacheKey = `pages_${uniqueIds.sort().join(',')}`;
    const cached = cache.get(cacheKey);
    if (cached) return res.json({ data: cached });

    const results = await Promise.allSettled(
      uniqueIds.map(id =>
        axios.get(`https://api.notion.com/v1/pages/${id}`, { headers: notionHeaders })
      )
    );

    const map = {};
    results.forEach((result, i) => {
      if (result.status === 'fulfilled') {
        const page = result.value.data;
        const props = page.properties || {};
        let name = '';
        for (const [, val] of Object.entries(props)) {
          if (val.type === 'title') {
            name = val.title?.map(t => t.plain_text).join('') || '';
            break;
          }
        }
        // También intentar con la propiedad "Nombre completo" o "Name"
        if (!name) {
          name = props['Nombre']?.rich_text?.map(t => t.plain_text).join('')
            || props['Nombre completo']?.rich_text?.map(t => t.plain_text).join('')
            || props['Name']?.title?.map(t => t.plain_text).join('')
            || 'Sin nombre';
        }
        map[uniqueIds[i]] = name;
      } else {
        map[uniqueIds[i]] = 'Desconocido';
      }
    });

    cache.set(cacheKey, map, 600); // cache 10 min para nombres
    res.json({ data: map });
  } catch (err) {
    console.error('Error /api/resolve-pages:', err.message);
    res.status(500).json({ error: 'Error al resolver páginas', detail: err.message });
  }
});

// Forzar refresh del cache
app.get('/api/refresh', (req, res) => {
  cache.flushAll();
  res.json({ success: true, message: 'Cache limpiado', timestamp: new Date().toISOString() });
});

// PATCH actualizar una tarea en Notion
app.patch('/api/tareas/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { estado, pauta } = req.body;

    const properties = {};

    if (estado !== undefined) {
      const estados = Array.isArray(estado) ? estado : [estado];
      properties['Estado'] = { multi_select: estados.map(s => ({ name: s })) };
    }

    if (pauta !== undefined) {
      properties['Pauta'] = { checkbox: Boolean(pauta) };
    }

    if (Object.keys(properties).length === 0) {
      return res.status(400).json({ error: 'No hay propiedades para actualizar' });
    }

    const response = await axios.patch(
      `https://api.notion.com/v1/pages/${id}`,
      { properties },
      { headers: notionHeaders }
    );

    // Invalidar cache para que la próxima consulta sea fresca
    cache.flushAll();

    res.json({ data: parseTarea(response.data), success: true });
  } catch (err) {
    console.error('Error PATCH /api/tareas:', err.response?.data || err.message);
    res.status(500).json({ error: 'Error al actualizar tarea', detail: err.message });
  }
});

// ──────────────────────────────────────────────
//  Inicio del servidor
// ──────────────────────────────────────────────
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`🚀 A Ideas Dashboard API corriendo en http://localhost:${PORT}`);
  console.log(`   Notion token: ${NOTION_TOKEN ? '✅ configurado' : '❌ faltante'}`);
});
