require('dotenv').config();

const config = {
  port: Number(process.env.PORT || 3000),
  sessionSecret: process.env.SESSION_SECRET || 'local-development-secret',
  ldap: {
    url: process.env.LDAP_URL || 'ldap://localhost:1389',
    baseDn: process.env.LDAP_BASE_DN || 'dc=chronotask,dc=local',
    bindDn: process.env.LDAP_BIND_DN || 'cn=admin,dc=chronotask,dc=local',
    bindPassword: process.env.LDAP_BIND_PASSWORD || 'adminpassword'
  }
};

module.exports = { config };
