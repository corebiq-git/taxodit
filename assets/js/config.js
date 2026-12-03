// 1. INITIAL SEED DATA & MODULE DEFINITIONS
    // ------------------------------------------------------------------
    const WHATSAPP_ICON_SVG = `
      <svg class="w-4 h-4 text-[#25D366] shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12.03 2C6.5 2 2 6.49 2 12.02c0 1.77.46 3.5 1.34 5.02L2 22l5.1-1.33a9.97 9.97 0 0 0 4.93 1.3h.01c5.52 0 10.02-4.49 10.02-10.02C22.06 6.49 17.56 2 12.03 2zm5.82 14.18c-.24.68-1.41 1.31-1.95 1.39-.5.08-1.14.11-1.84-.11-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.28-5.06-4.48-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.37.79-.37.2 0 .4 0 .57.01.18.01.43-.07.67.51.25.6.84 2.06.92 2.21.07.15.12.32.02.52-.1.2-.15.32-.3.5-.15.17-.31.39-.44.52-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.03 1.12 1 2.07 1.31 2.37 1.46.3.15.47.12.64-.07.17-.2.74-.87.94-1.17.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.35.08.12.08.72-.16 1.4z"/>
      </svg>
    `;

    const MODULES_DATA = [
      {
        id: 'gst',
        name: 'GST & Indirect Tax',
        clients: 42,
        desc: 'Monthly GSTR-1/3B filings, annual GSTR-9 reconciliations, LUT, and GST notice replies.',
        icon: 'percent',
        bg: 'bg-[#e8f0fe] dark:bg-[#1a73e8]/20',
        color: 'text-[#1a73e8] dark:text-[#8ab4f8]',
        featured: true
      },
      {
        id: 'income-tax',
        name: 'Income Tax & Audit',
        clients: 38,
        desc: 'ITR-1 to ITR-7 filings, Section 44AB tax audits, TDS returns, and advance tax planning.',
        icon: 'landmark',
        bg: 'bg-[#e6f4ea] dark:bg-[#34a853]/20',
        color: 'text-[#188038] dark:text-[#81c995]',
        featured: true
      },
      {
        id: 'mca',
        name: 'Startup & MCA Filings',
        clients: 19,
        desc: 'Pvt Ltd & LLP incorporation, DIN KYC, AOC-4, MGT-7, and share allotment compliance.',
        icon: 'building-2',
        bg: 'bg-[#fef7e0] dark:bg-[#fbbc04]/20',
        color: 'text-[#b06000] dark:text-[#fdd663]',
        featured: true
      },
      {
        id: 'trademark',
        name: 'Trademark & Registrations',
        clients: 24,
        desc: 'TM-A brand filings, objection replies, Udyam MSME, FSSAI, and IEC export licenses.',
        icon: 'shield-check',
        bg: 'bg-[#fce8e6] dark:bg-[#ea4335]/20',
        color: 'text-[#c5221f] dark:text-[#f28b82]',
        featured: true
      },
      {
        id: 'compliance',
        name: 'Compliance & Global',
        clients: 15,
        desc: 'FEMA/RBI reporting, PF/ESIC payroll compliance, and NRI / cross-border tax structuring.',
        icon: 'globe',
        bg: 'bg-[#f3e8fd] dark:bg-[#a142f4]/20',
        color: 'text-[#7627bb] dark:text-[#d7aefb]',
        featured: true
      },
      {
        id: 'startup',
        name: 'Startup Advisory',
        clients: 14,
        desc: 'DPIIT Startup India recognition, pitch deck financials, and angel tax exemptions.',
        icon: 'rocket',
        bg: 'bg-[#e8f0fe] dark:bg-[#1a73e8]/20',
        color: 'text-[#1a73e8] dark:text-[#8ab4f8]',
        featured: false
      },
      {
        id: 'registrations',
        name: 'Business Registrations',
        clients: 29,
        desc: 'Partnership deed, Shop & Establishment, Professional Tax, and Digital Signature (DSC).',
        icon: 'file-badge',
        bg: 'bg-[#e6f4ea] dark:bg-[#34a853]/20',
        color: 'text-[#188038] dark:text-[#81c995]',
        featured: false
      },
      {
        id: 'consultation',
        name: 'Tax Consultation',
        clients: 31,
        desc: 'One-on-one CA advisory sessions for capital gains, business restructuring, and notices.',
        icon: 'message-square-text',
        bg: 'bg-[#fef7e0] dark:bg-[#fbbc04]/20',
        color: 'text-[#b06000] dark:text-[#fdd663]',
        featured: false
      },
      {
        id: 'global',
        name: 'Global Desk',
        clients: 9,
        desc: 'US LLC / Dubai Mainland setup, DTAA benefits, and international inward remittance.',
        icon: 'plane',
        bg: 'bg-[#fce8e6] dark:bg-[#ea4335]/20',
        color: 'text-[#c5221f] dark:text-[#f28b82]',
        featured: false
      }
    ];

    const LEGACY_DEMO_REQUEST_IDS = new Set([
      'TXD-2026-1041',
      'TXD-2026-1042',
      'TXD-2026-1043',
      'TXD-2026-1044',
      'TXD-2026-1045',
      'TXD-2026-1046'
    ]);

    const SEED_QUOTES = [
      {
        id: 'QT-8821',
        client: 'Dr. Arun Krishnan',
        phone: '919447188990',
        service: 'Income Tax Return (ITR-3/4)',
        profFee: 6500,
        govtFee: 830,
        gstApplied: true,
        gstAmount: 1170,
        total: 8500,
        status: 'Pending',
        date: '2026-Dec-02',
        rzpLink: 'https://rzp.io/l/taxodit-qt8821'
      },
      {
        id: 'QT-8819',
        client: 'Calicut Brews & Roasters',
        phone: '919745233445',
        service: 'Trademark Registration',
        profFee: 5000,
        govtFee: 5900,
        gstApplied: true,
        gstAmount: 900,
        total: 11800,
        status: 'Paid',
        date: '2026-Dec-01',
        rzpLink: 'https://rzp.io/l/taxodit-qt8819'
      },
      {
        id: 'QT-8815',
        client: 'Malabar Spice Exports Pvt Ltd',
        phone: '919847011223',
        service: 'GST Registration & Return',
        profFee: 12288,
        govtFee: 0,
        gstApplied: true,
        gstAmount: 2212,
        total: 14500,
        status: 'Paid',
        date: '2026-Nov-28',
        rzpLink: 'https://rzp.io/l/taxodit-qt8815'
      }
    ];

    const STATUS_LIST = ['All', 'Filed', 'Pending', 'Due', 'Upcoming', 'Paid', 'Not Paid', 'Working'];
    const DEFAULT_INTEGRATIONS = {
      mainSheetUrl: 'https://docs.google.com/spreadsheets/d/1sRbIZ1dx-4Neat36j8biKbci1qnxnB4rPGcEtDF7aaE/edit?usp=sharing',
      clientsSheetUrl: 'https://docs.google.com/spreadsheets/d/1yytNeAMVHI_PMHjBo599g0VTtSKckFnpS6Fqexce_XY/edit?usp=sharing',
      complianceSheetUrl: 'https://docs.google.com/spreadsheets/d/119vtJjtX5t_bhHfPrtX8EBjvvT6RL6Cykd-SsnJDHH4/edit?usp=sharing',
      credentialsSheetUrl: 'https://docs.google.com/spreadsheets/d/18HJb6-m7RoiuCvf8e5jOR1xQ5Huk1YBuB82vuIgPwiY/edit?usp=sharing',
      clientFolderUrl: 'https://drive.google.com/drive/folders/1w8oo1wGY_vkslhAfa7hLMeAXQ_9DRR9L?usp=drive_link',
      complianceFolderUrl: 'https://drive.google.com/drive/folders/1x8-fVpnJ9hg73eGDNQsApxWqiWXaaq7k?usp=drive_link',
      firebaseUrl: 'https://console.firebase.google.com/project/cmb-40001/overview'
    };


    // ------------------------------------------------------------------
