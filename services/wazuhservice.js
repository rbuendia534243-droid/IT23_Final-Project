const axios = require('axios');
const https = require('https');

// Bypass self-signed Wazuh certificates locally
const agent = new https.Agent({ rejectUnauthorized: false });

class WazuhService {
    static async getAuthToken() {
        if (process.env.MOCK_WAZUH_EVENTS === 'true') return 'mock_token';
        try {
            const res = await axios.post(
                `${process.env.WAZUH_API_URL}/security/user/authenticate`,
                {},
                {
                    auth: {
                        username: process.env.WAZUH_USER,
                        password: process.env.WAZUH_PASS
                    },
                    httpsAgent: agent
                }
            );
            return res.data.data.token;
        } catch (error) {
            console.error('Wazuh Auth Failure, fallback to mock engine.');
            return null;
        }
    }

    static async fetchRecentAlerts() {
        if (process.env.MOCK_WAZUH_EVENTS === 'true') {
            return this.generateMockWazuhAlerts();
        }

        try {
            const token = await this.getAuthToken();
            const res = await axios.get(
                `${process.env.WAZUH_API_URL}/alerts?limit=25`,
                {
                    headers: { Authorization: `Bearer ${token}` },
                    httpsAgent: agent
                }
            );
            return res.data.data.items.map(item => ({
                id: item.id || `wz-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                rule: {
                    id: item.rule.id,
                    level: item.rule.level,
                    description: item.rule.description
                },
                agent: {
                    id: item.agent.id,
                    name: item.agent.name
                },
                data: item.data || {},
                timestamp: item.timestamp || new Date().toISOString()
            }));
        } catch (error) {
            console.warn('Wazuh API unreachable. Using simulated event generator.');
            return this.generateMockWazuhAlerts();
        }
    }

    // High fidelity simulator for School Network events
    static generateMockWazuhAlerts() {
        const schoolAgents = [
            { id: '001', name: 'srv-registrar-db' },
            { id: '002', name: 'srv-portal-auth' },
            { id: '003', name: 'lab-pc-compsi-14' },
            { id: '004', name: 'srv-finance-records' }
        ];

        const mockCatalog = [
            {
                rule: { id: 5710, level: 5, description: 'sshd: Attempt to login using invalid user' },
                category: 'Failed Authentication',
                src_ip: '192.168.10.45'
            },
            {
                rule: { id: 5712, level: 10, description: 'sshd: Multiple authentication failures (Brute Force detected)' },
                category: 'Brute-Force',
                src_ip: '192.168.10.45'
            },
            {
                rule: { id: 5402, level: 12, description: 'Successful sudo to root executed by standard student account' },
                category: 'Privilege Escalation',
                src_ip: '10.0.5.88'
            },
            {
                rule: { id: 5501, level: 8, description: 'Login attempt during unusual school off-hours (2:45 AM)' },
                category: 'Unusual Activity',
                src_ip: '172.16.0.12'
            },
            {
                rule: { id: 1002, level: 3, description: 'Unknown user logged in on port 8080' },
                category: 'General',
                src_ip: '192.168.1.100'
            },
            { 
                rule: { id: 87105, level: 12, description: 'Wazuh Rootcheck/ClamAV: Trojan/Webshell malware detected in /var/www/portal/uploads/shell.php' },
                category: 'Malware',
                src_ip: '192.168.10.99'
            }
        ];

        // Pick 2 random mock items
        const pickA = mockCatalog[Math.floor(Math.random() * mockCatalog.length)];
        const agentA = schoolAgents[Math.floor(Math.random() * schoolAgents.length)];

        return [
            {
                id: `wz-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
                rule: pickA.rule,
                agent: agentA,
                data: { srcip: pickA.src_ip },
                timestamp: new Date().toISOString()
            }
        ];
    }
}

module.exports = WazuhService;