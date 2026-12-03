// 5. NAVIGATION & DRAWER
    // ------------------------------------------------------------------
    function normalizeRoute(route) {
      const aliases = { home: 'dashboard', requests: 'compliance' };
      const normalized = aliases[route] || route;
      return ROUTES[normalized] ? normalized : 'dashboard';
    }

    function switchTab(route, options = {}) {
      const currentRoute = normalizeRoute(route);
      state.activeTab = currentRoute;
      if (options.updateHistory !== false && window.location.hash !== `#/${currentRoute}`) {
        window.history.pushState(null, '', `#/${currentRoute}`);
      }

      Object.keys(ROUTES).forEach(key => {
        const page = document.getElementById(`view-${ROUTES[key].view}`);
        if (page) page.classList.toggle('hidden', key !== currentRoute);
      });

      const primaryRoute = ['quotes', 'modules'].includes(currentRoute) ? 'compliance' : currentRoute;
      ['dashboard', 'clients', 'compliance', 'credentials', 'settings'].forEach(key => {
        const navBtn = document.getElementById(`nav-${key}`);
        if (!navBtn) return;
        const pill = navBtn.querySelector('.nav-pill');
        const active = key === primaryRoute;
        pill.classList.toggle('nav-pill-active', active);
        navBtn.classList.toggle('text-[#1f1f1f]', active);
        navBtn.classList.toggle('dark:text-[#e3e3e3]', active);
        navBtn.classList.toggle('text-[#444746]', !active);
        navBtn.classList.toggle('dark:text-[#c4c7c5]', !active);
        if (active) navBtn.setAttribute('aria-current', 'page');
        else navBtn.removeAttribute('aria-current');
      });

      document.title = `TAXODIT Admin — ${ROUTES[currentRoute].title}`;
      window.scrollTo({ top: 0, behavior: 'smooth' });
      renderAll();
    }

    function navigateFromLocation() {
      const route = window.location.hash.replace(/^#\/?/, '');
      const requestedRoute = route === 'home' ? 'dashboard' : route === 'requests' ? 'compliance' : route;
      if (!ROUTES[requestedRoute]) {
        window.history.replaceState(null, '', '#/dashboard');
        switchTab('dashboard', { updateHistory: false });
        return;
      }
      switchTab(route || 'dashboard', { updateHistory: false });
    }

    function openDrawer() {
      document.getElementById('drawer-overlay').classList.remove('opacity-0', 'pointer-events-none');
      document.getElementById('drawer-panel').classList.remove('-translate-x-full');
    }

    function closeDrawer() {
      document.getElementById('drawer-overlay').classList.add('opacity-0', 'pointer-events-none');
      document.getElementById('drawer-panel').classList.add('-translate-x-full');
    }

    document.getElementById('btn-open-drawer').addEventListener('click', openDrawer);

    function openPwaGuideModal() {
      document.getElementById('pwa-modal-overlay').classList.remove('opacity-0', 'pointer-events-none');
      document.getElementById('pwa-modal').classList.remove('translate-y-full');
    }

    function closePwaGuideModal() {
      document.getElementById('pwa-modal-overlay').classList.add('opacity-0', 'pointer-events-none');
      document.getElementById('pwa-modal').classList.add('translate-y-full');
    }

    // ------------------------------------------------------------------
