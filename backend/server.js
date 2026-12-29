const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'pa-cimahi-secret-key-2026';

app.use(cors());
app.use(express.json());

const DATA_DIR = path.join(__dirname, 'data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const VALID_STATUSES = ['menunggu', 'dipanggil', 'selesai', 'batal'];

function formatDateYMD(dateObj) {
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function generateDefaultDays() {
  const days = [];
  const today = new Date();
  for (let i = 0; i < 14; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() + i);
    const dayOfWeek = d.getDay(); // 0 = Sun, 6 = Sat
    const isWeekday = dayOfWeek !== 0 && dayOfWeek !== 6;
    days.push({
      date: formatDateYMD(d),
      isOpen: isWeekday,
      note: isWeekday ? 'Pelayanan PTSP Reguler (08.00 - 16.00 WIB)' : 'Akhir Pekan (Tutup)',
    });
  }
  return days;
}

function initStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(STORE_PATH)) {
    const initialData = {
      admins: [
        {
          id: 1,
          username: 'admin',
          passwordHash: bcrypt.hashSync('admin123', 10),
          name: 'Administrator PA Cimahi',
          role: 'admin',
        },
      ],
      days: generateDefaultDays(),
      tickets: [],
      nextTicketId: 1,
    };
    fs.writeFileSync(STORE_PATH, JSON.stringify(initialData, null, 2), 'utf8');
  }
}

function readStore() {
  initStore();
  return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
}

function writeStore(data) {
  fs.writeFileSync(STORE_PATH, JSON.stringify(data, null, 2), 'utf8');
}

function authenticateAdmin(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
  if (!token) {
    return res.status(401).json({ success: false, message: 'Token tidak ditemukan. Silakan login.' });
  }
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.admin = decoded;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Sesi tidak valid atau telah berakhir.' });
  }
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ success: true, message: 'Backend API is running' });
});

// Admin Login
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ success: false, message: 'Username dan password wajib diisi.' });
  }

  const store = readStore();
  const admin = store.admins.find((a) => a.username === username.trim());
  if (!admin || !bcrypt.compareSync(password, admin.passwordHash)) {
    return res.status(401).json({ success: false, message: 'Username atau password salah.' });
  }

  const token = jwt.sign(
    { id: admin.id, username: admin.username, name: admin.name, role: admin.role },
    JWT_SECRET,
    { expiresIn: '12h' }
  );

  res.json({
    success: true,
    token,
    user: { id: admin.id, username: admin.username, name: admin.name, role: admin.role },
  });
});

// Verify current admin session
app.get('/api/auth/me', authenticateAdmin, (req, res) => {
  res.json({ success: true, user: req.admin });
});

// Public: Get available days with booked count
app.get('/api/days', (req, res) => {
  const store = readStore();
  const sortedDays = [...store.days]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => {
      const bookedCount = store.tickets.filter(
        (t) => t.date === day.date && t.status !== 'batal'
      ).length;
      return { ...day, bookedCount };
    });

  res.json({ success: true, data: sortedDays });
});

// Public: Create a new ticket
app.post('/api/tickets', (req, res) => {
  const { date, fullName, phone, nik, serviceType, notes } = req.body || {};

  if (!date || !fullName || !phone || !serviceType) {
    return res.status(400).json({
      success: false,
      message: 'Tanggal, nama lengkap, nomor HP, dan keperluan layanan wajib diisi.',
    });
  }

  const store = readStore();
  const day = store.days.find((d) => d.date === date);
  if (!day || !day.isOpen) {
    return res.status(400).json({
      success: false,
      message: 'Tanggal yang dipilih sedang tutup atau tidak tersedia untuk pengambilan tiket.',
    });
  }

  const seqNumber = store.tickets.filter((t) => t.date === date).length + 1;
  const compactDate = date.replace(/-/g, '');
  const ticketNumber = `TKT-${compactDate}-${String(seqNumber).padStart(3, '0')}`;

  const newTicket = {
    id: store.nextTicketId++,
    ticketNumber,
    date,
    fullName: fullName.trim(),
    phone: phone.trim(),
    nik: (nik || '').trim(),
    serviceType: serviceType.trim(),
    notes: (notes || '').trim(),
    status: 'menunggu',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  store.tickets.push(newTicket);
  writeStore(store);

  res.status(201).json({ success: true, data: newTicket });
});

// Public: Check ticket status by ticketNumber
app.get('/api/tickets/status/:ticketNumber', (req, res) => {
  const query = (req.params.ticketNumber || '').trim().toUpperCase();
  const store = readStore();
  const ticket = store.tickets.find((t) => t.ticketNumber.toUpperCase() === query);

  if (!ticket) {
    return res.status(404).json({
      success: false,
      message: `Nomor tiket "${query}" tidak ditemukan.`,
    });
  }

  res.json({ success: true, data: ticket });
});

// Admin: Get tickets (filtered by date if provided)
app.get('/api/admin/tickets', authenticateAdmin, (req, res) => {
  const { date } = req.query;
  const store = readStore();
  let tickets = [...store.tickets];

  if (date) {
    tickets = tickets.filter((t) => t.date === date);
  }

  tickets.sort((a, b) => a.id - b.id);

  const summary = {
    total: tickets.length,
    menunggu: tickets.filter((t) => t.status === 'menunggu').length,
    dipanggil: tickets.filter((t) => t.status === 'dipanggil').length,
    selesai: tickets.filter((t) => t.status === 'selesai').length,
    batal: tickets.filter((t) => t.status === 'batal').length,
  };

  res.json({ success: true, data: tickets, summary });
});

// Admin: Update ticket status
app.patch('/api/admin/tickets/:id/status', authenticateAdmin, (req, res) => {
  const ticketId = Number(req.params.id);
  const { status } = req.body || {};

  if (!VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status tidak valid. Pilih salah satu: ${VALID_STATUSES.join(', ')}.`,
    });
  }

  const store = readStore();
  const ticket = store.tickets.find((t) => t.id === ticketId);
  if (!ticket) {
    return res.status(404).json({ success: false, message: 'Tiket tidak ditemukan.' });
  }

  ticket.status = status;
  ticket.updatedAt = new Date().toISOString();
  writeStore(store);

  res.json({ success: true, data: ticket });
});

// Admin: Get all days
app.get('/api/admin/days', authenticateAdmin, (req, res) => {
  const store = readStore();
  const sortedDays = [...store.days]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((day) => ({
      ...day,
      bookedCount: store.tickets.filter((t) => t.date === day.date && t.status !== 'batal').length,
    }));

  res.json({ success: true, data: sortedDays });
});

// Admin: Add or update a day
app.post('/api/admin/days', authenticateAdmin, (req, res) => {
  const { date, isOpen = true, note = '' } = req.body || {};
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ success: false, message: 'Format tanggal harus YYYY-MM-DD.' });
  }

  const store = readStore();
  const existingIdx = store.days.findIndex((d) => d.date === date);
  const dayEntry = {
    date,
    isOpen: Boolean(isOpen),
    note: String(note || '').trim(),
  };

  if (existingIdx >= 0) {
    store.days[existingIdx] = dayEntry;
  } else {
    store.days.push(dayEntry);
  }

  writeStore(store);
  res.json({ success: true, data: dayEntry });
});

// Admin: Toggle or update a day
app.patch('/api/admin/days/:date', authenticateAdmin, (req, res) => {
  const { date } = req.params;
  const store = readStore();
  const day = store.days.find((d) => d.date === date);

  if (!day) {
    return res.status(404).json({ success: false, message: 'Tanggal tidak ditemukan.' });
  }

  if (typeof req.body.isOpen === 'boolean') day.isOpen = req.body.isOpen;
  if (req.body.note !== undefined) day.note = String(req.body.note).trim();

  writeStore(store);
  res.json({ success: true, data: day });
});

// Admin: Delete a day
app.delete('/api/admin/days/:date', authenticateAdmin, (req, res) => {
  const { date } = req.params;
  const store = readStore();
  const beforeCount = store.days.length;
  store.days = store.days.filter((d) => d.date !== date);

  if (store.days.length === beforeCount) {
    return res.status(404).json({ success: false, message: 'Tanggal tidak ditemukan.' });
  }

  writeStore(store);
  res.json({ success: true, message: `Tanggal ${date} berhasil dihapus.` });
});

initStore();

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
