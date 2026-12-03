// 8. QUOTE BUILDER MODAL & RAZORPAY LINK GENERATOR
    // ------------------------------------------------------------------
    function openQuoteModal() {
      recalcQuoteTotal();
      document.getElementById('quote-modal-overlay').classList.remove('opacity-0', 'pointer-events-none');
      document.getElementById('quote-modal').classList.remove('translate-y-full');
    }

    function closeQuoteModal() {
      document.getElementById('quote-modal-overlay').classList.add('opacity-0', 'pointer-events-none');
      document.getElementById('quote-modal').classList.add('translate-y-full');
    }

    function recalcQuoteTotal() {
      const prof = Number(document.getElementById('q-prof-fee').value || 0);
      const govt = Number(document.getElementById('q-govt-fee').value || 0);
      const gstOn = document.getElementById('q-gst-toggle').checked;
      const gstAmt = gstOn ? Math.round(prof * 0.18) : 0;
      const total = prof + govt + gstAmt;

      document.getElementById('q-total-display').textContent = formatINR(total);
      document.getElementById('q-gst-breakdown').textContent = gstOn
        ? `Incl. ${formatINR(gstAmt)} (18% GST)`
        : 'GST exempt / not applied';
    }

    function handleSaveQuote(e) {
      e.preventDefault();
      const client = document.getElementById('q-client').value.trim();
      const phone = document.getElementById('q-phone').value.trim();
      const service = document.getElementById('q-service').value;
      const profFee = Number(document.getElementById('q-prof-fee').value || 0);
      const govtFee = Number(document.getElementById('q-govt-fee').value || 0);
      const gstApplied = document.getElementById('q-gst-toggle').checked;
      const gstAmount = gstApplied ? Math.round(profFee * 0.18) : 0;
      const total = profFee + govtFee + gstAmount;

      const randCode = Math.floor(1000 + Math.random() * 9000);
      const newQuote = {
        id: `QT-${randCode}`,
        client,
        phone,
        service,
        profFee,
        govtFee,
        gstApplied,
        gstAmount,
        total,
        status: 'Pending',
        date: getTodayFormatted(),
        rzpLink: `https://rzp.io/l/taxodit-qt${randCode}`
      };

      state.quotes.unshift(newQuote);
      saveState();
      closeQuoteModal();
      document.getElementById('quote-form').reset();
      document.getElementById('q-prof-fee').value = 3500;
      document.getElementById('q-govt-fee').value = 1500;
      document.getElementById('q-gst-toggle').checked = true;

      switchTab('quotes');
      showToast(`Quote ${newQuote.id} created!`);
    }

    function toggleQuoteStatus(quoteId) {
      const idx = state.quotes.findIndex(q => q.id === quoteId);
      if (idx !== -1) {
        state.quotes[idx].status = state.quotes[idx].status === 'Paid' ? 'Pending' : 'Paid';
        saveState();
        renderAll();
        showToast(`Quote marked as ${state.quotes[idx].status}`);
      }
    }

    // ------------------------------------------------------------------
