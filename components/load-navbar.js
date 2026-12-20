const navbarUrl = new URL('navbar.html', document.currentScript.src);

function loadZanistarastNavbar() {
  const container = document.querySelector('#navbar-container, #navbar');
  if (!container) return;

  fetch(navbarUrl)
    .then(response => {
      if (!response.ok) throw new Error('Navigation unavailable');
      return response.text();
    })
    .then(markup => {
      const template = document.createElement('template');
      template.innerHTML = markup;
      const siteUrl = new URL('../', navbarUrl);
      for (const link of template.content.querySelectorAll('a[href]')) {
        link.href = new URL(link.getAttribute('href'), siteUrl);
      }
      container.replaceChildren(template.content);
    })
    .catch(() => {
      const link = document.createElement('a');
      link.href = new URL('../makaleler.html', navbarUrl);
      link.textContent = 'Makale dizini';
      container.replaceChildren(link);
    });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', loadZanistarastNavbar, { once: true });
} else {
  loadZanistarastNavbar();
}
