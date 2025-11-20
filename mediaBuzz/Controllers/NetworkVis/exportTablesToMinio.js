const { Client: PgClient } = require('pg');
const { Parser } = require('json2csv');
const Minio = require('minio');

// MinIO client configuration (assume already configured)
const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT,
  port: parseInt(process.env.MINIO_PORT, 10),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY,
  secretKey: process.env.MINIO_SECRET_KEY,
});
const minioBucket = process.env.MINIO_BUCKET;

async function exportTablesToMinio(req, res) {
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
      const parser = new Parser();
      const csv = parser.parse(rows);
      const fileName = `${tableName}.csv`;
      const dateStr = new Date().toISOString().slice(0, 10); 
      const datedFileName = `${tableName}_${dateStr}.csv`;
      await minioClient.putObject(minioBucket, datedFileName, Buffer.from(csv));
      const fileUrl = `${process.env.MINIO_PUBLIC_URL}/${minioBucket}/${datedFileName}`;
      results.push({ tableName, file: fileUrl });
    } catch (err) {
      results.push({ tableName, error: err.message });
    }
  }

  // Close DB connection
  if (dbClient) {
    await dbClient.end();
  }

  return res.json(results);
}

module.exports = { exportTablesToMinio };
