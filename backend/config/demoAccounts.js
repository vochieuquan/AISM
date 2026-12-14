// Public test credentials, available only when demo login is explicitly enabled.
const demoAdmin = Object.freeze({ label: 'Admin demo', username: 'admin', password: 'Admin123@' });
const demoEnabled = () => process.env.DEMO_LOGIN_ENABLED === 'true';
const matchesDemoAdmin = (username, password) => username === demoAdmin.username && password === demoAdmin.password;

const isAllowedAdminPassword = (username, password) => typeof password === 'string'
  && (password.length >= 12 || (demoEnabled() && matchesDemoAdmin(username, password)));

const getPublicDemoAccounts = () => {
  const username = (process.env.ADMIN_USERNAME || '').trim().toLowerCase();
  return demoEnabled() && matchesDemoAdmin(username, process.env.ADMIN_PASSWORD) ? [demoAdmin] : [];
};

module.exports = { isAllowedAdminPassword, getPublicDemoAccounts };
