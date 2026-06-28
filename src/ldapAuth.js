const { Client } = require('ldapts');

async function authenticateWithLdap({ username, password, ldapConfig }) {
  const client = new Client({
    url: ldapConfig.url,
    timeout: 5000,
    connectTimeout: 5000
  });

  try {
    await client.bind(ldapConfig.bindDn, ldapConfig.bindPassword);

    const filter = `(&(uid=${username})(userPassword=${password}))`;
    const { searchEntries } = await client.search(ldapConfig.baseDn, {
      scope: 'sub',
      filter,
      attributes: ['uid', 'cn', 'mail', 'title']
    });

    const [entry] = searchEntries;
    if (!entry) {
      return null;
    }

    return {
      uid: valueOf(entry.uid),
      name: valueOf(entry.cn),
      email: valueOf(entry.mail),
      title: valueOf(entry.title)
    };
  } finally {
    await client.unbind().catch(() => {});
  }
}

function valueOf(attribute) {
  return Array.isArray(attribute) ? attribute[0] : attribute;
}

module.exports = { authenticateWithLdap };
