function renderIntegrationLinks() {
      const card = (title, description, configured, icon, key) => `
        <article class="bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[20px] p-4 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <i data-lucide="${icon}" class="w-5 h-5 text-[#1a73e8]"></i>
            <div><h2 class="text-sm font-semibold">${title}</h2><p class="text-xs text-[#444746] dark:text-[#c4c7c5]">${description}</p></div>
          </div>
          <button onclick="openConfiguredIntegration('${key}')" class="shrink-0 px-3 py-1.5 rounded-full border border-[#747775] dark:border-[#8e918f] text-xs font-medium">${configured ? 'Open' : 'Set up'}</button>
        </article>`;
      const sheetCard = (title, description, key) =>
        card(title, description, !!state.integrations[`${key}Url`], 'sheet', key);
      const driveCard = (title, description, key) =>
        card(title, description, !!state.integrations[`${key}Url`], 'folder-open', key);
      document.getElementById('dashboard-links').innerHTML = sheetCard(
        'Main sheet · module form reference', 'Reference data for module forms and dashboard', 'mainSheet'
      );
      document.getElementById('clients-links').innerHTML = [
        sheetCard('Clients sheet', 'Client directory source', 'clientsSheet'),
        driveCard('Client Drive folder', 'Client files and documents', 'clientFolder')
      ].join('');
      document.getElementById('compliance-links').innerHTML = [
        sheetCard('Compliance sheet', 'Compliance register and filing data', 'complianceSheet'),
        driveCard('Compliance Drive folder', 'Compliance working documents', 'complianceFolder')
      ].join('');
      document.getElementById('credential-sheet-link').innerHTML = sheetCard(
        'Credentials sheet', 'Verify Google access permissions before sharing', 'credentialsSheet'
      );
      document.getElementById('integration-status').innerHTML = [
        sheetCard('Main sheet · module form reference', 'Google Sheets link · no data sync', 'mainSheet'),
        sheetCard('Clients sheet', 'Google Sheets link · no data sync', 'clientsSheet'),
        sheetCard('Compliance sheet', 'Live read-only sync after authorized sign-in', 'complianceSheet'),
        sheetCard('Credentials sheet', 'Google Sheets link · verify permissions · no data sync', 'credentialsSheet'),
        driveCard('Client Drive folder', 'Google Drive folder link', 'clientFolder'),
        driveCard('Compliance Drive folder', 'Google Drive folder link', 'complianceFolder'),
        card('Firebase project', state.firebase.statusMessage, !!state.integrations.firebaseUrl, 'database', 'firebase')
      ].join('');
      renderFirebaseAuthStatus();
      if (window.lucide) lucide.createIcons();
    }

    function openConfiguredIntegration(key) {
      const integrations = {
        mainSheet: { url: state.integrations.mainSheetUrl, host: 'docs.google.com' },
        clientsSheet: { url: state.integrations.clientsSheetUrl, host: 'docs.google.com' },
        complianceSheet: { url: state.integrations.complianceSheetUrl, host: 'docs.google.com' },
        credentialsSheet: { url: state.integrations.credentialsSheetUrl, host: 'docs.google.com' },
        clientFolder: { url: state.integrations.clientFolderUrl, host: 'drive.google.com' },
        complianceFolder: { url: state.integrations.complianceFolderUrl, host: 'drive.google.com' },
        firebase: { url: state.integrations.firebaseUrl, host: 'console.firebase.google.com' }
      };
      const integration = integrations[key];
      if (!integration || !integration.url) {
        switchTab('settings');
        showToast('Add this integration link in Settings');
        return;
      }
      if (!isSecureGoogleUrl(integration.url, integration.host)) {
        showToast('Saved integration URL is invalid; update it in Settings');
        return;
      }
      window.open(integration.url, '_blank', 'noopener,noreferrer');
    }

    function saveIntegrationSettings(event) {
      event.preventDefault();
      const integrations = {
        mainSheetUrl: document.getElementById('setting-main-sheet-url').value.trim(),
        clientsSheetUrl: document.getElementById('setting-clients-sheet-url').value.trim(),
        complianceSheetUrl: document.getElementById('setting-compliance-sheet-url').value.trim(),
        credentialsSheetUrl: document.getElementById('setting-credentials-sheet-url').value.trim(),
        clientFolderUrl: document.getElementById('setting-client-folder-url').value.trim(),
        complianceFolderUrl: document.getElementById('setting-compliance-folder-url').value.trim(),
        firebaseUrl: document.getElementById('setting-firebase-url').value.trim()
      };
      const valid = [
        [integrations.mainSheetUrl, 'docs.google.com'],
        [integrations.clientsSheetUrl, 'docs.google.com'],
        [integrations.complianceSheetUrl, 'docs.google.com'],
        [integrations.credentialsSheetUrl, 'docs.google.com'],
        [integrations.clientFolderUrl, 'drive.google.com'],
        [integrations.complianceFolderUrl, 'drive.google.com'],
        [integrations.firebaseUrl, 'console.firebase.google.com']
      ].every(([url, host]) => !url || isSecureGoogleUrl(url, host));
      if (!valid) {
        showToast('Use secure Google Sheets, Drive, and Firebase Console URLs');
        return;
      }
      state.integrations = { ...integrations };
      if (!saveState()) return;
      renderIntegrationLinks();
      showToast('Integration links saved on this browser');
    }

    function loadIntegrationSettings() {
      document.getElementById('setting-main-sheet-url').value = state.integrations.mainSheetUrl || '';
      document.getElementById('setting-clients-sheet-url').value = state.integrations.clientsSheetUrl || '';
      document.getElementById('setting-compliance-sheet-url').value = state.integrations.complianceSheetUrl || '';
      document.getElementById('setting-credentials-sheet-url').value = state.integrations.credentialsSheetUrl || '';
      document.getElementById('setting-client-folder-url').value = state.integrations.clientFolderUrl || '';
      document.getElementById('setting-compliance-folder-url').value = state.integrations.complianceFolderUrl || '';
      document.getElementById('setting-firebase-url').value = state.integrations.firebaseUrl || '';
    }
