function getStatusBadgeClasses(status) {
      switch (String(status).toLowerCase()) {
        case 'new': return 'bg-[#e8f0fe] text-[#1967d2] dark:bg-[#1a73e8]/20 dark:text-[#8ab4f8]';
        case 'quoted':
        case 'pending':
        case 'awaiting document':
        case 'not paid':
        case 'quote pending':
        case 'quote only':
        case 'on hold': return 'bg-[#fef7e0] text-[#b06000] dark:bg-[#fbbc04]/20 dark:text-[#fdd663]';
        case 'paid':
        case 'completed':
        case 'active':
        case 'current': return 'bg-[#e6f4ea] text-[#137333] dark:bg-[#34a853]/20 dark:text-[#81c995]';
        case 'in progress':
        case 'ongoing':
        case 'processing': return 'bg-[#f3e8fd] text-[#7627bb] dark:bg-[#a142f4]/20 dark:text-[#d7aefb]';
        case 'filed':
        case 'complete':
        case 'inactive':
        case 'closed': return 'bg-[#e0e3e7] text-[#1f1f1f] dark:bg-[#333537] dark:text-[#e3e3e3]';
        default: return 'bg-gray-100 text-gray-700';
      }
    }

    function parseComplianceDueDate(value) {
      if (!value) return null;
      const text = String(value).trim();
      let date;
      let match = text.match(/^(\d{4})-(\d{2})-(\d{2})/);

      if (match) {
        const year = Number(match[1]);
        const month = Number(match[2]) - 1;
        const day = Number(match[3]);
        date = new Date(year, month, day);
        if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null;
      } else {
        match = text.match(/^(\d{4})-([A-Za-z]{3})-(\d{1,2})$/);
        if (match) {
          const month = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].indexOf(match[2].toLowerCase());
          if (month < 0) return null;
          const year = Number(match[1]);
          const day = Number(match[3]);
          date = new Date(year, month, day);
          if (date.getFullYear() !== year || date.getMonth() !== month || date.getDate() !== day) return null;
        } else {
          const parsed = new Date(text);
          if (!Number.isFinite(parsed.getTime())) return null;
          date = new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
        }
      }

      return date;
    }

    function getComplianceDueMeta(dueDate, status) {
      const statusValue = String(status || '').toLowerCase();
      const isComplete = ['filed', 'complete', 'completed', 'closed', 'cancelled'].includes(statusValue);
      const date = parseComplianceDueDate(dueDate);
      if (!date) {
        return {
          daysRemaining: null,
          tone: isComplete ? 'complete' : 'neutral',
          label: isComplete ? 'Filed' : '',
          isComplete
        };
      }
      const today = new Date();
      const todayStamp = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
      const dueStamp = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
      const daysRemaining = Math.round((dueStamp - todayStamp) / 86400000);

      if (isComplete) return { daysRemaining, tone: 'complete', label: 'Filed', isComplete: true };
      if (daysRemaining < 0) return { daysRemaining, tone: 'overdue', label: `Overdue ${Math.abs(daysRemaining)}d`, isComplete: false };
      if (daysRemaining === 0) return { daysRemaining, tone: 'urgent', label: 'Due today', isComplete: false };
      if (daysRemaining <= 3) return { daysRemaining, tone: 'urgent', label: `Due in ${daysRemaining}d`, isComplete: false };
      if (daysRemaining <= 7) return { daysRemaining, tone: 'soon', label: `Due in ${daysRemaining}d`, isComplete: false };
      return { daysRemaining, tone: 'upcoming', label: `Upcoming · ${daysRemaining}d`, isComplete: false };
    }

    function matchesComplianceFilter(record) {
      const status = String(record.status || '').trim().toLowerCase();
      const paymentStatus = String(record.paymentStatus || '').trim().toLowerCase();
      const due = getComplianceDueMeta(record.dueDate, record.status);

      switch (state.statusFilter) {
        case 'Filed':
          return ['filed', 'complete', 'completed', 'closed'].includes(status);
        case 'Pending':
          return ['awaiting document', 'pending', 'new', 'quoted', 'quote pending'].includes(status);
        case 'Due':
          return !due.isComplete && due.daysRemaining !== null && due.daysRemaining <= 3;
        case 'Upcoming':
          return !due.isComplete && due.daysRemaining !== null && due.daysRemaining > 3;
        case 'Paid':
          return paymentStatus === 'paid' || (!paymentStatus && status === 'paid');
        case 'Not Paid':
          return paymentStatus === 'not paid';
        case 'Working':
          return ['ongoing', 'in progress', 'processing'].includes(status);
        default:
          return true;
      }
    }

    function renderComplianceAlerts() {
      const container = document.getElementById('compliance-alerts');
      if (!container) return;

      const records = [
        ...state.requests,
        ...(state.firebase.compliance || []),
        ...(state.sheetSync.compliance || [])
      ];
      if (!records.length) {
        container.innerHTML = '';
        container.classList.add('hidden');
        return;
      }

      const datedRecords = records
        .map(record => ({ record, due: getComplianceDueMeta(record.dueDate, record.status) }))
        .filter(item => item.due.daysRemaining !== null && !item.due.isComplete);
      if (!datedRecords.length) {
        container.innerHTML = `
          <p class="compliance-alert-note">
            <i data-lucide="calendar-clock" aria-hidden="true"></i>
            No active due dates are available for alerts.
          </p>
        `;
        container.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
        return;
      }

      const overdue = datedRecords.filter(item => item.due.daysRemaining < 0).length;
      const upcoming = datedRecords.filter(item => item.due.daysRemaining >= 0 && item.due.daysRemaining <= 7).length;
      container.innerHTML = `
        <div class="compliance-alert-grid">
          <article class="compliance-alert-card ${overdue ? 'compliance-alert--overdue' : 'compliance-alert--clear'}">
            <div class="compliance-alert-title">
              <i data-lucide="${overdue ? 'triangle-alert' : 'circle-check'}" aria-hidden="true"></i>
              <span>${overdue ? 'Overdue filings' : 'No overdue filings'}</span>
            </div>
            <strong>${overdue}</strong>
            <p>${overdue === 1 ? 'Needs attention' : 'Past due'}</p>
          </article>
          <article class="compliance-alert-card ${upcoming ? 'compliance-alert--upcoming' : 'compliance-alert--clear'}">
            <div class="compliance-alert-title">
              <i data-lucide="calendar-clock" aria-hidden="true"></i>
              <span>${upcoming ? 'Due in 7 days' : 'No near-term due dates'}</span>
            </div>
            <strong>${upcoming}</strong>
            <p>${upcoming === 1 ? 'Upcoming filing' : 'Upcoming filings'}</p>
          </article>
        </div>
      `;
      container.classList.remove('hidden');
      if (window.lucide) lucide.createIcons();
    }


    function renderReadOnlyComplianceRecords(sectionId, listId, records, isVisible, emptyMessage) {
      const section = document.getElementById(sectionId);
      const list = document.getElementById(listId);
      const search = (document.getElementById('request-search')?.value || '').trim().toLowerCase();
      section.classList.toggle('hidden', !isVisible);
      if (!isVisible || records === null) {
        list.innerHTML = '';
        return;
      }
      const filtered = records.filter(record =>
        matchesComplianceFilter(record) &&
        (!search || `${record.id} ${record.client} ${record.service} ${record.status} ${record.paymentStatus || ''}`.toLowerCase().includes(search))
      );
      if (!filtered.length) {
        const message = records.length ? 'No matching records.' : emptyMessage;
        list.innerHTML = `<div class="bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[20px] p-4 text-sm">${message}</div>`;
        return;
      }
      list.innerHTML = filtered.map(record => {
        const due = getComplianceDueMeta(record.dueDate, record.status);
        return `
        <article class="compliance-filing-card bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[22px] p-4">
          <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-1.5">
            <span class="record-id font-mono-num text-[11px]">${escapeHtml(record.id)}</span>
            <div class="flex flex-wrap items-center justify-end gap-1">
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getStatusBadgeClasses(record.status)}">${escapeHtml(record.status)}</span>
              ${record.paymentStatus ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getStatusBadgeClasses(record.paymentStatus)}">${escapeHtml(record.paymentStatus)}</span>` : ''}
            </div>
          </div>
          <h3 class="font-display text-[16px] font-semibold text-[#1f1f1f] dark:text-[#e3e3e3] leading-snug">${escapeHtml(record.client)}</h3>
          <p class="text-[13px] text-[#444746] dark:text-[#c4c7c5] mt-0.5">${escapeHtml(record.service)}</p>
          <div class="compliance-card-footer mt-3 pt-2.5 border-t border-[#e0e3e7]/70 dark:border-[#333537]/70">
            <div class="compliance-due-group">
              <span class="compliance-due-date compliance-due--${due.tone}">
              <i data-lucide="calendar" class="w-3.5 h-3.5" aria-hidden="true"></i>
                ${escapeHtml(record.dueDate || 'Due date not set')}
              </span>
              ${due.label ? `<span class="compliance-due-alert compliance-due--${due.tone}">${due.label}</span>` : ''}
            </div>
            <span class="compliance-fee font-mono-num text-sm font-semibold text-[#1f1f1f] dark:text-[#e3e3e3]" aria-label="Compliance fee">${record.amount === null ? 'Fee not set' : formatINR(record.amount)}</span>
          </div>
        </article>
      `;
      }).join('');
    }

    function renderFirebaseCompliance() {
      const records = state.firebase.compliance;
      renderReadOnlyComplianceRecords(
        'firebase-compliance-section',
        'firebase-compliance-list',
        records,
        records !== null,
        'No Firestore compliance records were returned.'
      );
    }

    function renderSheetCompliance() {
      const sync = state.sheetSync;
      const status = document.getElementById('sheet-sync-status');
      if (status) status.textContent = sync.statusMessage;
      renderReadOnlyComplianceRecords(
        'sheet-compliance-section',
        'sheet-compliance-list',
        sync.compliance,
        sync.status !== 'signed-out' && sync.status !== 'idle',
        'No compliance rows were found in Sheet1.'
      );
    }


    function renderStatusChips() {
      const container = document.getElementById('status-filter-chips');
      container.innerHTML = STATUS_LIST.map(st => {
        const active = state.statusFilter === st;
        return `
          <button onclick="setStatusFilter('${st}')" class="px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition ${
            active
              ? 'bg-[#1a73e8] text-white shadow-sm'
              : 'bg-white dark:bg-[#1e1f20] text-[#444746] dark:text-[#c4c7c5] border border-[#e0e3e7] dark:border-[#333537]'
          }">
            ${st}
          </button>
        `;
      }).join('');
    }

    function setStatusFilter(status) {
      state.statusFilter = status;
      renderStatusChips();
      renderRequests();
    }

    function filterByModule(moduleId) {
      state.moduleFilter = moduleId;
      switchTab('requests');
    }

    function clearModuleFilter() {
      state.moduleFilter = null;
      renderRequests();
    }

    function renderRequests() {
      const searchVal = (document.getElementById('request-search')?.value || '').toLowerCase().trim();
      const clearBtn = document.getElementById('btn-clear-module-filter');
      const filterLabel = document.getElementById('active-module-filter-label');

      if (state.moduleFilter) {
        const mod = MODULES_DATA.find(m => m.id === state.moduleFilter);
        clearBtn.classList.remove('hidden');
        clearBtn.classList.add('inline-flex');
        filterLabel.textContent = mod ? mod.name : state.moduleFilter;
      } else {
        clearBtn.classList.add('hidden');
        clearBtn.classList.remove('inline-flex');
      }

      const filtered = state.requests.filter(r => {
        const matchStatus = matchesComplianceFilter(r);
        const matchModule = !state.moduleFilter || r.module === state.moduleFilter;
        const matchSearch = !searchVal ||
          r.client.toLowerCase().includes(searchVal) ||
          r.service.toLowerCase().includes(searchVal) ||
          r.id.toLowerCase().includes(searchVal);
        return matchStatus && matchModule && matchSearch;
      });

      const listEl = document.getElementById('requests-list');
      const hasRemoteRecords = (state.firebase.compliance || []).length || (state.sheetSync.compliance || []).length;
      if (filtered.length === 0 && !state.requests.length && hasRemoteRecords) {
        listEl.innerHTML = '';
      } else if (filtered.length === 0) {
        listEl.innerHTML = `
          <div class="bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[24px] p-8 text-center">
            <i data-lucide="folder-search" class="w-8 h-8 mx-auto text-[#444746] dark:text-[#c4c7c5] mb-2"></i>
            <p class="text-sm font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">${state.requests.length ? 'No matching requests found' : 'No compliance filings yet'}</p>
            <p class="text-xs text-[#444746] dark:text-[#c4c7c5] mt-1">${state.requests.length ? 'Try clearing filters or searching another term.' : 'Compliance records will appear here when connected.'}</p>
          </div>
        `;
      } else {
        listEl.innerHTML = filtered.map(r => {
          const due = getComplianceDueMeta(r.dueDate, r.status);
          return `
          <div onclick="openRequestModal('${r.id}')" class="compliance-filing-card bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[22px] p-4 active:scale-[0.99] transition cursor-pointer">
            <div class="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 mb-1.5">
              <span class="record-id font-mono-num text-[11px]">${r.id}</span>
              <div class="flex flex-wrap items-center justify-end gap-1">
                <span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getStatusBadgeClasses(r.status)}">${escapeHtml(r.status)}</span>
                ${r.paymentStatus ? `<span class="px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getStatusBadgeClasses(r.paymentStatus)}">${escapeHtml(r.paymentStatus)}</span>` : ''}
              </div>
            </div>
            <h3 class="font-display text-[16px] font-semibold text-[#1f1f1f] dark:text-[#e3e3e3] leading-snug">${r.client}</h3>
            <p class="text-[13px] text-[#444746] dark:text-[#c4c7c5] mt-0.5">${r.service}</p>
            <div class="compliance-card-footer mt-3 pt-2.5 border-t border-[#e0e3e7]/70 dark:border-[#333537]/70">
              <div class="compliance-due-group">
                <span class="compliance-due-date compliance-due--${due.tone}">
                <i data-lucide="calendar" class="w-3.5 h-3.5"></i>
                  ${r.dueDate || 'Due date not set'}
                </span>
                ${due.label ? `<span class="compliance-due-alert compliance-due--${due.tone}">${due.label}</span>` : ''}
              </div>
              <span class="compliance-fee font-mono-num text-sm font-semibold text-[#1f1f1f] dark:text-[#e3e3e3]" aria-label="Compliance fee">${formatINR(r.amount)}</span>
            </div>
          </div>
        `;
        }).join('');
      }
      renderFirebaseCompliance();
      renderSheetCompliance();
      renderComplianceAlerts();
      if (window.lucide) lucide.createIcons();
    }


    // 7. REQUEST DETAIL MODAL
    // ------------------------------------------------------------------
    function openRequestModal(reqId) {
      const r = state.requests.find(item => item.id === reqId);
      if (!r) return;

      const contentEl = document.getElementById('request-modal-content');
      const statusOptions = ['New', 'Quoted', 'Paid', 'In Progress', 'Filed'];

      contentEl.innerHTML = `
        <div class="flex items-start justify-between gap-2">
          <div>
            <span class="record-id font-mono-num text-xs">${r.id}</span>
            <h2 class="font-display text-xl font-semibold text-[#1f1f1f] dark:text-[#e3e3e3] mt-0.5">${r.client}</h2>
            <p class="text-sm text-[#444746] dark:text-[#c4c7c5]">${r.service}</p>
          </div>
          <button onclick="closeRequestModal()" class="w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/5 dark:hover:bg-white/10">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div class="p-3 rounded-2xl bg-[#f0f4f9] dark:bg-[#131314]">
            <div class="text-[11px] text-[#444746] dark:text-[#c4c7c5]">Fee Amount</div>
            <div class="font-mono-num text-base font-bold text-[#1f1f1f] dark:text-[#e3e3e3] mt-0.5">${formatINR(r.amount)}</div>
          </div>
          <div class="p-3 rounded-2xl bg-[#f0f4f9] dark:bg-[#131314]">
            <div class="text-[11px] text-[#444746] dark:text-[#c4c7c5]">Due Date</div>
            <div class="font-mono-num text-base font-semibold text-[#1f1f1f] dark:text-[#e3e3e3] mt-0.5">${r.dueDate}</div>
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-2">Update Filing Status</label>
          <div class="flex flex-wrap gap-2">
            ${statusOptions.map(st => `
              <button onclick="updateRequestStatus('${r.id}', '${st}')" class="px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                r.status === st
                  ? 'bg-[#1a73e8] text-white shadow-sm'
                  : 'bg-[#f0f4f9] dark:bg-[#131314] text-[#444746] dark:text-[#c4c7c5] border border-[#e0e3e7] dark:border-[#333537]'
              }">
                ${st}
              </button>
            `).join('')}
          </div>
        </div>

        <div>
          <label class="block text-xs font-medium text-[#444746] dark:text-[#c4c7c5] mb-1">Google Drive Folder Link</label>
          <div class="flex gap-2">
            <input id="modal-drive-input" type="url" value="${r.driveUrl || ''}" placeholder="https://drive.google.com/..." class="flex-1 px-3 py-2 rounded-xl bg-[#f0f4f9] dark:bg-[#131314] border border-[#e0e3e7] dark:border-[#333537] text-xs font-mono-num focus:outline-none focus:border-[#1a73e8]" />
            <button onclick="saveDriveUrl('${r.id}')" class="px-3.5 py-2 rounded-xl bg-[#1a73e8] text-white text-xs font-medium active:scale-95 transition">Save</button>
          </div>
        </div>

        <div class="p-3.5 rounded-2xl bg-[#f0f4f9] dark:bg-[#131314] text-xs text-[#444746] dark:text-[#c4c7c5] leading-relaxed">
          <div class="font-semibold text-[#1f1f1f] dark:text-[#e3e3e3] mb-1">Admin Notes</div>
          ${r.notes || 'No notes added.'}
        </div>

        <div class="flex gap-2.5 pt-2">
          <button onclick="openRequestDrive('${r.id}')" class="flex-1 py-3 rounded-full border border-[#747775] dark:border-[#8e918f] text-xs font-semibold inline-flex items-center justify-center gap-1.5">
            <i data-lucide="folder-open" class="w-4 h-4"></i>
            <span>Open Drive</span>
          </button>
          <button onclick="shareRequestWhatsApp('${r.id}')" class="flex-1 py-3 rounded-full bg-white dark:bg-[#1e1f20] hover:bg-gray-50 dark:hover:bg-white/5 border border-[#e0e3e7] dark:border-[#333537] text-[#1f1f1f] dark:text-[#e3e3e3] text-xs font-semibold active:scale-95 transition inline-flex items-center justify-center gap-1.5 shadow-sm">
            ${WHATSAPP_ICON_SVG}
            <span>WhatsApp Client</span>
          </button>
        </div>
      `;

      if (window.lucide) lucide.createIcons();
      document.getElementById('request-modal-overlay').classList.remove('opacity-0', 'pointer-events-none');
      document.getElementById('request-modal').classList.remove('translate-y-full');
    }

    function closeRequestModal() {
      document.getElementById('request-modal-overlay').classList.add('opacity-0', 'pointer-events-none');
      document.getElementById('request-modal').classList.add('translate-y-full');
    }

    function updateRequestStatus(reqId, newStatus) {
      const idx = state.requests.findIndex(r => r.id === reqId);
      if (idx !== -1) {
        state.requests[idx].status = newStatus;
        saveState();
        renderAll();
        openRequestModal(reqId);
        showToast(`Status updated to ${newStatus}`);
      }
    }

    function saveDriveUrl(reqId) {
      const val = document.getElementById('modal-drive-input').value.trim();
      const idx = state.requests.findIndex(r => r.id === reqId);
      if (idx !== -1) {
        state.requests[idx].driveUrl = val;
        saveState();
        showToast('Drive link saved');
      }
    }

    // ------------------------------------------------------------------
