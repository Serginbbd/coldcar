const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;
const LEADS_FILE = path.join(__dirname, 'leads.json');

app.use(helmet());
app.use(cors({ origin: '*'}));
app.use(express.json());
app.use(morgan('dev'));

async function readLeads() {
  try {
    const data = await fs.readFile(LEADS_FILE, 'utf8');
    return JSON.parse(data || '[]');
  } catch (error) {
    return [];
  }
}

async function writeLeads(leads) {
  await fs.writeFile(LEADS_FILE, JSON.stringify(leads, null, 2), 'utf8');
}

function sanitize(value) {
  return String(value || '').trim().slice(0, 500);
}

app.get('/api/health', (req, res) => {
  res.json({ status: 'online', project: 'ColdCar LP' });
});

app.post('/api/leads', async (req, res) => {
  try {
    const name = sanitize(req.body.name);
    const phone = sanitize(req.body.phone);
    const service = sanitize(req.body.service);
    const message = sanitize(req.body.message);

    if (!name || !phone) {
      return res.status(400).json({ error: 'Nome e telefone são obrigatórios.' });
    }

    const leads = await readLeads();
    const lead = {
      id: crypto.randomUUID(),
      name,
      phone,
      service,
      message,
      source: req.body.source || 'landing-page',
      createdAt: new Date().toISOString()
    };

    leads.unshift(lead);
    await writeLeads(leads);

    res.status(201).json({ message: 'Lead cadastrado com sucesso.', lead });
  } catch (error) {
    res.status(500).json({ error: 'Erro ao salvar lead.' });
  }
});

app.get('/api/leads', async (req, res) => {
  const leads = await readLeads();
  res.json(leads);
});

app.listen(PORT, () => {
  console.log(`ColdCar backend rodando em http://localhost:${PORT}`);
});
