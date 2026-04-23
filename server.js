const express = require('express');
const db = require('./db');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Add customer to queue
app.post('/join', (req, res) => {
  const { name } = req.body;

  db.run(
    `INSERT INTO queue (name) VALUES (?)`,
    [name],
    function (err) {
      if (err) return res.status(500).send(err);
      res.send({ id: this.lastID });
    }
  );
});

// Get queue (IMPORTANT CHANGE HERE)
app.get('/queue', (req, res) => {
  db.all(
    `SELECT * FROM queue WHERE status IN ('waiting','in-progress') ORDER BY id ASC`,
    [],
    (err, rows) => {
      if (err) return res.status(500).send(err);
      res.send(rows);
    }
  );
});

// Update status (waiting → in-progress → done)
app.post('/update/:id', (req, res) => {
  const { status } = req.body;

  db.run(
    `UPDATE queue SET status=? WHERE id=?`,
    [status, req.params.id],
    function (err) {
      if (err) return res.status(500).send(err);
      res.send({ success: true });
    }
  );
});

// NEW: Clear entire queue
app.post('/clear', (req, res) => {
  db.run(`DELETE FROM queue`, function (err) {
    if (err) return res.status(500).send(err);
    res.send({ success: true });
  });
});

// IMPORTANT: allow network access (for QR/mobile)
app.listen(3000, '0.0.0.0', () =>
  console.log('Server running on http://localhost:3000')
);