// 3. UTILITIES (INR FORMATTING, DATE, CLIPBOARD, TOAST, WHATSAPP)
    // ------------------------------------------------------------------
    function formatINR(num) {
      return '₹' + Number(num || 0).toLocaleString('en-IN');
    }

    function getTodayFormatted() {
      const months = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const d = new Date();
      const yyyy = d.getFullYear();
      const mmm = months[d.getMonth()];
      const dd = String(d.getDate()).padStart(2, '0');
      return `${yyyy}-${mmm}-${dd}`;
    }

    function showToast(msg) {
      const toast = document.getElementById('toast');
      toast.textContent = msg;
      toast.classList.remove('opacity-0', 'translate-y-2');
      toast.classList.add('opacity-100', 'translate-y-0');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => {
        toast.classList.remove('opacity-100', 'translate-y-0');
        toast.classList.add('opacity-0', 'translate-y-2');
      }, 2400);
    }

    function copyTextToClipboard(text) {
      try {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('Copied to clipboard');
      } catch (e) {
        showToast('Copy failed');
      }
    }

    function openDriveLink(url) {
      if (!url) {
        showToast('No Drive link attached');
        return;
      }
      if (!isSecureGoogleUrl(url, 'drive.google.com')) {
        showToast('Enter a valid Google Drive URL in Settings');
        return;
      }
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    function isSecureGoogleUrl(value, hostname) {
      try {
        const parsed = new URL(value);
        return parsed.protocol === 'https:' && parsed.hostname === hostname;
      } catch (error) {
        return false;
      }
    }

    function openWhatsAppGeneral(text, phone = '') {
      const cleanPhone = (phone || '').replace(/\D/g, '');
      const url = cleanPhone
        ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(text)}`
        : `https://wa.me/?text=${encodeURIComponent(text)}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }

    function shareQuoteWhatsApp(quoteId) {
      const q = state.quotes.find(item => item.id === quoteId);
      if (!q) return;
      const msg = `Hello ${q.client}, here is your TAXODIT compliance quote (${q.id}) for ${q.service}.\nTotal Payable: ${formatINR(q.total)}\nPay securely via Razorpay: ${q.rzpLink}`;
      openWhatsAppGeneral(msg, q.phone);
    }

    function shareRequestWhatsApp(reqId) {
      const r = state.requests.find(item => item.id === reqId);
      if (!r) return;
      const msg = `Hello ${r.client}, update from TAXODIT regarding ${r.service} (${r.id}): Current status is "${r.status}". Due date: ${r.dueDate}.`;
      openWhatsAppGeneral(msg, r.phone);
    }

    function openRequestDrive(reqId) {
      const r = state.requests.find(item => item.id === reqId);
      if (!r) return;
      openDriveLink(r.driveUrl);
    }

    // ------------------------------------------------------------------
