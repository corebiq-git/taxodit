// 4. THEME TOGGLE
    // ------------------------------------------------------------------
    function applyTheme(theme) {
      const html = document.documentElement;
      const metaTheme = document.getElementById('meta-theme-color');
      if (theme === 'dark') {
        html.classList.add('dark');
        metaTheme.setAttribute('content', '#131314');
      } else {
        html.classList.remove('dark');
        metaTheme.setAttribute('content', '#f0f4f9');
      }
    }

    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme(state.theme);
      saveState();
      showToast(state.theme === 'dark' ? 'Dark mode enabled' : 'Light mode enabled');
    });

    // ------------------------------------------------------------------
