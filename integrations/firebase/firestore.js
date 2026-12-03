function firestoreText(data, keys, fallback = '') {
      for (const key of keys) {
        const value = data[key];
        if (typeof value === 'string' || typeof value === 'number') {
          const text = String(value).trim();
          if (text) return text;
        }
      }
      return fallback;
    }

    function firestoreAmount(data, keys) {
      for (const key of keys) {
        const value = data[key];
        if (typeof value === 'number' && Number.isFinite(value)) return value;
        if (typeof value === 'string') {
          const normalized = value.trim().replace(/[₹,\s]/g, '');
          if (normalized) {
            const amount = Number(normalized);
            if (Number.isFinite(amount)) return amount;
          }
        }
      }
      return null;
    }

    function firestoreDateText(data, keys) {
      for (const key of keys) {
        const value = data[key];
        const date = value && typeof value.toDate === 'function'
          ? value.toDate()
          : value instanceof Date
            ? value
            : typeof value === 'number'
              ? new Date(value)
              : null;
        if (date instanceof Date && Number.isFinite(date.getTime())) {
          const month = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][date.getMonth()];
          return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, '0')}`;
        }
        if (typeof value === 'string' && value.trim()) return value.trim();
      }
      return '';
    }

    function mapFirestoreClient(documentSnapshot) {
      const data = documentSnapshot.data();
      return {
        id: documentSnapshot.id,
        clientId: firestoreText(data, ['clientId', 'clientID', 'id'], documentSnapshot.id),
        name: firestoreText(data, ['clientName', 'businessName', 'legalName', 'name'], documentSnapshot.id),
        phone: firestoreText(data, ['clientMobile', 'clientPhone', 'mobile', 'phone']),
        email: firestoreText(data, ['clientEmail', 'email']),
        status: firestoreText(data, ['clientStatus', 'status']),
        folder: firestoreText(data, ['documentFolderUrl', 'driveUrl', 'folderUrl'])
      };
    }

    function mapFirestoreCompliance(documentSnapshot, clientsById) {
      const data = documentSnapshot.data();
      const clientId = firestoreText(data, ['clientId', 'clientID', 'customerId']);
      const linkedClient = clientsById.get(clientId);
      return {
        id: firestoreText(data, ['complianceId', 'filingId', 'recordId', 'id'], documentSnapshot.id),
        client: firestoreText(data, ['clientName', 'client', 'businessName', 'companyName'], linkedClient ? linkedClient.name : clientId || 'Client not specified'),
        service: firestoreText(data, ['complianceName', 'complianceType', 'serviceName', 'service', 'filingType', 'formName'], 'Compliance record'),
        status: firestoreText(data, ['complianceStatus', 'filingStatus', 'status'], 'Unknown'),
        paymentStatus: firestoreText(data, ['paymentStatus', 'payment_status']),
        dueDate: firestoreDateText(data, ['dueDate', 'due_date', 'deadline']),
        amount: firestoreAmount(data, ['complianceFee', 'filingFee', 'serviceFee', 'fee', 'amount', 'totalFee', 'totalAmount']),
        folder: firestoreText(data, ['documentFolderUrl', 'driveUrl', 'folderUrl'])
      };
    }

    function renderFirebaseAuthStatus() {
      const status = document.getElementById('firebase-auth-status');
      const button = document.getElementById('btn-firebase-google-auth');
      const refreshButton = document.getElementById('btn-firebase-refresh');
      if (!status || !button || !refreshButton) return;
      status.textContent = state.firebase.statusMessage;
      button.textContent = state.firebase.user ? 'Sign out of Firebase' : 'Sign in with Google';
      button.disabled = !state.firebase.auth;
      refreshButton.disabled = !state.firebase.user ||
        state.firebase.status === 'loading' ||
        state.sheetSync.status === 'loading';
      button.classList.toggle('opacity-50', button.disabled);
      button.classList.toggle('cursor-not-allowed', button.disabled);
      refreshButton.classList.toggle('opacity-50', refreshButton.disabled);
      refreshButton.classList.toggle('cursor-not-allowed', refreshButton.disabled);
    }

    async function loadComplianceSheet() {
      const loadId = ++state.sheetSync.loadId;
      const user = state.firebase.user;
      if (!user) {
        state.sheetSync.status = 'signed-out';
        state.sheetSync.statusMessage = 'Sign in to load Compliance Sheet records.';
        state.sheetSync.compliance = null;
        renderRequests();
        return;
      }

      state.sheetSync.status = 'loading';
      state.sheetSync.statusMessage = 'Loading read-only records from the Compliance Sheet…';
      state.sheetSync.compliance = null;
      renderRequests();

      try {
        const token = await user.getIdToken();
        const response = await fetch(COMPLIANCE_SHEET_FUNCTION_URL, {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` }
        });

        let payload;
        try {
          payload = await response.json();
        } catch (error) {
          throw new Error(`Compliance sync returned invalid JSON (HTTP ${response.status}).`);
        }
        if (!response.ok) {
          const errorMessage = payload && typeof payload.error === 'string'
            ? payload.error
            : `Compliance sync failed with HTTP ${response.status}.`;
          throw new Error(errorMessage);
        }
        if (!payload || !Array.isArray(payload.records)) {
          throw new Error('Compliance sync returned an invalid records response.');
        }
        if (loadId !== state.sheetSync.loadId || !state.firebase.user) return;

        state.sheetSync.compliance = payload.records;
        state.sheetSync.status = 'ready';
        state.sheetSync.statusMessage = `Loaded ${payload.records.length} read-only Compliance Sheet record${payload.records.length === 1 ? '' : 's'}.`;
      } catch (error) {
        if (loadId !== state.sheetSync.loadId || !state.firebase.user) return;
        state.sheetSync.status = 'error';
        state.sheetSync.statusMessage = `Compliance Sheet sync failed: ${error.message}`;
        console.error('Could not load Compliance Sheet records', error);
      }
      renderAll();
    }

    function initializeFirebase() {
      if (!window.firebase || !firebase.auth || !firebase.firestore) {
        state.firebase.status = 'sdk-unavailable';
        state.firebase.statusMessage = 'Firebase SDK could not load. Check the network and reload the app.';
        renderAll();
        console.error('Firebase SDK unavailable; Firestore connection was not initialized.');
        return;
      }

      try {
        const app = firebase.apps.length ? firebase.app() : firebase.initializeApp(FIREBASE_CONFIG);
        state.firebase.auth = app.auth();
        state.firebase.db = app.firestore();
        state.firebase.googleProvider = new firebase.auth.GoogleAuthProvider();
        state.firebase.googleProvider.setCustomParameters({ prompt: 'select_account' });
        state.firebase.status = 'signed-out';
        state.firebase.statusMessage = 'Not signed in. Sign in with an authorized Google account to read Firestore.';
        state.firebase.auth.onAuthStateChanged(user => {
          state.firebase.user = user;
          if (!user) {
            state.firebase.loadId += 1;
            state.firebase.clients = null;
            state.firebase.compliance = null;
            state.firebase.status = 'signed-out';
            state.firebase.statusMessage = 'Not signed in. Sign in with an authorized Google account to read Firestore.';
            state.sheetSync.loadId += 1;
            state.sheetSync.status = 'signed-out';
            state.sheetSync.statusMessage = 'Sign in to load Compliance Sheet records.';
            state.sheetSync.compliance = null;
            renderAll();
            return;
          }
          loadFirestoreCollections();
          loadComplianceSheet();
        }, error => {
          state.firebase.status = 'auth-error';
          state.firebase.statusMessage = `Firebase authentication error: ${error.message}`;
          console.error('Firebase authentication state failed', error);
          renderAll();
        });
      } catch (error) {
        state.firebase.status = 'initialization-error';
        state.firebase.statusMessage = `Firebase initialization failed: ${error.message}`;
        console.error('Firebase initialization failed', error);
      }
      renderAll();
    }

    async function loadFirestoreCollections() {
      const loadId = ++state.firebase.loadId;
      state.firebase.status = 'loading';
      state.firebase.statusMessage = `Signed in as ${state.firebase.user.email || 'Google user'}. Loading client and compliance records…`;
      renderFirebaseAuthStatus();

      const [clientsResult, complianceResult] = await Promise.allSettled([
        state.firebase.db.collection('clients').limit(500).get(),
        state.firebase.db.collection('compliance').limit(500).get()
      ]);
      if (loadId !== state.firebase.loadId || !state.firebase.user) return;

      const failures = [];
      if (clientsResult.status === 'fulfilled') {
        state.firebase.clients = clientsResult.value.docs.map(mapFirestoreClient);
      } else {
        state.firebase.clients = null;
        failures.push(`clients: ${clientsResult.reason.code || clientsResult.reason.message}`);
        console.error('Could not read the Firestore clients collection', clientsResult.reason);
      }

      if (complianceResult.status === 'fulfilled') {
        const clientsById = new Map((state.firebase.clients || []).map(client => [client.clientId, client]));
        state.firebase.compliance = complianceResult.value.docs.map(document =>
          mapFirestoreCompliance(document, clientsById)
        );
      } else {
        state.firebase.compliance = null;
        failures.push(`compliance: ${complianceResult.reason.code || complianceResult.reason.message}`);
        console.error('Could not read the Firestore compliance collection', complianceResult.reason);
      }

      if (failures.length) {
        state.firebase.status = 'read-error';
        state.firebase.statusMessage = `Firestore read issue — ${failures.join('; ')}. Check sign-in and Firestore rules.`;
      } else {
        state.firebase.status = 'connected';
        state.firebase.statusMessage = `Read-only snapshot loaded: ${state.firebase.clients.length} clients and ${state.firebase.compliance.length} compliance records (up to 500 per collection).`;
      }
      renderAll();
    }

    function refreshFirebaseData() {
      if (!state.firebase.user) {
        showToast('Sign in with Google before refreshing connected data');
        return;
      }
      loadFirestoreCollections();
      loadComplianceSheet();
    }

    async function toggleFirebaseGoogleAuth() {
      const { auth, googleProvider, user } = state.firebase;
      if (!auth || !googleProvider) {
        showToast('Firebase is not available; check the network and reload');
        return;
      }
      try {
        if (user) await auth.signOut();
        else await auth.signInWithPopup(googleProvider);
      } catch (error) {
        state.firebase.status = 'auth-error';
        state.firebase.statusMessage = `Google sign-in failed: ${error.message}`;
        console.error('Google sign-in failed', error);
        renderAll();
        showToast(`Google sign-in failed: ${error.code || 'check Firebase Auth settings'}`);
      }
    }
