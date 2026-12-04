const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, checkRole } = require('../middleware/auth');
const wazuhservice = require('../services/wazuhservice');
const CorrelationEngine = require('../services/correlationEngine');

// ROLE RESTRICTION: ONLY "Security Analyst" can access the raw Alert Feed
// Admin & Dean (Viewer) are blocked with 403 Forbidden
router.get('/', verifyToken, checkRole(['Security Analyst']), async (req, res) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 15;
        const offset = (page - 1) * limit;
        const search = req.query.search ? `%${req.query.search}%` : '%';
        const level = req.query.level || 'ALL';

        let query = 'SELECT * FROM alerts WHERE (rule_description LIKE ? OR agent_name LIKE ? OR src_ip LIKE ?)';
        let params = [search, search, search];

        if (level !== 'ALL') {
            query += ' AND rule_level >= ?';
            params.push(parseInt(level));
        }

        query += ' ORDER BY timestamp DESC LIMIT ? OFFSET ?';
        params.push(limit, offset);

        const [rows] = await db.query(query, params);
        const [[{ total }]] = await db.query(
            'SELECT COUNT(*) as total FROM alerts WHERE (rule_description LIKE ? OR agent_name LIKE ? OR src_ip LIKE ?)',
            [search, search, search]
        );

        res.json({
            alerts: rows,
            pagination: {
                total,
                page,
                totalPages: Math.ceil(total / limit),
                limit
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Manual Simulation trigger (Security Analyst only)
router.post('/sync', verifyToken, checkRole(['Security Analyst']), async (req, res) => {
    try {
        const rawAlerts = await WazuhService.fetchRecentAlerts();
        for (const raw of rawAlerts) {
            await CorrelationEngine.processIncomingAlert(raw);
        }
        res.json({ message: `Successfully synced ${rawAlerts.length} events from Wazuh.` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
