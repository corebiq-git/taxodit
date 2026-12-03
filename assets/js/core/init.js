// 9. INITIALIZE APP
    // ------------------------------------------------------------------
    window.addEventListener('DOMContentLoaded', () => {
      loadState();
      loadIntegrationSettings();
      window.addEventListener('popstate', navigateFromLocation);
      window.addEventListener('hashchange', navigateFromLocation);
      navigateFromLocation();
      initializeFirebase();
    });
