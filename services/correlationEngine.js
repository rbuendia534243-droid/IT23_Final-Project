const db = require('../db');

class CorrelationEngine {
    /**
     * Detection Engine: Severity Classification (Wazuh Rule Level 0 - 15)
     */
    static mapSeverity(wazuhLevel) {
        if (wazuhLevel >= 12) return 'Critical';
        if (wazuhLevel >= 8)  return 'High';
        if (wazuhLevel >= 5)  return 'Medium';
        return 'Low';
    }

    /**
     * Recommended Responses mapped to specific detection types
     */
    static getRecommendation(incidentType, asset, srcIp) {
        switch (incidentType) {
            case 'BRUTE_FORCE':
                return `1. Temporarily drop packets from ${srcIp || 'threat actor'} at edge firewall.\n2. Invalidate active SSH/portal sessions on ${asset}.\n3. Enforce IP lockout and rate limiting on endpoint per RA 10173.`;
            
            case 'PRIVILEGE_ESCALATION':
                return `1. Quarantine host ${asset} from the student lab VLAN.\n2. Revoke sudo access for associated student/staff accounts immediately.\n3. Verify integrity of passwd/shadow files and audit log trail.`;
            
            case 'SUSPICIOUS_OFF_HOURS':
                return `1. Contact registered owner of the account to confirm session.\n2. Review proxy/VPN logs for unauthorized off-campus relay.\n3. Flag account for multi-factor authentication (MFA) reset.`;
            
            case 'MALWARE_DETECTION':
            case 'SYSTEM_ANOMALY':
                return `1. Immediately isolate host ${asset} from campus network.\n2. Quarantine malicious file/process and inspect webroot for persistent backdoors.\n3. Execute a full ClamAV and Rootcheck scan, and preserve evidence under RA 10173.`;
            
            default:
                return `1. Monitor host ${asset} continuously.\n2. Run a rootkit/integrity check.\n3. Keep in active observation for 24 hours.`;
        }
    }

    /**
     * Alert Ingestion & Multi-vector Correlation
     */
    static async processIncomingAlert(alert) {
        const srcIp = alert.data?.srcip || alert.src_ip || '0.0.0.0';
        const ruleLevel = alert.rule.level;
        const ruleDesc = alert.rule.description;
        const asset = alert.agent.name;
        const lowerDesc = ruleDesc.toLowerCase();

        // 1. Store Alert in database
        const [insertAlertRes] = await db.query(
            `INSERT IGNORE INTO alerts (wazuh_alert_id, rule_id, rule_level, rule_description, agent_id, agent_name, src_ip, raw_payload)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [alert.id, alert.rule.id, ruleLevel, ruleDesc, alert.agent.id, asset, srcIp, JSON.stringify(alert)]
        );

        if (!insertAlertRes.insertId) {
            return; // Already ingested
        }
        const alertDbId = insertAlertRes.insertId;

        // 2. Detection Rule #1: Brute-Force Detection (Failed logins in last 10 minutes)
        const [recentFailed] = await db.query(
            `SELECT COUNT(*) as failed_count FROM alerts 
             WHERE src_ip = ? 
               AND rule_description LIKE '%fail%' 
               AND timestamp >= NOW() - INTERVAL 10 MINUTE`,
            [srcIp]
        );

        if (recentFailed[0].failed_count >= 3) {
            await this.correlateToIncident({
                type: 'BRUTE_FORCE',
                title: `Brute Force Attack Detected against ${asset} from ${srcIp}`,
                severity: 'High',
                asset,
                srcIp,
                alertDbId
            });
            return;
        }

        // 3. Detection Rule #2: Malware, Trojan, Virus & Webshell Detection (CRITICAL)
        if (
            lowerDesc.includes('malware') || 
            lowerDesc.includes('trojan') || 
            lowerDesc.includes('virus') || 
            lowerDesc.includes('webshell') || 
            lowerDesc.includes('rootcheck') ||
            lowerDesc.includes('clamav')
        ) {
            await this.correlateToIncident({
                type: 'SYSTEM_ANOMALY',
                title: `Critical Malware / Webshell Threat Detected on ${asset}`,
                severity: 'Critical',
                asset,
                srcIp,
                alertDbId
            });
            return;
        }

        // 4. Detection Rule #3: Suspicious Privilege Escalation (sudo / root)
        if (lowerDesc.includes('sudo') || lowerDesc.includes('root') || ruleLevel >= 12) {
            await this.correlateToIncident({
                type: 'PRIVILEGE_ESCALATION',
                title: `Suspicious Privilege Escalation Event on ${asset}`,
                severity: 'Critical',
                asset,
                srcIp,
                alertDbId
            });
            return;
        }

        // 5. Detection Rule #4: Unusual Off-Hour Activity (between 10 PM and 5 AM)
        const currentHour = new Date().getHours();
        if ((currentHour >= 22 || currentHour <= 5) && (lowerDesc.includes('login') || ruleLevel >= 7)) {
            await this.correlateToIncident({
                type: 'SUSPICIOUS_OFF_HOURS',
                title: `Anomalous Off-Hours System Activity on ${asset}`,
                severity: 'Medium',
                asset,
                srcIp,
                alertDbId
            });
            return;
        }

        // 6. Detection Rule #5: General Correlation & Severity Mapping (Level >= 8)
        if (ruleLevel >= 8) {
            await this.correlateToIncident({
                type: 'SYSTEM_ANOMALY',
                title: `Security Anomaly [Lvl ${ruleLevel}] on ${asset}: ${ruleDesc.substring(0, 50)}...`,
                severity: this.mapSeverity(ruleLevel),
                asset,
                srcIp,
                alertDbId
            });
        }
    }

    /**
     * Group alerts into existing OPEN incidents for the same asset/IP in a 15-min window
     */
    static async correlateToIncident({ type, title, severity, asset, srcIp, alertDbId }) {
        const [existing] = await db.query(
            `SELECT id, alert_count FROM incidents 
             WHERE affected_asset = ? 
               AND status IN ('OPEN', 'ACKNOWLEDGED') 
               AND (source_ip = ? OR incident_type = ?)
               AND updated_at >= NOW() - INTERVAL 15 MINUTE
             LIMIT 1`,
            [asset, srcIp, type]
        );

        let incidentId;
        if (existing.length > 0) {
            incidentId = existing[0].id;
            await db.query(
                `UPDATE incidents 
                 SET alert_count = alert_count + 1, updated_at = NOW() 
                 WHERE id = ?`,
                [incidentId]
            );
        } else {
            const recommendation = this.getRecommendation(type, asset, srcIp);
            const [created] = await db.query(
                `INSERT INTO incidents (title, incident_type, severity, affected_asset, source_ip, recommended_action)
                 VALUES (?, ?, ?, ?, ?, ?)`,
                [title, type, severity, asset, srcIp, recommendation]
            );
            incidentId = created.insertId;

            // Immutable Audit Log (RA 10173)
            await db.query(
                `INSERT INTO activity_logs (user_name, action, details)
                 VALUES ('CyberShield Engine', 'INCIDENT_CREATED', ?)`,
                [`Auto-correlated Incident #${incidentId} (${severity}) on ${asset}`]
            );
        }

        await db.query(
            `INSERT IGNORE INTO incident_alerts (incident_id, alert_id) VALUES (?, ?)`,
            [incidentId, alertDbId]
        );
    }
}

module.exports = CorrelationEngine;