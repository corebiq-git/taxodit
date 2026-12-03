function renderQuotes() {
      const listEl = document.getElementById('quotes-list');
      const search = (document.getElementById('quote-search')?.value || '').trim().toLowerCase();
      const quotes = state.quotes.filter(quote =>
        !search || quote.client.toLowerCase().includes(search) ||
        quote.service.toLowerCase().includes(search) || quote.id.toLowerCase().includes(search)
      );
      if (quotes.length === 0) {
        listEl.innerHTML = `
          <div class="bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[24px] p-8 text-center">
            <p class="text-sm font-medium">${state.quotes.length ? 'No matching quotes found' : 'No quotes generated yet'}</p>
          </div>
        `;
      } else {
        listEl.innerHTML = quotes.map(q => `
          <div class="bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[22px] p-4 space-y-3">
            <div class="flex items-start justify-between gap-2">
              <div>
                <div class="flex items-center gap-2">
                  <span class="font-mono-num text-[11px] text-[#444746] dark:text-[#c4c7c5]">${q.id}</span>
                  <span class="font-mono-num text-[11px] text-[#444746] dark:text-[#c4c7c5]">• ${q.date}</span>
                </div>
                <h3 class="font-display text-[16px] font-semibold text-[#1f1f1f] dark:text-[#e3e3e3] mt-0.5">${q.client}</h3>
                <p class="text-xs text-[#444746] dark:text-[#c4c7c5]">${q.service}</p>
              </div>
              <button onclick="toggleQuoteStatus('${q.id}')" title="Tap to toggle Paid/Pending" class="px-2.5 py-1 rounded-full text-[11px] font-semibold ${getStatusBadgeClasses(q.status)}">
                ${q.status}
              </button>
            </div>

            <div class="flex items-center justify-between px-3 py-2 rounded-xl bg-[#f0f4f9] dark:bg-[#131314]">
              <span class="font-mono-num text-xs text-[#1a73e8] dark:text-[#8ab4f8] truncate mr-2">${q.rzpLink}</span>
              <span class="font-mono-num text-sm font-bold text-[#1f1f1f] dark:text-[#e3e3e3] shrink-0">${formatINR(q.total)}</span>
            </div>

            <div class="flex items-center gap-2">
              <button onclick="copyTextToClipboard('${q.rzpLink}')" class="flex-1 py-2 rounded-full border border-[#747775] dark:border-[#8e918f] text-xs font-medium text-[#1f1f1f] dark:text-[#e3e3e3] hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition inline-flex items-center justify-center gap-1.5">
                <i data-lucide="copy" class="w-3.5 h-3.5"></i>
                <span>Copy Link</span>
              </button>
              <button onclick="shareQuoteWhatsApp('${q.id}')" class="flex-1 py-2 rounded-full bg-white dark:bg-[#1e1f20] hover:bg-gray-50 dark:hover:bg-white/5 border border-[#e0e3e7] dark:border-[#333537] text-[#1f1f1f] dark:text-[#e3e3e3] text-xs font-semibold active:scale-95 transition inline-flex items-center justify-center gap-1.5 shadow-sm">
                ${WHATSAPP_ICON_SVG}
                <span>WhatsApp</span>
              </button>
            </div>
          </div>
        `).join('');
      }
    }
