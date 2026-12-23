// Restores only public metadata and fake rows in PGlite; never connects remotely.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { randomUUID } = require('node:crypto');
const { PGlite } = require('@electric-sql/pglite');
const { createSQL } = require('../scripts/test-schema.cjs');
const schema = require('./fixtures/schema-2026-12-23.json');
const ids = Object.fromEntries(['admin', 'cashier', 'staff', 'other', 'kitchen', 'bar', 'customer'].map((role, index) => [role, `10000000-0000-4000-8000-${String(index + 1).padStart(12, '0')}`]));
const pizza = '40000000-0000-4000-8000-000000000001';
const drink = '40000000-0000-4000-8000-000000000002';
(async () => {
  const pg = new PGlite();
  try {
    await pg.exec(createSQL({ source: schema, patches: false }));
    await pg.exec(fs.readFileSync(require.resolve('../preview/seed.sql'), 'utf8'));
    await pg.exec('alter table auth.users add column email_confirmed_at timestamptz');
    for (const role of ['kitchen', 'bar', 'customer']) {
      await pg.query('insert into auth.users(id,email,email_confirmed_at) values($1,$2,now())', [ids[role], `${role}@prueba.invalid`]);
      await pg.query('insert into profiles(id,full_name,role) values($1,$2,$3)', [ids[role], `Prueba ${role}`, role]);
    }
    await pg.exec("insert into preparation_settings(station,warning_minutes,late_minutes) values('kitchen',5,10),('bar',5,10)");
    const as = (role, query, args = []) => pg.transaction(async tx => {
      await tx.query("select set_config('request.jwt.claim.sub',$1,true)", [ids[role] || '']);
      await tx.exec('set local role ' + (ids[role] ? 'authenticated' : 'anon'));
      return (await tx.query(query, args)).rows;
    });
    const rpc = (role, name, args = []) => as(role, `select public.${name}(${args.map((_, i) => '$' + (i + 1)).join(',')}) as result`, args).then(rows => rows[0].result);
    const denied = (promise, pattern = /No autorizado|Sin permiso|permission denied|Solo admin/i) => assert.rejects(() => promise, pattern);

    // Check effective access, not just the text of CREATE statements.
    assert.equal((await pg.query("select count(*)::int as n from pg_class c join pg_namespace n on n.oid=c.relnamespace where n.nspname='public' and c.relkind='r' and c.relrowsecurity")).rows[0].n, schema.tables.length);
    for (const f of schema.functions) {
      const signature = `public.${f.name}(${f.identity})`;
      for (const role of ['anon', 'authenticated']) {
        const actual = (await pg.query("select has_function_privilege($1,p.oid,'execute') as allowed from pg_proc p join pg_namespace n on n.oid=p.pronamespace where n.nspname='public' and p.proname=$2 and pg_get_function_identity_arguments(p.oid)=$3", [role, f.name, f.identity])).rows[0].allowed;
        assert.equal(actual, f[role + '_execute'], `${role}: ${signature}`);
      }
    }
    for (const g of schema.grants) {
      assert.equal((await pg.query('select has_table_privilege($1,$2,$3) as allowed', [g.grantee, 'public.' + g.table_name, g.privilege_type])).rows[0].allowed, true);
    }
    for (const v of schema.views)
      assert.equal((await pg.query('select reloptions from pg_class where oid=$1::regclass', ['public.' + v.name])).rows[0].reloptions.includes('security_invoker=true'), true);

    await rpc('admin', 'prep_update_route', [pizza, 'kitchen']);
    await rpc('admin', 'prep_update_route', [drink, 'bar']);
    const session = await rpc('cashier', 'cash_open_v31', [100]);
    const order = await rpc('staff', 'create_order_v2', ['table', '12', null, 'Prueba aislada', JSON.stringify([{ id: pizza, q: 1 }, { id: drink, q: 1 }])]);
    const kitchen = await rpc('kitchen', 'prep_get_board', ['kitchen']);
    const bar = await rpc('bar', 'prep_get_board', ['bar']);
    assert.equal(kitchen.length, 1);
    assert.equal(bar.length, 1);
    for (const item of [...kitchen, ...bar]) {
      assert.equal(item.table_number, '12');
      assert.equal(Object.keys(item).some(key => /price|cost|total/.test(key)), false);
    }
    await denied(rpc('kitchen', 'prep_get_board', ['bar']));
    await denied(rpc('staff', 'prep_get_board', ['kitchen']));
    await denied(rpc('anon', 'prep_get_board', ['kitchen']));
    await denied(rpc('bar', 'prep_advance_ticket', [kitchen[0].id, 'preparing']));
    await denied(rpc('kitchen', 'prep_advance_ticket', [kitchen[0].id, 'ready']), /Transición inválida/);
    await rpc('kitchen', 'prep_advance_ticket', [kitchen[0].id, 'preparing']);
    await rpc('kitchen', 'prep_advance_ticket', [kitchen[0].id, 'ready']);
    await denied(rpc('kitchen', 'prep_advance_ticket', [kitchen[0].id, 'ready']), /Transición inválida/);
    await denied(rpc('staff', 'prep_update_route', [pizza, 'bar']));

    await denied(rpc('staff', 'close_order_mixed', [order.order_id, 40, 60, 100]));
    await denied(rpc('cashier', 'close_order_mixed', [order.order_id, 40, 60, 99]), /sumar exactamente/);
    assert.equal((await pg.query('select count(*)::int as n from order_payments')).rows[0].n, 0);
    await rpc('cashier', 'close_order_mixed', [order.order_id, 40, 60, 100]);
    await denied(rpc('cashier', 'close_order_mixed', [order.order_id, 40, 60, 100]), /Cuenta no abierta/);
    assert.equal(Number((await pg.query('select sum(amount) as total from order_payments where order_id=$1', [order.order_id])).rows[0].total), 200);
    assert.equal(Number((await pg.query('select current_stock from inventory_items where id=$1', ['30000000-0000-4000-8000-000000000001'])).rows[0].current_stock), 49);
    await rpc('admin', 'cash_close_v31', [session, 140, 100, 'Prueba aislada sin incidencias']);
    const closed = (await pg.query('select expected_cash,sales_cash,sales_card,sales_transfer from cash_sessions_v31 where id=$1', [session])).rows[0];
    assert.deepEqual(Object.values(closed).map(Number), [140, 40, 60, 100]);

    const catalog = await rpc('anon', 'public_qr_menu');
    assert.equal(catalog.length, 2);
    assert.deepEqual(Object.keys(catalog[0]).sort(), ['business', 'id', 'name', 'price']);
    await denied(rpc('customer', 'qr_rotate_code', ['246810']));
    await rpc('admin', 'qr_rotate_code', ['246810']);
    await denied(rpc('customer', 'qr_request_table', ['99', '000000']), /Código inválido/);
    const request = await rpc('customer', 'qr_request_table', ['99', '246810']);
    await denied(rpc('customer', 'qr_customer_order', [drink, 1, randomUUID()]), /Solicita autorización/);
    await denied(rpc('customer', 'qr_review_request', [request, true, '13']));
    await rpc('staff', 'qr_review_request', [request, true, '13']);
    const key = randomUUID();
    const submitted = await rpc('customer', 'qr_customer_order', [drink, 1, key]);
    const duplicate = await rpc('customer', 'qr_customer_order', [drink, 1, key]);
    assert.equal(submitted.duplicate, false);
    assert.equal(duplicate.duplicate, true);
    assert.equal(duplicate.item_id, submitted.item_id);
    assert.equal((await pg.query('select count(*)::int as n from qr_customer_submissions where client_key=$1', [key])).rows[0].n, 1);
    assert.equal((await as('other', 'select * from qr_customer_submissions')).length, 0);
    assert.equal((await rpc('customer', 'qr_customer_my_orders')).length, 1);
    await pg.query('update profiles set active=false where id=$1', [ids.kitchen]);
    await denied(rpc('kitchen', 'prep_get_board', ['kitchen']));
    console.log('PASS: snapshot actual sin parches históricos; 33 tablas/RLS, ACL de 48 funciones, vistas invoker, estaciones/roles/transiciones, cobro mixto y corte, catálogo público limitado, autorización QR e idempotencia; solo datos ficticios locales.');
  } finally { await pg.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
