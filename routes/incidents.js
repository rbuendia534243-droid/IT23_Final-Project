const express = require('express');
const router = express.Router();
const db = require('../db');
const { verifyToken, checkRole } = require('../middleware/auth');

// Get all incidents
router.get('/', verifyToken, async (req, res) => {
    try {
        const [rows] = await db.query(`
            SELECT i.*, u.name as assigned_name 
            FROM incidents i 
            LEFT JOIN users u ON i.assigned_to = u.id 
            ORDER BY i.created_at DESC
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Update Incident Status (Acknowledge, Escalate, Resolve)
router.patch('/:id/status', verifyToken, checkRole(['Admin', 'Security Analyst']), async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    try {
        await db.query(
            'UPDATE incidents SET status = ?, assigned_to = ? WHERE id = ?',
            [status, req.user.id, id]
        );

        await db.query(
            'INSERT INTO activity_logs (user_id, user_name, action, details, ip_address) VALUES (?, ?, ?, ?, ?)',
            [req.user.id, req.user.name, `INCIDENT_${status}`, `Updated Incident #${id} status to ${status}`, req.ip || '127.0.0.1']
        );

        res.json({ message: `Incident #${id} marked as ${status}` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// APPROVE & EXECUTE PLAYBOOK (Analyst or Admin Action)
router.post('/:id/approve-playbook', verifyToken, checkRole(['Admin', 'Security Analyst']), async (req, res) => {
    const { id } = req.params;
    try {
        const [inc] = await db.query('SELECT * FROM incidents WHERE id = ?', [id]);
        if (inc.length === 0) return res.status(404).json({ error: 'Incident not found' });

        await db.query(
            'UPDATE incidents SET playbook_approved_by = ?, playbook_approved_at = NOW(), status = "ACKNOWLEDGED" WHERE id = ?',
            [req.user.name, id]
        );

        await db.query(
            'INSERT INTO activity_logs (user_id, user_name, action, details, ip_address) VALUES (?, ?, ?, ?, ?)',
            [
                req.user.id, 
                req.user.name, 
                'PLAYBOOK_APPROVED_EXECUTED', 
                `Approved and executed mitigation playbook on ${inc[0].affected_asset} for Incident #${id}`,
                req.ip || '127.0.0.1'
            ]
        );

        res.json({ message: `Playbook successfully approved and executed by ${req.user.name}.` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ARCHIVE INCIDENT (Analyst or Admin)
router.patch('/:id/archive', verifyToken, checkRole(['Admin', 'Security Analyst']), async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('UPDATE incidents SET status = "ARCHIVED" WHERE id = ?', [id]);

        await db.query(
            'INSERT INTO activity_logs (user_id, user_name, action, details, ip_address) VALUES (?, ?, ?, ?, ?)',
            [req.user.id, req.user.name, 'INCIDENT_ARCHIVED', `Archived Incident #${id} from active view`, req.ip || '127.0.0.1']
        );

        res.json({ message: `Incident #${id} has been safely archived.` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE INCIDENT (STRICTLY Admin Only - RA 10173 Audit Mandated)
router.delete('/:id', verifyToken, checkRole(['Admin']), async (req, res) => {
    const { id } = req.params;
    try {
        await db.query('DELETE FROM incidents WHERE id = ?', [id]);

        await db.query(
            'INSERT INTO activity_logs (user_id, user_name, action, details, ip_address) VALUES (?, ?, ?, ?, ?)',
            [req.user.id, req.user.name, 'INCIDENT_DELETED', `Admin permanently purged Incident #${id}`, req.ip || '127.0.0.1']
        );

        res.json({ message: `Incident #${id} was permanently purged by Administrator.` });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;