// api/createUser.js
// Serverless route to create a user document via MongoDB Data API
// Expects environment variables: MONGO_API_URL, MONGO_API_KEY, MONGO_DATA_SOURCE, MONGO_DATABASE, MONGO_COLLECTION

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method Not Allowed' });

  try {
    const { name, email, role } = req.body || {};
    if (!name || !email) return res.status(400).json({ error: 'name and email required' });

    const apiUrl = process.env.MONGO_API_URL;
    const apiKey = process.env.MONGO_API_KEY;
    const dataSource = process.env.MONGO_DATA_SOURCE || 'Cluster0';
    const database = process.env.MONGO_DATABASE || 'app';
    const collection = process.env.MONGO_COLLECTION || 'users';

    if (!apiUrl || !apiKey) return res.status(500).json({ error: 'Database not configured (MONGO_API_URL / MONGO_API_KEY missing)' });

    const body = {
      dataSource,
      database,
      collection,
      document: { name, email, role, createdAt: new Date() }
    };

    const resp = await fetch(`${apiUrl}/action/insertOne`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': apiKey
      },
      body: JSON.stringify(body)
    });

    const json = await resp.json();
    if (!resp.ok) return res.status(500).json({ error: 'db error', details: json });

    return res.status(201).json({ ok: true, result: json });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal error' });
  }
};
