const todayLabel = document.querySelector('#todayLabel');
const greeting = document.querySelector('#greeting');
const logoutButton = document.querySelector('#logoutButton');

todayLabel.textContent = new Intl.DateTimeFormat('en', {
  weekday: 'long',
  month: 'long',
  day: 'numeric'
}).format(new Date());

fetch('/api/me')
  .then((response) => {
    if (!response.ok) {
      window.location.href = '/login';
      return null;
    }
    return response.json();
  })
  .then((data) => {
    if (!data) return;
    greeting.textContent = `Good morning, ${data.user.name.split(' ')[0]}`;
  });

logoutButton.addEventListener('click', async () => {
  const response = await fetch('/api/logout', { method: 'POST' });
  const result = await response.json();
  window.location.href = result.redirectTo;
});
