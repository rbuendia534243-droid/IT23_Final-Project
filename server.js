const express = require('express');
const path = require('path');
const cors = require('cors');
const bcrypt = require('bcrypt');
const db = require('./db');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const alertRoutes = require('./routes/alerts');
const incidentRoutes = require('./routes/incidents');
const dashboardRoutes = require('./routes/dashboard');
const WazuhService = require('./services/wazuhservice'); // Fixed case-sensitivity
const CorrelationEngine = require('./services/correlationEngine');

const app = express();
app.use(cors());
app.use(express.json());

// List of connected real-time SSE clients
let realTimeClients = [];


// ==========================================
app.get('/api/realtime/stream', (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders();

    const clientId = Date.now();
    const newClient = { id: clientId, res };
    realTimeClients.push(newClient);

    // Initial handshake ping
    res.write(`data: ${JSON.stringify({ type: 'CONNECTED', message: 'Real-time SOC stream active' })}\n\n`);

    req.on('close', () => {
        realTimeClients = realTimeClients.filter(client => client.id !== clientId);
    });
});

// Broadcast function to push live events to all connected browsers instantly
function broadcastRealTimeEvent(eventData) {
    realTimeClients.forEach(client => {
        client.res.write(`data: ${JSON.stringify(eventData)}\n\n`);
    });
}

// ==========================================
// 2. REAL-TIME INSTANT WEBHOOK INGESTION
// Wazuh or external tools can push alerts directly via HTTP POST
// ==========================================
app.post('/api/alerts/webhook', async (req, res) => {
    try {
        const incomingAlert = req.body;
        await CorrelationEngine.processIncomingAlert(incomingAlert);
        broadcastRealTimeEvent({ type: 'NEW_ALERT', alert: incomingAlert });
        res.status(200).json({ status: 'INGESTED_REALTIME' });
    } catch (err) {
        console.error('Webhook ingestion error:', err.message);
        res.status(500).json({ error: err.message });
    }
});

// Standard API Routes
app.use('/api/auth', authRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/incidents', incidentRoutes);
app.use('/api/dashboard', dashboardRoutes);

// Serve the built React frontend
app.use(express.static(path.join(__dirname, 'dist')));
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});
// ==========================================
// 3. REAL-TIME AUTONOMOUS POLLING DAEMON
// Set to 3000ms (3 seconds) for near-instant telemetry synchronization
// ==========================================
const REALTIME_CADENCE_MS = 3000;

setInterval(async () => {
    try {
        const alerts = await WazuhService.fetchRecentAlerts();
        for (const alert of alerts) {
            await CorrelationEngine.processIncomingAlert(alert);
        }
        // Broadcast heartbeat update
        if (alerts.length > 0) {
            broadcastRealTimeEvent({ type: 'TELEMETRY_SYNC', count: alerts.length });
        }
    } catch (e) {
        console.error('Autonomous fetch error:', e.message);
    }
}, REALTIME_CADENCE_MS);

// Cybersecurity Function: Ensure all passwords in DB are securely hashed with bcrypt (RA 10173)
async function secureDatabasePasswords() {
    try {
        const [users] = await db.query('SELECT id, password FROM users');
        for (const u of users) {
            if (!u.password.startsWith('$2')) {
                const hashedPassword = await bcrypt.hash(u.password, 10);
                await db.query('UPDATE users SET password = ? WHERE id = ?', [hashedPassword, u.id]);
                console.log(`🔒 Encrypted password for User ID #${u.id} into bcrypt hash.`);
            }
        }
    } catch (err) {
        console.error('Password hash check error:', err.message);
    }
}

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
    console.log(`🛡️  CyberShield Server operational on http://localhost:${PORT}`);
    console.log(`⚡ Real-Time Integration Cadence: Active (${REALTIME_CADENCE_MS / 1000}s cycle)`);
    await secureDatabasePasswords();
});
