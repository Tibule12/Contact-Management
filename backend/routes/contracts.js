const express = require('express');

module.exports = function(pool) {
  const router = express.Router();

  router.get('/', async (req, res) => {
    try {
      const client = await pool.connect();
      const result = await client.query('SELECT * FROM contracts ORDER BY expiry_date DESC');
      client.release();
      res.json({ data: result.rows });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Unable to fetch contracts' });
    }
  });

  router.post('/', async (req, res) => {
    const { contract_name, vendor, department, value, currency, start_date, expiry_date, owner_name, owner_email, key_deliverables } = req.body;
    try {
      const client = await pool.connect();
      const result = await client.query(
        `INSERT INTO contracts(contract_name, vendor, department, value, currency, start_date, expiry_date, owner_name, owner_email, key_deliverables)
          VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
        [contract_name, vendor, department, value, currency, start_date, expiry_date, owner_name, owner_email, key_deliverables]
      );
      client.release();
      res.status(201).json({ data: result.rows[0] });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Unable to create contract' });
    }
  });

  router.get('/:id', async (req, res) => {
    try {
      const client = await pool.connect();
      const result = await client.query('SELECT * FROM contracts WHERE id=$1', [req.params.id]);
      client.release();
      if (result.rows.length) res.json({ data: result.rows[0] });
      else res.status(404).json({ error: 'Contract not found' });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Unable to fetch contract' });
    }
  });

  // Add update/delete as needed

  return router;
};
