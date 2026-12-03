// 2. STATE MANAGEMENT & LOCALSTORAGE PERSISTENCE
    // ------------------------------------------------------------------
    let state = {
      activeTab: 'home',
      statusFilter: 'All',
      moduleFilter: null,
      requests: [],
      quotes: [],
      theme: 'light',
      integrations: { ...DEFAULT_INTEGRATIONS },
      firebase: {
        status: 'initializing',
        statusMessage: 'Firebase is initializing.',
        user: null,
        clients: null,
        compliance: null,
        loadId: 0,
        auth: null,
        db: null,
        googleProvider: null
      },
      sheetSync: {
        status: 'signed-out',
        statusMessage: 'Sign in to load Compliance Sheet records.',
        compliance: null,
        loadId: 0
      }
    };

    const ROUTES = {
      dashboard: { view: 'home', title: 'Dashboard' },
      clients: { view: 'clients', title: 'Clients' },
      compliance: { view: 'requests', title: 'Compliance' },
      credentials: { view: 'credentials', title: 'Credentials' },
      settings: { view: 'settings', title: 'Settings' },
      quotes: { view: 'quotes', title: 'Quotes & Razorpay' },
      modules: { view: 'modules', title: 'Service Modules' }
    };

    function loadState() {
      try {
        const savedReqs = localStorage.getItem('taxodit_requests_v1');
        const savedQuotes = localStorage.getItem('taxodit_quotes_v1');
        const savedTheme = localStorage.getItem('taxodit_theme_v1');
        const savedIntegrations = localStorage.getItem('taxodit_integrations_v1');
        const savedIntegrationValues = savedIntegrations ? JSON.parse(savedIntegrations) : {};

        const savedRequestList = savedReqs ? JSON.parse(savedReqs) : [];
        const savedRequestArray = Array.isArray(savedRequestList) ? savedRequestList : [];
        state.requests = savedRequestArray.filter(request => !LEGACY_DEMO_REQUEST_IDS.has(request.id));
        if (savedReqs && state.requests.length !== savedRequestArray.length) {
          localStorage.setItem('taxodit_requests_v1', JSON.stringify(state.requests));
        }
        state.quotes = savedQuotes ? JSON.parse(savedQuotes) : [...SEED_QUOTES];
        state.theme = savedTheme || 'light';
        state.integrations = {
          ...DEFAULT_INTEGRATIONS,
          ...savedIntegrationValues,
          mainSheetUrl: savedIntegrationValues.mainSheetUrl || savedIntegrationValues.sheetUrl || DEFAULT_INTEGRATIONS.mainSheetUrl,
          clientFolderUrl: savedIntegrationValues.clientFolderUrl || savedIntegrationValues.driveUrl || DEFAULT_INTEGRATIONS.clientFolderUrl,
          firebaseUrl: savedIntegrationValues.firebaseUrl || DEFAULT_INTEGRATIONS.firebaseUrl
        };
        delete state.integrations.sheetUrl;
        delete state.integrations.driveUrl;

        applyTheme(state.theme);
      } catch (err) {
        state.requests = [];
        state.quotes = [...SEED_QUOTES];
      }
    }

    function saveState() {
      try {
        localStorage.setItem('taxodit_requests_v1', JSON.stringify(state.requests));
        localStorage.setItem('taxodit_quotes_v1', JSON.stringify(state.quotes));
        localStorage.setItem('taxodit_theme_v1', state.theme);
        localStorage.setItem('taxodit_integrations_v1', JSON.stringify(state.integrations));
        return true;
      } catch (err) {
        console.error('Unable to save TAXODIT data in this browser', err);
        showToast('Could not save changes in this browser');
        return false;
      }
    }

    // ------------------------------------------------------------------
