import { Hono } from 'hono';
import { Env } from '../types';

const app = new Hono<Env>();

app.get('/', async (c) => {
  const { results } = await c.env.DB.prepare(
    `SELECT i.*,
            COALESCE(
              NULLIF(i.asset_code, ''),
              (SELECT a.code FROM assets a WHERE LOWER(TRIM(a.name)) = LOWER(TRIM(i.name)) LIMIT 1),
              ''
            ) AS asset_code
     FROM inspection i
     ORDER BY i.id DESC`
  ).all();
  return c.json(results);
});

async function resolveAssetCode(db: D1Database, assetCode: string | undefined, name: string): Promise<string> {
  const trimmed = (assetCode || '').trim();
  if (trimmed) return trimmed;
  const matched = await db.prepare(
    'SELECT code FROM assets WHERE LOWER(TRIM(name)) = LOWER(TRIM(?)) LIMIT 1'
  ).bind(name).first<{ code: string }>();
  return matched?.code || '';
}

app.post('/', async (c) => {
  const body = await c.req.json();
  if (!body.name) return c.json({ error: 'name required' }, 400);

  const assetCode = await resolveAssetCode(c.env.DB, body.asset_code, body.name);

  const { meta } = await c.env.DB.prepare(
    `INSERT INTO inspection (asset_code, name, status, department, department_detail, model, serial_number, inspection_date, next_deadline)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    assetCode, body.name, body.status || '', body.department || '', body.department_detail || '',
    body.model || '', body.serial_number || '',
    body.inspection_date || '', body.next_deadline || ''
  ).run();

  const lastId = (meta as any)?.last_row_id ?? (meta as any)?.lastRowId;
  const record = lastId
    ? await c.env.DB.prepare('SELECT * FROM inspection WHERE id = ?').bind(lastId).first()
    : { success: true, ...body };
  return c.json(record || { success: true, ...body }, 201);
});

app.put('/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();
  const assetCode = await resolveAssetCode(c.env.DB, body.asset_code, body.name || '');

  await c.env.DB.prepare(
    `UPDATE inspection SET asset_code=?, name=?, status=?, department=?, department_detail=?, model=?, serial_number=?, inspection_date=?, next_deadline=? WHERE id=?`
  ).bind(
    assetCode, body.name, body.status || '', body.department || '', body.department_detail || '',
    body.model || '', body.serial_number || '',
    body.inspection_date || '', body.next_deadline || '', id
  ).run();

  const record = await c.env.DB.prepare('SELECT * FROM inspection WHERE id = ?').bind(id).first();
  if (!record) return c.json({ error: 'Not found' }, 404);
  return c.json(record);
});

app.delete('/:id', async (c) => {
  await c.env.DB.prepare('DELETE FROM inspection WHERE id = ?').bind(c.req.param('id')).run();
  return c.json({ success: true });
});

app.post('/batch', async (c) => {
  const items = await c.req.json();
  if (!Array.isArray(items) || items.length === 0) return c.json({ error: 'Array of items required' }, 400);

  const statements = items.map((body: any) => {
    return c.env.DB.prepare(
      `INSERT INTO inspection (asset_code, name, status, department, department_detail, model, serial_number, inspection_date, next_deadline)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      body.asset_code || '', body.name || '', body.status || 'Bình Thường', body.department || '',
      body.department_detail || '',
      body.model || '', body.serial_number || '', body.inspection_date || '',
      body.next_deadline || ''
    );
  });

  const results = await c.env.DB.batch(statements);
  return c.json({ success: true, count: results.length }, 201);
});

export default app;
