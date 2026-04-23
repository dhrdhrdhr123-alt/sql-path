// Real sql.js engine (SQLite WASM). Single DB per chapter seed.
let _dbPromise = null;
let _SQL = null;

async function ensureSQL() {
  if (_SQL) return _SQL;
  _SQL = await window.initSqlJs({
    locateFile: (f) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/${f}`
  });
  return _SQL;
}

async function getDb(seedSql) {
  if (!_dbPromise) {
    _dbPromise = (async () => {
      const SQL = await ensureSQL();
      const db = new SQL.Database();
      db.run(seedSql);
      return db;
    })();
  }
  return _dbPromise;
}

async function runQuery(sql, seedSql) {
  const db = await getDb(seedSql);
  try {
    const res = db.exec(sql);
    if (!res || res.length === 0) {
      return { ok: true, cols: [], rows: [], empty: true };
    }
    const first = res[0];
    return {
      ok: true,
      cols: first.columns,
      rows: first.values,
      empty: false
    };
  } catch (e) {
    return { ok: false, error: e.message };
  }
}

window.SqlEngine = { runQuery };
