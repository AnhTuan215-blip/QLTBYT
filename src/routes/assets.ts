import { Hono } from 'hono';
import { Env } from '../types';

const app = new Hono<Env>();

function computeWarrantyStatus(startDate: string | null, months: number | null): string {
  if (!startDate || !months) return '';
  const start = new Date(startDate);
  start.setMonth(start.getMonth() + months);
  return start >= new Date() ? 'Còn bảo hành' : 'Hết bảo hành';
}

const BRAND_RULES: Record<string, [string, string]> = {
  // Japan
  'terumo': ['TERUMO', 'Nhật Bản'],
  'top corporation': ['TOP Corporation', 'Nhật Bản'],
  'nihon kohden': ['Nihon Kohden', 'Nhật Bản'],
  'olympus': ['Olympus', 'Nhật Bản'],
  'omron': ['Omron', 'Nhật Bản'],
  'pentax': ['Pentax', 'Nhật Bản'],
  'canon': ['Canon', 'Nhật Bản'],
  'tomey': ['Tomey', 'Nhật Bản'],
  'topcon': ['Topcon', 'Nhật Bản'],
  'nidek': ['Nidek', 'Nhật Bản'],
  'furuno': ['Furuno', 'Nhật Bản'],
  'panasonic': ['Panasonic', 'Nhật Bản'],
  'fujifilm': ['Fujifilm', 'Nhật Bản'],

  // Germany
  'karl stroz': ['Karl Storz', 'Đức'],
  'karl storz': ['Karl Storz', 'Đức'],
  'acesculap': ['Aesculap', 'Đức'],
  'aesculap': ['Aesculap', 'Đức'],
  'kls martin': ['KLS Martin', 'Đức'],
  'martin': ['KLS Martin', 'Đức'],
  'hettich': ['Hettich', 'Đức'],
  'memmert': ['Memmert', 'Đức'],
  'shmitz u. söhne gmbh &.co.kg': ['Schmitz', 'Đức'],
  'schmitz': ['Schmitz', 'Đức'],
  'lowenstein medical gmbh &co.kg': ['Löwenstein Medical', 'Đức'],
  'lowenstein': ['Löwenstein Medical', 'Đức'],
  'leibherr': ['Liebherr', 'Đức'],
  'liebheer': ['Liebherr', 'Đức'],
  'liebherr': ['Liebherr', 'Đức'],
  'axcent': ['Axcent Medical', 'Đức'],
  'macherey nagel': ['Macherey-Nagel', 'Đức'],
  'oxytrue': ['Bluepoint Medical', 'Đức'],
  'oxytruea': ['Bluepoint Medical', 'Đức'],

  // USA
  'ge': ['GE Healthcare', 'Mỹ'],
  'usa': ['Ivy Biomedical', 'Mỹ'],
  'mediblu medical': ['Mediblu Medical', 'Mỹ'],
  'djo,llc': ['DJO Global', 'Mỹ'],
  'djo': ['DJO Global', 'Mỹ'],
  'bayer medical care': ['Bayer Healthcare', 'Mỹ'],
  'bayer': ['Bayer Healthcare', 'Mỹ'],
  'lucass': ['Lucass', 'Mỹ'],
  'elitech': ['Elitech', 'Mỹ'],
  'flextronics manufacturing': ['Abbott / Flextronics', 'Mỹ'],

  // Netherlands
  'philips': ['Philips', 'Hà Lan'],

  // Sweden
  'getinge': ['Getinge', 'Thụy Điển'],

  // Switzerland
  'microlife': ['Microlife', 'Thụy Sĩ'],
  'ems': ['EMS', 'Thụy Sĩ'],
  'cobas': ['Roche Diagnostics (Cobas)', 'Thụy Sĩ'],

  // Austria
  'biegler': ['Biegler', 'Áo'],
  'micros': ['Micros', 'Áo'],

  // Spain
  'fagor': ['Fagor', 'Tây Ban Nha'],
  'hersill': ['Hersill', 'Tây Ban Nha'],

  // Italy
  'led spa': ['LED SpA', 'Ý'],

  // Turkey
  'inspital': ['Inspital', 'Thổ Nhĩ Kỳ'],
  'medikal': ['Medikal 2000', 'Thổ Nhĩ Kỳ'],
  'nuve': ['Nüve', 'Thổ Nhĩ Kỳ'],

  // Brazil
  'alliage': ['Alliage', 'Brazil'],
  'fanem': ['Fanem', 'Brazil'],
  'cl8645': ['Fanem', 'Brazil'],

  // South Korea
  'osteosys': ['OsteoSys', 'Hàn Quốc'],
  'bionet': ['Bionet', 'Hàn Quốc'],
  'bionics': ['Bionics', 'Hàn Quốc'],
  'bistos': ['Bistos', 'Hàn Quốc'],
  'drgem': ['DRGEM', 'Hàn Quốc'],
  'doctor friend': ['Doctor Friend', 'Hàn Quốc'],
  'jejoong': ['Jejoong Medical', 'Hàn Quốc'],
  'samsung medison': ['Samsung Medison', 'Hàn Quốc'],
  'shinhung': ['Shinhung', 'Hàn Quốc'],
  'shinjineng': ['Shinjineng', 'Hàn Quốc'],
  'vatech': ['Vatech', 'Hàn Quốc'],
  'wonjin  mulsan': ['Wonjin Mulsan', 'Hàn Quốc'],
  'wonjin mulsan': ['Wonjin Mulsan', 'Hàn Quốc'],
  'yuil': ['Yuil Medical', 'Hàn Quốc'],
  'chammel': ['Chammed', 'Hàn Quốc'],
  'medtrix': ['Medtrix', 'Hàn Quốc'],
  'vision scientific': ['Vision Scientific', 'Hàn Quốc'],
  'koint': ['Koint', 'Hàn Quốc'],
  'fatzbaby': ['Fatzbaby', 'Hàn Quốc'],
  'optium': ['Optium', 'Hàn Quốc'],

  // China
  'contec': ['Contec', 'Trung Quốc'],
  'tonglu jingrui medical devices': ['Tonglu Jingrui', 'Trung Quốc'],
  'blz technology': ['BLZ Technology', 'Trung Quốc'],
  'bojin': ['Bojin', 'Trung Quốc'],
  'woodpecker': ['Woodpecker', 'Trung Quốc'],
  'guilin woodpecker medical instrument': ['Woodpecker', 'Trung Quốc'],
  'kernel': ['Kernel', 'Trung Quốc'],
  'runyes': ['Runyes', 'Trung Quốc'],
  'fresenius kabi ( nanchang)': ['Fresenius Kabi (Nanchang)', 'Trung Quốc'],
  'capno.med': ['CapnoMed', 'Trung Quốc'],
  'headway': ['Headway', 'Trung Quốc'],
  'dlab': ['DLAB Scientific', 'Trung Quốc'],
  'mg': ['Magenta (MG)', 'Trung Quốc'],
  'dap': ['DAP', 'Trung Quốc'],
  'infrared thrmometer': ['Changkun', 'Trung Quốc'],
  'electronic centrifuge': ['Zenith Lab', 'Trung Quốc'],

  // India
  'hms medical systems': ['HMS Medical Systems', 'Ấn Độ'],
  'radiant enterprise': ['Radiant Enterprise', 'Ấn Độ'],
  'technomed': ['Technomed', 'Ấn Độ'],

  // Vietnam
  'hong phat tech co, ltd': ['Hồng Phát (Nihophawa)', 'Việt Nam'],
  'inox sài gòn': ['Gia công Inox Sài Gòn', 'Việt Nam'],
  'gia công': ['Gia công Việt Nam', 'Việt Nam'],
  'aqua': ['Aqua', 'Việt Nam']
};

const MODEL_RULES: Record<string, [string, string]> = {
  'te-ss700': ['TERUMO', 'Nhật Bản'],
  'ne-c900': ['Omron', 'Nhật Bản'],
  '26432020': ['Karl Storz', 'Đức'],
  'air mac bsp-5-23': ['Air Mac', 'Đài Loan'],
  'dlab': ['DLAB Scientific', 'Trung Quốc'],
  'ebsl-20l': ['Camry', 'Trung Quốc'],
  'k-350-a': ['Shin-Nippon', 'Nhật Bản']
};

export function deduceOrigin(manufacturer?: string, model?: string, name?: string): { manufacturer: string; make: string } {
  const mClean = (manufacturer || '').trim().toLowerCase();
  const modClean = (model || '').trim().toLowerCase();
  const nameClean = (name || '').trim().toLowerCase().replace(/0/g, 'o');

  if (modClean && MODEL_RULES[modClean]) {
    const [ruleManu, ruleMake] = MODEL_RULES[modClean];
    return { manufacturer: ruleManu, make: ruleMake };
  }

  if (mClean && BRAND_RULES[mClean]) {
    const [ruleManu, ruleMake] = BRAND_RULES[mClean];
    return { manufacturer: ruleManu, make: ruleMake };
  }

  if (mClean) {
    for (const [key, val] of Object.entries(BRAND_RULES)) {
      if (key.includes(mClean) || (mClean.length > 2 && mClean.includes(key))) {
        return { manufacturer: val[0], make: val[1] };
      }
    }
  }

  if (nameClean.includes('spo2')) {
    return { manufacturer: manufacturer ? manufacturer.trim() : 'Contec', make: 'Trung Quốc' };
  }

  return { manufacturer: manufacturer ? manufacturer.trim() : '', make: '' };
}

app.get('/', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT * FROM assets ORDER BY id DESC').all();
  return c.json(results);
});

app.post('/auto-update-origin', async (c) => {
  const { results } = await c.env.DB.prepare('SELECT id, code, name, model, manufacturer, make FROM assets').all();
  const updates: Array<{ id: number; manufacturer: string; make: string }> = [];

  for (const asset of (results as any[])) {
    const deduced = deduceOrigin(asset.manufacturer, asset.model, asset.name);
    let changed = false;
    let newManu = (asset.manufacturer || '').trim();
    let newMake = (asset.make || '').trim();

    if (deduced.manufacturer && (!newManu || newManu !== deduced.manufacturer)) {
      newManu = deduced.manufacturer;
      changed = true;
    }
    if (deduced.make && (!newMake || newMake !== deduced.make)) {
      newMake = deduced.make;
      changed = true;
    }

    if (changed) {
      updates.push({ id: asset.id, manufacturer: newManu, make: newMake });
    }
  }

  if (updates.length > 0) {
    const statements = updates.map(u =>
      c.env.DB.prepare('UPDATE assets SET manufacturer = ?, make = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?')
        .bind(u.manufacturer, u.make, u.id)
    );
    await c.env.DB.batch(statements);
  }

  return c.json({ success: true, count: updates.length });
});

app.post('/', async (c) => {
  const body = await c.req.json();
  if (!body.code || !body.name) return c.json({ error: 'code and name required' }, 400);

  let manu = body.manufacturer || '';
  let make = body.make || '';
  if (!manu || !make) {
    const deduced = deduceOrigin(manu, body.model, body.name);
    if (!manu && deduced.manufacturer) manu = deduced.manufacturer;
    if (!make && deduced.make) make = deduced.make;
  }

  const warrantyStatus = computeWarrantyStatus(body.warranty_start_date, body.warranty_period_months);

  const { meta } = await c.env.DB.prepare(
    `INSERT INTO assets (code, name, status, department, department_detail, model, serial_number, manufacturer, make, vendor, warranty_start_date, warranty_period_months, warranty_status, contract_date, installation_date, operation_date, acceptance_date, price, drive_link)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    body.code, body.name, body.status || 'Bình Thường',
    body.department || '', body.department_detail || '',
    body.model || '', body.serial_number || '',
    manu, make, body.vendor || '',
    body.warranty_start_date || null, body.warranty_period_months || null,
    warrantyStatus,
    body.contract_date || null, body.installation_date || null,
    body.operation_date || null, body.acceptance_date || null,
    body.price || 0, body.drive_link || ''
  ).run();

  const record = await c.env.DB.prepare('SELECT * FROM assets WHERE id = ?').bind(meta.last_row_id).first();
  return c.json(record, 201);
});

app.put('/:id', async (c) => {
  const id = c.req.param('id');
  const body = await c.req.json();

  let manu = body.manufacturer || '';
  let make = body.make || '';
  if (!manu || !make) {
    const deduced = deduceOrigin(manu, body.model, body.name);
    if (!manu && deduced.manufacturer) manu = deduced.manufacturer;
    if (!make && deduced.make) make = deduced.make;
  }

  const warrantyStatus = computeWarrantyStatus(body.warranty_start_date, body.warranty_period_months);

  await c.env.DB.prepare(
    `UPDATE assets SET code=?, name=?, status=?, department=?, department_detail=?, model=?, serial_number=?, manufacturer=?, make=?, vendor=?, warranty_start_date=?, warranty_period_months=?, warranty_status=?, contract_date=?, installation_date=?, operation_date=?, acceptance_date=?, price=?, drive_link=?, updated_at=CURRENT_TIMESTAMP
     WHERE id=?`
  ).bind(
    body.code, body.name, body.status,
    body.department || '', body.department_detail || '',
    body.model || '', body.serial_number || '',
    manu, make, body.vendor || '',
    body.warranty_start_date || null, body.warranty_period_months || null,
    warrantyStatus,
    body.contract_date || null, body.installation_date || null,
    body.operation_date || null, body.acceptance_date || null,
    body.price || 0, body.drive_link || '', id
  ).run();

  const record = await c.env.DB.prepare('SELECT * FROM assets WHERE id = ?').bind(id).first();
  if (!record) return c.json({ error: 'Not found' }, 404);
  return c.json(record);
});

app.delete('/:id', async (c) => {
  const id = c.req.param('id');
  await c.env.DB.prepare('DELETE FROM assets WHERE id = ?').bind(id).run();
  return c.json({ success: true });
});

app.post('/batch', async (c) => {
  const items = await c.req.json();
  if (!Array.isArray(items) || items.length === 0) return c.json({ error: 'Array of items required' }, 400);

  const statements = items.map((body: any) => {
    let manu = body.manufacturer || '';
    let make = body.make || '';
    if (!manu || !make) {
      const deduced = deduceOrigin(manu, body.model, body.name);
      if (!manu && deduced.manufacturer) manu = deduced.manufacturer;
      if (!make && deduced.make) make = deduced.make;
    }
    const warrantyStatus = computeWarrantyStatus(body.warranty_start_date, body.warranty_period_months);
    return c.env.DB.prepare(
      `INSERT INTO assets (code, name, status, department, department_detail, model, serial_number, manufacturer, make, vendor, warranty_start_date, warranty_period_months, warranty_status, contract_date, installation_date, operation_date, acceptance_date, price, drive_link)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).bind(
      body.code || null, body.name || '', body.status || 'Bình Thường',
      body.department || '', body.department_detail || '',
      body.model || '', body.serial_number || '',
      manu, make, body.vendor || '',
      body.warranty_start_date || null, body.warranty_period_months || null,
      warrantyStatus,
      body.contract_date || null, body.installation_date || null,
      body.operation_date || null, body.acceptance_date || null,
      body.price || 0, body.drive_link || ''
    );
  });

  const results = await c.env.DB.batch(statements);
  return c.json({ success: true, count: results.length }, 201);
});

export default app;
