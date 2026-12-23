// Introduction shown above the sign-in form.
(() => {
  const card = (title, text) => `<div class="panel"><h3>${title}</h3><p>${text}</p></div>`;
  const add = () => {
    const box = document.querySelector('#app .login');
    if (!box || box.querySelector('.intro')) return;
    const intro = `<div class="intro"><h2>Plan hangouts without the group-chat chaos</h2>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px">${card('Plan', 'RSVPs, tasks and who brings what.')}${card('Split', 'Contributions, receipts and expenses.')}${card('Play', 'Record winners and climb the leaderboard.')}</div></div>`;
    const logo = box.querySelector('.logo');
    if (logo) logo.insertAdjacentHTML('afterend', intro); else box.insertAdjacentHTML('afterbegin', intro);
    box.insertAdjacentHTML('beforeend', '<p><a href="/privacy-v1.html">Privacy</a> · <a href="/terms-v1.html">Terms</a></p>');
    box.style.maxWidth = '640px';
  };
  new MutationObserver(add).observe(document.querySelector('#app'), { childList: true });
  add();
})();
