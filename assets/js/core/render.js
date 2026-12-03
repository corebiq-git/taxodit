function renderAll() {
      renderDashboard();
      renderClients();
      renderStatusChips();
      renderRequests();
      renderQuotes();
      renderAllModules();
      renderIntegrationLinks();
      if (window.lucide) lucide.createIcons();
    }

    // ------------------------------------------------------------------
