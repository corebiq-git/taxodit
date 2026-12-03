function renderDashboard() {
      const pendingReqs = state.requests.filter(r => r.status !== 'Filed');
      const pipelineValue = pendingReqs.reduce((acc, r) => acc + Number(r.amount || 0), 0);
      const revenueCollected = state.quotes
        .filter(q => q.status === 'Paid')
        .reduce((acc, q) => acc + Number(q.total || 0), 0);
      const pendingQuotesCount = state.quotes.filter(q => q.status === 'Pending').length;
      const dueThisWeek = pendingReqs.length;

      document.getElementById('hero-pipeline-subtitle').innerHTML =
        `<span class="font-mono-num font-semibold">${pendingReqs.length}</span> active filings in queue worth <span class="font-mono-num font-semibold">${formatINR(pipelineValue)}</span>. Review documents &amp; update statuses.`;

      document.getElementById('kpi-active-filings').textContent = pendingReqs.length;
      document.getElementById('kpi-revenue').textContent = formatINR(revenueCollected);
      document.getElementById('kpi-pending-quotes').textContent = pendingQuotesCount;
      document.getElementById('kpi-due-week').textContent = dueThisWeek;

      const homeModulesEl = document.getElementById('home-modules-list');
      const featured = MODULES_DATA.filter(m => m.featured);
      homeModulesEl.innerHTML = featured.map(m => `
        <div class="bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[24px] p-5">
          <div class="flex items-start gap-3.5 mb-3">
            <div class="w-11 h-11 rounded-full ${m.bg} ${m.color} flex items-center justify-center shrink-0 mt-0.5">
              <i data-lucide="${m.icon}" class="w-5 h-5"></i>
            </div>
            <div>
              <h3 class="font-display text-[18px] font-medium text-[#1f1f1f] dark:text-[#e3e3e3] leading-snug">${m.name}</h3>
              <p class="text-[13px] font-medium text-[#444746] dark:text-[#c4c7c5] mt-0.5">${m.clients} active clients</p>
            </div>
          </div>
          <p class="text-[14px] text-[#444746] dark:text-[#c4c7c5] leading-relaxed mb-4">
            ${m.desc}
          </p>
          <button onclick="filterByModule('${m.id}')" class="px-5 py-2 rounded-full border border-[#747775] dark:border-[#8e918f] text-[#1f1f1f] dark:text-[#e3e3e3] text-[13px] font-medium hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition">
            Open Module
          </button>
        </div>
      `).join('');
    }
