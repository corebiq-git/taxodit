function renderAllModules() {
      const listEl = document.getElementById('all-modules-list');
      listEl.innerHTML = MODULES_DATA.map(m => {
        const count = state.requests.filter(r => r.module === m.id).length;
        return `
          <div class="bg-white dark:bg-[#1e1f20] border border-[#e0e3e7] dark:border-[#333537] rounded-[24px] p-5">
            <div class="flex items-start justify-between gap-3 mb-2.5">
              <div class="flex items-center gap-3">
                <div class="w-11 h-11 rounded-full ${m.bg} ${m.color} flex items-center justify-center shrink-0">
                  <i data-lucide="${m.icon}" class="w-5 h-5"></i>
                </div>
                <div>
                  <h3 class="font-display text-[17px] font-medium text-[#1f1f1f] dark:text-[#e3e3e3]">${m.name}</h3>
                  <p class="text-xs text-[#444746] dark:text-[#c4c7c5]">${m.clients} clients • ${count} active request${count === 1 ? '' : 's'}</p>
                </div>
              </div>
            </div>
            <p class="text-[13px] text-[#444746] dark:text-[#c4c7c5] leading-relaxed mb-4">${m.desc}</p>
            <button onclick="filterByModule('${m.id}')" class="px-5 py-2 rounded-full border border-[#747775] dark:border-[#8e918f] text-[#1f1f1f] dark:text-[#e3e3e3] text-xs font-medium hover:bg-black/5 dark:hover:bg-white/10 active:scale-95 transition inline-flex items-center gap-1.5">
              <span>View Requests</span>
              <i data-lucide="arrow-right" class="w-3.5 h-3.5"></i>
            </button>
          </div>
        `;
      }).join('');
    }
