// api/getUsers.js
// Serverless route to fetch users via MongoDB Data API
// Supports optional query param 'role' to filter by role

module.exports = async (req, res) => {
  try {
    const apiUrl = process.env.MONGO_API_URL;
    const apiKey = process.env.MONGO_API_KEY;
    const dataSource = process.env.MONGO_DATA_SOURCE || 'Cluster0';
    const database = process.env.MONGO_DATABASE || 'app';
    const collection = process.env.MONGO_COLLECTION || 'users';

    if (!apiUrl || !apiKey) return res.status(500).json({ error: 'Database not configured (MONGO_API_URL / MONGO_API_KEY missing)' });

    const filter = {};
    if (req.query && req.query.role) filter.role = req.query.role;

    const body = {
      dataSource,
      database,
      collection,
      filter
    };

    const resp = await fetch(`${apiUrl}/action/find`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'api-key': apiKey
      },
      body: JSON.stringify(body)
    });

    const json = await resp.json();
    if (!resp.ok) return res.status(500).json({ error: 'db error', details: json });

    return res.status(200).json(json);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal error' });
  }
};
