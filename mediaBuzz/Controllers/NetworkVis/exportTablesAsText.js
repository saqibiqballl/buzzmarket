const { Client: PgClient } = require('pg');

async function exportTablesAsText(req, res) {
  const { database, host, port, databaseName, user, password } = req.body;
  if (!database || !host || !port || !databaseName || !user || !password) {
    return res.status(400).json({ error: 'Missing required parameters.' });
  }

  let dbClient;
  let tableNames = [];
  try {
    if (database !== 'postgresql') {
      return res.status(400).json({ error: 'Only PostgreSQL is supported.' });
    }
    dbClient = new PgClient({
      host,
      port,
      database: databaseName,
      user,
      password,
      ssl: { rejectUnauthorized: false },
    });
    await dbClient.connect();
    const tablesRes = await dbClient.query(`SELECT tablename FROM pg_tables WHERE schemaname='public'`);
    tableNames = tablesRes.rows.map(row => row.tablename);
  } catch (err) {
    return res.status(500).json({ error: 'Database connection failed.', details: err.message });
  }

  const results = [];
  for (const tableName of tableNames) {
    try {
      const dataRes = await dbClient.query(`SELECT * FROM "${tableName}"`);
      const rows = dataRes.rows;
      if (!rows.length) {
        results.push({ tableName, text: 'No data found.' });
        continue;
      }
      const headers = Object.keys(rows[0]);
      const headerLine = headers.join('\t');
      const textRows = rows.map(row => headers.map(h => row[h]).join('\t'));
      const text = [headerLine, ...textRows].join('\n');
      results.push({ tableName, text });
    } catch (err) {
      results.push({ tableName, error: err.message });
    }
  }

  if (dbClient) {
    await dbClient.end();
  }

  return res.json(results);
}

module.exports = { exportTablesAsText };
