require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const cron = require('cron').CronJob;
const sgMail = require('@sendgrid/mail');

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

sgMail.setApiKey(process.env.SENDGRID_API_KEY || '');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false
  }
});

// Basic health route
app.get('/', (req, res) => {
  res.json({ message: 'FCC Contract Management Backend running' });
});

// Contract CRUD routes - basic/mvp
const contractsRouter = require('./routes/contracts');
app.use('/api/contracts', contractsRouter(pool));

// A cron job that runs daily and checks for upcoming expiry in 30 days.
const checkExpiries = new cron('0 9 * * *', () => {
  (async () => {
    try {
      const client = await pool.connect();
      const result = await client.query(
        `SELECT * FROM contracts WHERE expiry_date <= CURRENT_DATE + INTERVAL '30 days' AND reminder_sent = false`
      );
      await client.release();

      if (result.rows.length) {
        console.log('Sending notifications for upcoming expiries: ', result.rows.length);

        for (const c of result.rows) {
          const msg = {
            to: c.owner_email || 'example@fcc.gov',
            from: process.env.EMAIL_FROM,
            subject: `Contract expiring soon: ${c.contract_name}`,
            text: `This is an automated reminder: the contract ${c.contract_name} expires on ${c.expiry_date}. Please review.`
          };
          await sgMail.send(msg);
          // Set reminder_sent to true to avoid repeated sending
          const client2 = await pool.connect();
          await client2.query('UPDATE contracts SET reminder_sent=true WHERE id=$1', [c.id]);
          await client2.release();
        }
      } else {
        console.log('No upcoming expiries found.');
      }
    } catch (err) {
      console.error('Error checking expiries:', err.message);
    }
  })();
}, null, true, 'America/New_York');

app.listen(PORT, () => {
  console.log(`Backend listening on ${PORT}`);
});

module.exports = app;
