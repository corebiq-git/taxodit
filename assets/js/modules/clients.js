function escapeHtml(value) {
      return String(value).replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
      })[character]);
    }

    function getClientStatusLabel(client, isFirestore) {
      if (isFirestore) return client.status || 'Unknown';
      const requestStatuses = client.requests.map(request => request.status);
      if (requestStatuses.includes('In Progress')) return 'In Progress';
      if (requestStatuses.includes('New')) return 'New';
      if (requestStatuses.includes('Quoted')) return 'Quoted';
      if (requestStatuses.includes('Paid')) return 'Paid';
      if (client.requests.length && requestStatuses.every(status => status === 'Filed')) return 'Filed';
      if (client.quotes.some(quote => quote.status === 'Pending')) return 'Quote pending';
      if (client.quotes.length) return 'Quote only';
      return 'Active';
    }

    function renderClientCard(client, isFirestore = false) {
      const status = getClientStatusLabel(client, isFirestore);
      const phone = String(client.phone || '').replace(/\D/g, '');
      const requestCount = client.requests ? client.requests.length : 0;
      const quoteCount = client.quotes ? client.quotes.length : 0;
      const clientReference = isFirestore ? client.clientId : 'Client record';
      const details = isFirestore
        ? escapeHtml(client.email || 'Firestore client record')
        : `${requestCount} filing${requestCount === 1 ? '' : 's'} · ${quoteCount} quote${quoteCount === 1 ? '' : 's'}`;

      return `
        <article class="bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[22px] p-4">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="${isFirestore ? 'record-id' : 'text-[#444746] dark:text-[#c4c7c5]'} font-mono-num text-[11px]">${escapeHtml(clientReference)}</span>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getStatusBadgeClasses(status)}">${escapeHtml(status)}</span>
          </div>
          <h3 class="font-display text-[16px] font-semibold text-[#1f1f1f] dark:text-[#e3e3e3] leading-snug">${escapeHtml(client.name)}</h3>
          <p class="text-[13px] text-[#444746] dark:text-[#c4c7c5] mt-0.5">${details}</p>
          <div class="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-[#e0e3e7]/70 dark:border-[#333537]/70">
            <span class="font-mono-num text-xs text-[#444746] dark:text-[#c4c7c5] inline-flex items-center gap-1 min-w-0">
              <i data-lucide="phone" class="w-3.5 h-3.5 shrink-0"></i>
              <span class="truncate">${escapeHtml(client.phone || 'No phone on file')}</span>
            </span>
            <div class="flex items-center gap-1.5 shrink-0">
              ${phone
                ? `<a href="tel:${phone}" class="client-action-button" aria-label="Call ${escapeHtml(client.name)}" title="Call client"><i data-lucide="phone-call" class="w-4 h-4"></i></a>`
                : `<button type="button" class="client-action-button" aria-label="No phone number for ${escapeHtml(client.name)}" title="No phone number" disabled><i data-lucide="phone-call" class="w-4 h-4"></i></button>`}
              <button type="button" data-client-name="${escapeHtml(client.name)}" data-phone="${phone}" class="client-action-button client-action-whatsapp client-whatsapp-action" aria-label="WhatsApp ${escapeHtml(client.name)}" title="Message on WhatsApp" ${phone ? '' : 'disabled'}>
                ${WHATSAPP_ICON_SVG}
              </button>
              <button type="button" data-folder-url="${escapeHtml(client.folder || '')}" class="client-action-button client-folder-action" aria-label="Open ${escapeHtml(client.name)} Drive folder" title="Open client folder">
                <i data-lucide="folder-open" class="w-4 h-4"></i>
              </button>
              <button type="button" data-client-name="${escapeHtml(client.name)}" data-has-filings="${requestCount > 0}" data-firestore="${isFirestore}" class="client-action-button client-activity-button" aria-label="${isFirestore ? 'View filings' : 'View client activity'} for ${escapeHtml(client.name)}" title="${isFirestore ? 'View filings' : 'View client activity'}">
                <i data-lucide="arrow-right" class="w-4 h-4"></i>
              </button>
            </div>
          </div>
        </article>`;
    }

    function bindClientCardActions(list) {
      list.querySelectorAll('.client-whatsapp-action').forEach(button => {
        button.addEventListener('click', () => {
          const clientName = button.dataset.clientName;
          openWhatsAppGeneral(`Hello ${clientName}, TAXODIT is reaching out regarding your client account.`, button.dataset.phone);
        });
      });
      list.querySelectorAll('.client-folder-action').forEach(button => {
        button.addEventListener('click', () => {
          const folderUrl = button.dataset.folderUrl;
          if (isSecureGoogleUrl(folderUrl, 'drive.google.com')) openDriveLink(folderUrl);
          else openConfiguredIntegration('clientFolder');
        });
      });
      list.querySelectorAll('.client-activity-button').forEach(button => {
        button.addEventListener('click', () => {
          if (button.dataset.firestore === 'true') {
            document.getElementById('request-search').value = button.dataset.clientName;
            state.statusFilter = 'All';
            state.moduleFilter = null;
            switchTab('compliance');
          } else {
            openClientActivity(button.dataset.clientName, button.dataset.hasFilings === 'true');
          }
        });
      });
      if (window.lucide) lucide.createIcons();
    }

    function renderClients() {
      const search = (document.getElementById('client-search')?.value || '').trim().toLowerCase();
      const list = document.getElementById('clients-list');
      const source = document.getElementById('clients-source-indicator');
      if (state.firebase.clients !== null) {
        source.textContent = 'Loaded from Firestore · read-only snapshot';
        const clients = state.firebase.clients.filter(client =>
          `${client.name} ${client.clientId} ${client.phone} ${client.email}`.toLowerCase().includes(search)
        );
        if (!clients.length) {
          list.innerHTML = '<div class="bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[24px] p-8 text-center text-sm">No Firestore clients match your search.</div>';
          return;
        }
        list.innerHTML = clients.map(client => renderClientCard(client, true)).join('');
        bindClientCardActions(list);
        return;
      }

      source.textContent = 'Showing this browser’s local sample records. Sign in to load Firestore clients.';
      const clientMap = new Map();
      const getClient = (name, phone) => {
        const key = name.trim().toLowerCase();
        if (!clientMap.has(key)) clientMap.set(key, { name, phone, folder: '', requests: [], quotes: [] });
        const client = clientMap.get(key);
        if (!client.phone && phone) client.phone = phone;
        return client;
      };
      state.requests.forEach(request => {
        const client = getClient(request.client, request.phone);
        client.requests.push(request);
      });
      state.quotes.forEach(quote => {
        getClient(quote.client, quote.phone).quotes.push(quote);
      });
      const clients = [...clientMap.values()].filter(client => client.name.toLowerCase().includes(search));

      if (!clients.length) {
        list.innerHTML = '<div class="bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[24px] p-8 text-center text-sm">No clients match your search.</div>';
        return;
      }

      list.innerHTML = clients.map(client => renderClientCard(client)).join('');
      bindClientCardActions(list);
    }

    function openClientActivity(clientName, hasFilings) {
      if (hasFilings) {
        document.getElementById('request-search').value = clientName;
        state.statusFilter = 'All';
        state.moduleFilter = null;
        switchTab('compliance');
        return;
      }
      document.getElementById('quote-search').value = clientName;
      switchTab('quotes');
    }
