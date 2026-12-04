const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken } = require('../middleware/auth');

router.get('/metrics', verifyToken, async (req, res) => {
    try {
        const [[{ total_alerts }]] = await db.query('SELECT COUNT(*) as total_alerts FROM alerts');
        const [[{ open_incidents }]] = await db.query('SELECT COUNT(*) as open_incidents FROM incidents WHERE status = "OPEN"');
        const [[{ escalated_count }]] = await db.query('SELECT COUNT(*) as escalated_count FROM incidents WHERE status = "ESCALATED"');
        const [[{ resolved_count }]] = await db.query('SELECT COUNT(*) as resolved_count FROM incidents WHERE status = "RESOLVED"');

        // Incidents by Severity
        const [severityBreakdown] = await db.query(`
            SELECT severity, COUNT(*) as count 
            FROM incidents GROUP BY severity
        `);

        // Incident Type Counts
        const [typeBreakdown] = await db.query(`
            SELECT incident_type, COUNT(*) as count 
            FROM incidents GROUP BY incident_type
        `);

        // Recent Audit logs
        const [recentLogs] = await db.query('SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT 6');

        res.json({
            kpi: { total_alerts, open_incidents, escalated_count, resolved_count },
            severityBreakdown,
            typeBreakdown,
            recentLogs
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

router.get('/audit-logs', verifyToken, async (req, res) => {
    try {
        const [rows] = await db.query('SELECT * FROM activity_logs ORDER BY timestamp DESC LIMIT 200');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
