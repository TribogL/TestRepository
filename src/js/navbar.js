/**
 * navbar.js
 * Loads the shared navbar component and marks the current page as active.
 *
 * Usage — add this in every page's <head> or before </body>:
 *   <div id="navbar"></div>
 *   <script src="/src/js/navbar.js"></script>
 *
 * The data-page attribute on each <a> must match the PAGE constant below
 * or you can set window.E500_PAGE = 'menu' before loading this script.
 */

(function () {
  const NAVBAR_PATH = '/src/components/navbar.html';

  /* Map pathname fragments → data-page values */
 const PAGE_MAP = {
  'index'   : 'home',
  'products': 'products',
  'events'  : 'events',
  'aboutus' : 'about',
  'reserve' : 'reserve',  
  'login'   : 'login',   
  'register': 'register', 
};

  function detectCurrentPage() {
    /* Allow manual override */
    if (window.E500_PAGE) return window.E500_PAGE;

    const slug = location.pathname
      .split('/')
      .filter(Boolean)
      .pop()
      .replace('.html', '')
      .toLowerCase();

    return PAGE_MAP[slug] || 'home';
  }

  function markActive(navRoot, currentPage) {
    navRoot.querySelectorAll('.nav-link').forEach(link => {
      link.classList.toggle('active', link.dataset.page === currentPage);
      if (link.dataset.page === currentPage) {
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  function injectNavbar() {
    const placeholder = document.getElementById('navbar');
    if (!placeholder) {
      console.warn('[navbar.js] No #navbar element found in DOM.');
      return;
    }

    fetch(NAVBAR_PATH)
      .then(res => {
        if (!res.ok) throw new Error(`Could not load navbar (${res.status})`);
        return res.text();
      })
      .then(html => {
        placeholder.innerHTML = html;
        markActive(placeholder, detectCurrentPage());
      })
      .catch(err => console.error('[navbar.js]', err));
  }

  /* Run after DOM is ready */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', injectNavbar);
  } else {
    injectNavbar();
  }
})();