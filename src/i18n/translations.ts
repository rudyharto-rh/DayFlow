import { EventCategory, FinanceMenuSection, ModuleId, NoteKind } from '../types/modules';
import { APP_NAME } from '../config/brand';

export type AppLang = 'id' | 'en';

export interface Translations {
  nav: {
    beranda: string;
    tugas: string;
    jadwal: string;
    catatan: string;
    lainnya: string;
    customizeBtn: string;
    addItemAria: string;
  };
  banner: {
    title: string;
    desc: string;
    cta: string;
    dismiss: string;
  };
  emptyHome: {
    title: string;
    desc: string;
    cta: string;
  };
  focus: {
    todayDate: string;
    eventsCount: (n: number) => string;
    greeting: (name: string) => string;
    summaryProgress: (done: number, total: number, pct: number) => string;
    nextEvent: (time: string, title: string) => string;
    openScheduleHint: string;
    progressLabel: string;
    timerTitle: string;
    viewSchedule: string;
    pause: string;
    start: string;
    resetAria: string;
    presetsLabel: string;
    breakLabel: string;
    sessionsDone: (n: number) => string;
    timerDoneTitle: string;
    muteAria: string;
    unmuteAria: string;
  };
  shortcuts: {
    title: string;
    customize: string;
    tasksFocus: string;
    calendar: string;
    notes: string;
    finance: string;
    routines: string;
    habits: string;
    links: string;
    modules: string;
  };
  homeCards: {
    agendaTitle: string;
    doneCount: (done: number, total: number) => string;
    manageTasks: string;
    upcomingTitle: string;
    upcomingSub: string;
    viewRoutines: (n: number) => string;
    tomorrow: string;
    daysLeft: (n: number) => string;
    habitsTitle: string;
    habitsSub: string;
    daysUnit: string;
    notesTitle: string;
    notesSub: string;
    openNotes: string;
    linksTitle: string;
    linksSub: string;
    emptyToday: string;
    emptyUpcoming: string;
    emptyHabits: string;
    emptyNotes: string;
    emptyLinks: string;
    allTodayDone: string;
    quickSearchPlaceholder: string;
  };
  calendar: {
    title: string;
    eventsScheduled: (monthYear: string, n: number) => string;
    dayMode: string;
    monthMode: string;
    all: string;
    categories: Record<EventCategory, string>;
    dayInitials: string[];
    prevMonthAria: string;
    nextMonthAria: string;
    today: string;
    todayLabel: string;
    allEventsTitle: (monthYear: string) => string;
    summaryCounts: (evCount: number, taskCount: number) => string;
    eventsFound: (n: number) => string;
    add: string;
    emptyDay: (dayLabel: string) => string;
    schedulePrompt: string;
    tasksDueOnDate: string;
    editEvent: string;
    deleteEvent: string;
    eventTitleLabel: string;
    eventCategoryLabel: string;
    startTimeLabel: string;
    endTimeLabel: string;
    locationLabel: string;
    dateLabel: string;
    saveChanges: string;
    cancel: string;
  };
  tasks: {
    title: string;
    counts: (active: number, done: number) => string;
    newTask: string;
    filters: {
      semua: string;
      hari_ini: string;
      rutin: string;
      selesai: string;
    };
    searchPlaceholder: string;
    today: string;
    priorityPrefix: string;
    priorityMap: Record<'tinggi' | 'sedang' | 'rendah', string>;
    empty: string;
    addNew: string;
    habitsTitle: string;
    habitsSub: string;
    streak: (days: number) => string;
    emptyHabits: string;
    editTaskAria: string;
    deleteTaskAria: string;
    editTaskTitle: string;
    taskNameLabel: string;
    projectLabel: string;
    dueDateLabel: string;
    dueTimeLabel: string;
    priorityLabel: string;
    routineLabel: string;
    routineIntervalPh: string;
    addHabitBtn: string;
    editHabitAria: string;
    deleteHabitAria: string;
    addHabitTitle: string;
    editHabitTitle: string;
    habitTitleLabel: string;
    habitTitlePh: string;
    habitTargetLabel: string;
    habitTargetPh: string;
    habitStreakLabel: string;
    habitProgressLabel: string;
    saveBtn: string;
    cancelBtn: string;
    sortLabel: string;
    sortOptions: {
      default: string;
      priority: string;
      date: string;
    };
    clearCompletedBtn: string;
  };
  notes: {
    title: string;
    savedCount: (n: number) => string;
    newNote: string;
    all: string;
    kinds: Record<NoteKind, string>;
    kindFull: Record<NoteKind, string>;
    searchPlaceholder: string;
    untitled: string;
    emptyCategory: string;
    pinned: string;
    pin: string;
    titlePlaceholder: string;
    contentPlaceholder: string;
    selectOrCreate: string;
    createFirst: string;
    linksTitle: string;
    linksSub: string;
    addLink: string;
    openLink: string;
    justNow: string;
    templateMeetingBtn: string;
    templateReflectionBtn: string;
    meetingTemplateBody: string;
    reflectionTemplateBody: string;
    editLinkTitle: string;
    editLinkAria: string;
    deleteLinkAria: string;
    emptyLinks: string;
    linkTitleLabel: string;
    linkUrlLabel: string;
    linkFolderLabel: string;
    linkDescLabel: string;
    saveLinkBtn: string;
    cancelBtn: string;
  };
  finance: {
    balanceSheetTitle: (dateLabel: string) => string;
    netWorth: string;
    netWorthSub: string;
    assetsLabel: string;
    assetsOwned: string;
    debtLabel: string;
    debtOwed: string;
    assetsByOwner: string;
    vsLastMonth: (prevMonth: string) => string;
    viewFullSheet: string;
    menuTitle: string;
    customize: string;
    menuLabels: Record<Exclude<FinanceMenuSection, 'ringkasan'>, string>;
    workspaceTitle: string;
    backHome: string;
    walletsLabel: string;
    assetsShort: string;
    show: string;
    hide: string;
    recordTx: string;
    sectionTabs: Record<FinanceMenuSection, string>;
    netWorthSummarySub: string;
    incomeMonth: string;
    incomeSub: string;
    expenseMonth: string;
    expenseSub: string;
    routineTxTitle: string;
    recentTxTitle: string;
    recordsCount: (n: number) => string;
    budgetsTitle: string;
    usedOf: (used: string, limit: string) => string;
    goalsTitle: string;
    targetPrefix: string;
    collected: (saved: string, target: string, pct: number) => string;
    walletsTitle: string;
    ownerPrefix: string;
    assetsTitle: string;
    debtsTitle: string;
    debtPayable: string;
    debtReceivable: string;
    duePrefix: string;
    settled: string;
    markSettled: string;
    openingBalanceBtn: string;
    openingBalanceTitle: string;
    openingBalanceSub: string;
    walletNameLabel: string;
    walletNamePh: string;
    ownerLabel: string;
    ownerPh: string;
    initialBalanceLabel: string;
    saveBalanceBtn: string;
    addWalletBtn: string;
    editBalanceBtn: string;
    deleteWalletBtn: string;
    transferBtn: string;
    transferTitle: string;
    transferSub: string;
    fromWalletLabel: string;
    toWalletLabel: string;
    transferAmountLabel: string;
    transferSameWalletErr: string;
    transferInsufficientErr: string;
    transferInvalidAmountErr: string;
    needTwoWalletsHint: string;
    editTxTitle: string;
    txDescLabel: string;
    txTypeLabel: string;
    txAmountLabel: string;
    txCategoryLabel: string;
    txWalletLabel: string;
    txDateLabel: string;
    txRoutineLabel: string;
    addBudgetBtn: string;
    addBudgetTitle: string;
    editBudgetTitle: string;
    budgetNameLabel: string;
    budgetNamePh: string;
    budgetLimitLabel: string;
    budgetSpentLabel: string;
    addGoalBtn: string;
    addGoalTitle: string;
    editGoalTitle: string;
    goalNameLabel: string;
    goalNamePh: string;
    goalTargetLabel: string;
    goalSavedLabel: string;
    goalDeadlineLabel: string;
    customDepositBtn: string;
    depositAmountLabel: string;
    depositTitle: string;
    addAssetBtn: string;
    addAssetTitle: string;
    editAssetTitle: string;
    assetNameLabel: string;
    assetNamePh: string;
    assetKindLabel: string;
    assetKindPh: string;
    assetValueLabel: string;
    addDebtBtn: string;
    addDebtTitle: string;
    editDebtTitle: string;
    debtTitleLabel: string;
    debtTitlePh: string;
    debtAmountLabel: string;
    debtKindLabel: string;
    debtPayableOption: string;
    debtReceivableOption: string;
    debtDueLabel: string;
    editBtn: string;
    deleteBtn: string;
    saveBtn: string;
    cancelBtn: string;
    emptyWallets: string;
    emptyTx: string;
    emptyBudgets: string;
    emptyGoals: string;
    emptyAssets: string;
    emptyDebts: string;
    txSearchPh: string;
    txTypeAll: string;
    txTypeIn: string;
    txTypeOut: string;
    allWalletsOption: string;
    clearFilters: string;
    exportCsvBtn: string;
    filteredInLabel: string;
    filteredOutLabel: string;
    dashboard: {
      cashflowChartTitle: string;
      cashflowChartSub: string;
      modeCashflow: string;
      modeNetWorth: string;
      legendIncome: string;
      legendExpense: string;
      legendSurplus: string;
      selectedMonthLabel: (monthYear: string) => string;
      surplusLabel: string;
      deficitLabel: string;
      momChangeLabel: string;
      allocationTitle: string;
      allocationSub: string;
      modeExpenses: string;
      modeAssets: string;
      totalLabel: string;
      emptyAllocation: string;
      kpiSavingsRate: string;
      kpiSavingsHealthy: string;
      kpiSavingsTight: string;
      kpiNetCashflow: string;
      kpiNetCashflowSub: string;
      kpiNetWorthGrowth: string;
      kpiGrowthSub: string;
      kpiDebtRatio: string;
      kpiDebtFree: string;
      kpiDebtSafe: string;
      kpiDebtWatch: string;
      reportTitle: string;
      reportSub: string;
      budgetStatusSafe: string;
      budgetStatusNear: string;
      budgetStatusOver: string;
      insightTopExpense: (category: string, pct: number) => string;
      insightSavingsPace: (rate: number, surplus: string) => string;
      insightGoalProgress: (title: string, pct: number) => string;
      liquidWalletGroup: string;
      otherCategory: string;
    };
  };
  customizer: {
    title: string;
    activeSummary: (active: number, total: number) => string;
    tabCustomize: string;
    tabArchitecture: string;
    light: string;
    dark: string;
    presetsHeading: string;
    presetsSub: string;
    modulesCount: (n: number) => string;
    visibilityHeading: string;
    visibilitySub: string;
    compact: string;
    wide: string;
    resetDefault: string;
    done: string;
    archTitle: string;
    archDesc: string;
    archLayers: Array<{ title: string; desc: string }>;
    moduleMeta: Record<ModuleId, { title: string; description: string; category: string }>;
    presetMeta: Record<string, { name: string; audience: string; summary: string }>;
  };
  quickCapture: {
    title: string;
    tabs: {
      tugas: string;
      jadwal: string;
      catatan: string;
      keuangan: string;
      tautan: string;
    };
    nameLabels: {
      tugas: string;
      jadwal: string;
      catatan: string;
      keuangan: string;
      tautan: string;
    };
    placeholders: {
      tugas: string;
      jadwal: string;
      catatan: string;
      keuangan: string;
      tautan: string;
    };
    txType: string;
    expense: string;
    income: string;
    amount: string;
    wallet: string;
    category: string;
    date: string;
    time: string;
    project: string;
    priority: string;
    priorityOptions: Record<'tinggi' | 'sedang' | 'rendah', string>;
    makeRoutine: string;
    location: string;
    noteKind: string;
    folder: string;
    noteBody: string;
    urlLabel: string;
    shortDesc: string;
    linkFolderPh: string;
    categoryChipsExpense: string[];
    categoryChipsIncome: string[];
    cancel: string;
    save: string;
  };
  settings: {
    usernameLabel: string;
    onboardingBtnTitle: string;
    onboardingBtnSub: string;
    share: {
      title: string;
      sub: string;
      shareAppBtn: string;
      copyInviteBtn: string;
      copyProgressBtn: string;
      inviteText: (url: string) => string;
      progressText: (name: string, done: number, total: number, streak: number, url: string) => string;
      copiedToast: string;
      sharedToast: string;
      shareFailed: string;
    };
    financeShortcutTitle: string;
    financeShortcutSub: string;
    languageTitle: string;
    languageSub: string;
    themeTitle: string;
    themeSub: string;
    light: string;
    dark: string;
    modulesTitle: string;
    modulesSub: (count: number, preset: string) => string;
    presetCustom: string;
    quickPresetTitle: string;
    quickPresetSub: string;
    securityTitle: string;
    securityActive: string;
    securityInactive: string;
    lockNow: string;
    currentPassword: string;
    currentPasswordPh: string;
    newPassword: string;
    createPassword: string;
    passwordPh: string;
    confirmPassword: string;
    confirmPasswordPh: string;
    updatePassword: string;
    enablePassword: string;
    disableLock: string;
    biometricTitle: string;
    biometricSupported: string;
    biometricUnsupported: string;
    biometricActive: string;
    biometricRegister: string;
    resetTitle: string;
    resetSub: string;
    feedback: {
      minLen: string;
      mismatch: string;
      wrongOld: string;
      saved: string;
      needCurrentToDisable: string;
      wrongCurrent: string;
      disabled: string;
      needPasswordFirst: string;
      bioDisabled: string;
      bioSuccess: string;
      bioFail: string;
    };
    syncBackup: {
      sectionTitle: string;
      sectionSub: string;
      connectedAs: (email: string) => string;
      reauthHint: (email: string) => string;
      notConnected: string;
      signInGoogle: string;
      signOutGoogle: string;
      backupToDrive: string;
      restoreFromDrive: string;
      refreshDrive: string;
      driveFound: (date: string) => string;
      driveNotFound: string;
      localTitle: string;
      localSub: string;
      exportJson: string;
      importJson: string;
      confirmTitle: string;
      confirmDriveOverwrite: (fileName: string, lastModified: string) => string;
      confirmDriveRestore: (date: string, tasks: number, notes: number, txs: number) => string;
      confirmLocalImport: (date: string, tasks: number, notes: number, txs: number) => string;
      confirmResetStep1Title: string;
      confirmResetStep1: string;
      confirmResetStep1Yes: string;
      confirmResetStep2Title: string;
      confirmResetStep2: string;
      confirmResetStep2Yes: string;
      confirmBtn: string;
      cancelBtn: string;
      statusResetDone: string;
      statusExported: string;
      statusImported: string;
      statusDriveSaved: string;
      statusDriveRestored: string;
      statusSignedIn: (email: string) => string;
      statusSignedOut: string;
      errInvalidFile: string;
      errAuthFailed: string;
      errDriveAction: string;
      errNoDriveBackup: string;
      errSessionExpired: string;
    };
  };
  lockScreen: {
    title: string;
    subtitle: (name: string) => string;
    passwordLabel: string;
    passwordPh: string;
    unlockBtn: string;
    checking: string;
    waitSeconds: (s: number) => string;
    biometricBtn: string;
    tooManyAttempts: string;
    wrongPassword: string;
    bioFailed: string;
  };
  pwa: {
    offlineBanner: string;
    offlineSub: string;
    onlineLabel: string;
    offlineLabel: string;
    cacheReady: string;
    sectionTitle: string;
    sectionSub: string;
    installedBadge: string;
    installedDesc: string;
    installPromptTitle: string;
    installPromptDesc: string;
    installBtn: string;
    iosBtn: string;
    iosTitle: string;
    iosSteps: string[];
    androidGuideTitle: string;
    androidSteps: string[];
    webDesktopTitle: string;
    webDesktopDesc: string;
    apkNoteTitle: string;
    apkNoteDesc: string;
    homePromptTitle: string;
    homePromptDesc: string;
    homePromptBtn: string;
    closeBtn: string;
  };
  onboarding: {
    title: string;
    subtitle: string;
    stepNameLabel: string;
    stepNamePh: string;
    stepPresetLabel: string;
    stepDataLabel: string;
    dataDemoTitle: string;
    dataDemoSub: string;
    dataEmptyTitle: string;
    dataEmptySub: string;
    startBtn: string;
    skipBtn: string;
  };
  toasts: {
    taskCreated: string;
    eventCreated: string;
    noteCreated: string;
    txCreated: string;
    linkCreated: string;
    updated: string;
    deleted: string;
    transferDone: string;
    onboardingDone: string;
    presetApplied: string;
    csvExported: string;
    clearedCompleted: string;
  };
  globalSearch: {
    title: string;
    placeholder: string;
    emptyQuery: string;
    noResults: string;
    sections: {
      tasks: string;
      events: string;
      notes: string;
      links: string;
      transactions: string;
    };
    shortcutHint: string;
    closeBtn: string;
  };
}

export const DICTIONARY: Record<AppLang, Translations> = {
  id: {
    nav: {
      beranda: 'Beranda',
      tugas: 'Tugas',
      jadwal: 'Jadwal',
      catatan: 'Catatan',
      lainnya: 'Lainnya',
      customizeBtn: 'Atur Modul',
      addItemAria: 'Tambah item baru',
    },
    banner: {
      title: 'Beranda modular: aktifkan fitur yang benar-benar kamu pakai',
      desc: 'Sembunyikan modul yang tidak diperlukan, ubah urutan blok di Beranda, atau pilih preset sesuai gaya kerjamu. Data tersimpan aman dan bisa dikembalikan kapan saja.',
      cta: 'Atur modul sekarang',
      dismiss: 'Nanti saja',
    },
    emptyHome: {
      title: 'Semua modul Beranda sedang disembunyikan',
      desc: 'Aktifkan kembali minimal satu modul untuk menampilkan ruang kerjamu di sini.',
      cta: 'Buka Pengaturan Modul',
    },
    focus: {
      todayDate: 'Senin, 7 Desember 2026',
      eventsCount: (n) => `${n} agenda hari ini`,
      greeting: (name) => `Selamat beraktivitas, ${name}`,
      summaryProgress: (done, total, pct) =>
        `${done} dari ${total} tugas hari ini selesai (${pct}%).`,
      nextEvent: (time, title) => `Agenda berikutnya pukul ${time}: ${title}.`,
      openScheduleHint: 'Jadwal hari ini masih lapang untuk sesi kerja mendalam.',
      progressLabel: 'Progres target hari ini',
      timerTitle: 'Timer Fokus',
      viewSchedule: 'Lihat jadwal',
      pause: 'Jeda',
      start: 'Mulai',
      resetAria: 'Setel ulang timer',
      presetsLabel: 'Durasi sesi fokus',
      breakLabel: 'Jeda',
      sessionsDone: (n) => `${n} sesi fokus hari ini`,
      timerDoneTitle: 'Sesi selesai! Waktunya jeda sejenak.',
      muteAria: 'Matikan suara timer',
      unmuteAria: 'Aktifkan suara timer',
    },
    shortcuts: {
      title: 'Pintasan Ruang Kerja',
      customize: 'Sesuaikan',
      tasksFocus: 'Tugas & Fokus',
      calendar: 'Kalender',
      notes: 'Catatan',
      finance: 'Keuangan',
      routines: 'Jadwal Rutin',
      habits: 'Kebiasaan',
      links: 'Tautan',
      modules: 'Atur Modul',
    },
    homeCards: {
      agendaTitle: 'Agenda Hari Ini',
      doneCount: (done, total) => `${done}/${total} selesai`,
      manageTasks: 'Kelola semua tugas',
      upcomingTitle: 'Akan Jatuh Tempo',
      upcomingSub: 'Tenggat proyek & jadwal rutin',
      viewRoutines: (n) => `Lihat jadwal rutin (${n})`,
      tomorrow: 'Besok',
      daysLeft: (n) => `${n} hari lagi`,
      habitsTitle: 'Target & Kebiasaan',
      habitsSub: 'Progres konsistensi mingguan',
      daysUnit: 'hr',
      notesTitle: 'Catatan & Refleksi',
      notesSub: 'Dokumen tersemat dan jurnal terbaru',
      openNotes: 'Buka ruang catatan',
      linksTitle: 'Tautan Penting',
      linksSub: 'Akses cepat dokumen eksternal',
      emptyToday: 'Belum ada tugas untuk hari ini.',
      emptyUpcoming: 'Belum ada tenggat atau jadwal rutin.',
      emptyHabits: 'Belum ada kebiasaan yang dilacak.',
      emptyNotes: 'Belum ada catatan tersimpan.',
      emptyLinks: 'Belum ada tautan tersimpan.',
      allTodayDone: 'Hebat! Semua tugas hari ini sudah selesai.',
      quickSearchPlaceholder: 'Cari tugas, agenda, catatan, tautan, atau transaksi...',
    },
    calendar: {
      title: 'Kalender & Jadwal',
      eventsScheduled: (monthYear, n) => `${monthYear} · ${n} agenda terjadwal`,
      dayMode: 'Hari',
      monthMode: 'Bulan',
      all: 'Semua',
      categories: {
        kerja: 'Kerja & Fokus',
        rutin: 'Jadwal Rutin',
        pribadi: 'Agenda Pribadi',
      },
      dayInitials: ['S', 'S', 'R', 'K', 'J', 'S', 'M'],
      prevMonthAria: 'Bulan sebelumnya',
      nextMonthAria: 'Bulan berikutnya',
      today: 'Hari Ini',
      todayLabel: 'Hari ini',
      allEventsTitle: (monthYear) => `Semua Agenda ${monthYear}`,
      summaryCounts: (evCount, taskCount) => `${evCount} agenda · ${taskCount} tugas`,
      eventsFound: (n) => `${n} agenda ditemukan`,
      add: 'Tambah',
      emptyDay: (dayLabel) => `Belum ada jadwal di ${dayLabel}.`,
      schedulePrompt: 'Jadwalkan sesuatu untuk hari ini',
      tasksDueOnDate: 'Tenggat tugas pada tanggal ini',
      editEvent: 'Edit Agenda',
      deleteEvent: 'Hapus Agenda',
      eventTitleLabel: 'Judul Agenda',
      eventCategoryLabel: 'Kategori',
      startTimeLabel: 'Jam Mulai',
      endTimeLabel: 'Jam Selesai',
      locationLabel: 'Lokasi / Tautan',
      dateLabel: 'Tanggal',
      saveChanges: 'Simpan Perubahan',
      cancel: 'Batal',
    },
    tasks: {
      title: 'Daftar Tugas & Rutin',
      counts: (active, done) => `${active} aktif · ${done} selesai`,
      newTask: 'Tugas Baru',
      filters: {
        semua: 'Semua',
        hari_ini: 'Hari Ini',
        rutin: 'Rutin',
        selesai: 'Selesai',
      },
      searchPlaceholder: 'Cari tugas atau proyek...',
      today: 'Hari ini',
      priorityPrefix: 'Prioritas',
      priorityMap: { tinggi: 'tinggi', sedang: 'sedang', rendah: 'rendah' },
      empty: 'Tidak ada tugas yang cocok dengan filter ini.',
      addNew: 'Tambah tugas baru',
      habitsTitle: 'Target & Kebiasaan',
      habitsSub: 'Konsistensi harian',
      streak: (days) => `Rangkaian ${days} hari`,
      emptyHabits: 'Belum ada target atau kebiasaan yang ditambahkan.',
      editTaskAria: 'Edit tugas',
      deleteTaskAria: 'Hapus tugas',
      editTaskTitle: 'Edit Tugas',
      taskNameLabel: 'Nama Tugas',
      projectLabel: 'Proyek / Label',
      dueDateLabel: 'Tanggal Jatuh Tempo',
      dueTimeLabel: 'Jam Target',
      priorityLabel: 'Prioritas',
      routineLabel: 'Jadikan tugas rutin berkala',
      routineIntervalPh: 'Contoh: Setiap Senin, Bulanan',
      addHabitBtn: 'Tambah',
      editHabitAria: 'Edit kebiasaan',
      deleteHabitAria: 'Hapus kebiasaan',
      addHabitTitle: 'Tambah Target & Kebiasaan',
      editHabitTitle: 'Edit Target & Kebiasaan',
      habitTitleLabel: 'Nama Kebiasaan / Target',
      habitTitlePh: 'Contoh: Olahraga pagi 20 menit',
      habitTargetLabel: 'Target Frekuensi',
      habitTargetPh: 'Contoh: 5 hari / minggu',
      habitStreakLabel: 'Rangkaian Hari (Streak)',
      habitProgressLabel: 'Progres Mingguan (%)',
      saveBtn: 'Simpan',
      cancelBtn: 'Batal',
      sortLabel: 'Urutkan',
      sortOptions: {
        default: 'Urutan Asli',
        priority: 'Prioritas Tertinggi',
        date: 'Tenggat Terdekat',
      },
      clearCompletedBtn: 'Bersihkan Selesai',
    },
    notes: {
      title: 'Catatan & Refleksi',
      savedCount: (n) => `${n} dokumen tersimpan`,
      newNote: 'Catatan',
      all: 'Semua',
      kinds: { catatan: 'Catatan', rapat: 'Rapat', refleksi: 'Refleksi' },
      kindFull: {
        catatan: 'Catatan',
        rapat: 'Catatan Rapat',
        refleksi: 'Refleksi Harian',
      },
      searchPlaceholder: 'Cari isi catatan atau folder...',
      untitled: 'Catatan tanpa judul',
      emptyCategory: 'Belum ada catatan di kategori ini.',
      pinned: 'Disematkan',
      pin: 'Sematkan',
      titlePlaceholder: 'Judul catatan...',
      contentPlaceholder: 'Tulis ide, poin rapat, atau refleksi harian di sini...',
      selectOrCreate: 'Pilih catatan atau buat catatan baru.',
      createFirst: 'Buat Catatan Pertama',
      linksTitle: 'Tautan & Arsip Penting',
      linksSub: 'Simpan tautan Google Drive, Notion, atau dokumen referensi kerja',
      addLink: 'Tambah Tautan',
      openLink: 'Buka tautan',
      justNow: 'Baru saja',
      templateMeetingBtn: '+ Template Rapat',
      templateReflectionBtn: '+ Template Refleksi',
      meetingTemplateBody:
        'Agenda:\n- \n\nPoin Diskusi:\n- \n\nTindak Lanjut (Action Items):\n- [ ] ',
      reflectionTemplateBody:
        'Hal yang berjalan baik hari ini:\n- \n\nPelajaran / Tantangan:\n- \n\n1 Prioritas utama besok:\n- ',
      editLinkTitle: 'Edit Tautan Penting',
      editLinkAria: 'Edit tautan',
      deleteLinkAria: 'Hapus tautan',
      emptyLinks: 'Belum ada tautan penting tersimpan. Tambahkan tautan Drive, Notion, atau referensi kerjamu.',
      linkTitleLabel: 'Judul Tautan',
      linkUrlLabel: 'URL Tautan',
      linkFolderLabel: 'Folder / Kategori',
      linkDescLabel: 'Deskripsi Singkat',
      saveLinkBtn: 'Simpan Tautan',
      cancelBtn: 'Batal',
    },
    finance: {
      balanceSheetTitle: (dateLabel) => `Neraca Keuangan · ${dateLabel}`,
      netWorth: 'Kekayaan bersih',
      netWorthSub: 'Sisa kekayaan kalau semua utang dilunasi hari ini',
      assetsLabel: 'Harta',
      assetsOwned: 'yang dipunya',
      debtLabel: '- Utang',
      debtOwed: 'yang harus dibayar',
      assetsByOwner: 'Harta per pemilik',
      vsLastMonth: (prevMonth) => `vs akhir ${prevMonth}`,
      viewFullSheet: 'Lihat neraca lengkap',
      menuTitle: 'Menu Keuangan',
      customize: 'Atur',
      menuLabels: {
        transaksi: 'Transaksi',
        anggaran: 'Anggaran & Kategori',
        utang: 'Utang Piutang',
        goal: 'Goal & Tabungan',
        aset: 'Aset & Investasi',
        alokasi: 'Alokasi',
        wallet: 'Wallet & Transfer',
        rutin: 'Transaksi Rutin',
        laporan: 'Laporan',
      },
      workspaceTitle: 'Ruang Keuangan',
      backHome: 'Beranda',
      walletsLabel: 'Saldo dompet',
      assetsShort: 'Aset',
      show: 'Tampilkan',
      hide: 'Sembunyikan',
      recordTx: 'Catat Transaksi',
      sectionTabs: {
        ringkasan: 'Neraca Lengkap',
        transaksi: 'Transaksi',
        anggaran: 'Anggaran',
        goal: 'Goal & Tabungan',
        aset: 'Aset & Investasi',
        utang: 'Utang Piutang',
        wallet: 'Wallet',
        alokasi: 'Alokasi',
        rutin: 'Rutin',
        laporan: 'Laporan',
      },
      netWorthSummarySub: 'Dompet aktif + total investasi dikurangi kewajiban',
      incomeMonth: 'Pemasukan Bulan Ini',
      incomeSub: 'Tercatat dari semua wallet',
      expenseMonth: 'Pengeluaran Bulan Ini',
      expenseSub: 'Termasuk transaksi rutin',
      routineTxTitle: 'Transaksi Rutin Berkala',
      recentTxTitle: 'Transaksi Terbaru',
      recordsCount: (n) => `${n} catatan`,
      budgetsTitle: 'Anggaran & Jatah Kategori',
      usedOf: (used, limit) => `Terpakai ${used} dari ${limit}`,
      goalsTitle: 'Goal & Tabungan',
      targetPrefix: 'Target',
      collected: (saved, target, pct) => `Terkumpul ${saved} / ${target} (${pct}%)`,
      walletsTitle: 'Daftar Wallet',
      ownerPrefix: 'Pemilik',
      assetsTitle: 'Aset & Investasi',
      debtsTitle: 'Catatan Utang & Piutang',
      debtPayable: 'Kewajiban bayar',
      debtReceivable: 'Piutang masuk',
      duePrefix: 'Jatuh tempo',
      settled: 'Lunas',
      markSettled: 'Tandai Lunas',
      openingBalanceBtn: 'Saldo Awal',
      openingBalanceTitle: 'Atur Saldo Awal & Dompet',
      openingBalanceSub:
        'Masukkan saldo awal dompet/rekening yang sudah ada atau tambahkan dompet baru untuk mulai mencatat keuanganmu.',
      walletNameLabel: 'Nama Dompet / Rekening',
      walletNamePh: 'Contoh: BCA Utama, Tunai, GoPay',
      ownerLabel: 'Pemilik',
      ownerPh: 'Contoh: Pribadi / Bersama',
      initialBalanceLabel: 'Saldo Awal (Rp)',
      saveBalanceBtn: 'Simpan Saldo',
      addWalletBtn: 'Tambah Dompet & Saldo Awal',
      editBalanceBtn: 'Ubah Saldo',
      deleteWalletBtn: 'Hapus dompet',
      transferBtn: 'Transfer',
      transferTitle: 'Transfer Antar Dompet',
      transferSub: 'Pindahkan dana antar rekening/dompet tanpa memengaruhi total pengeluaran bulanan.',
      fromWalletLabel: 'Dari Dompet',
      toWalletLabel: 'Ke Dompet',
      transferAmountLabel: 'Nominal Transfer (Rp)',
      transferSameWalletErr: 'Pilih dompet tujuan yang berbeda dari dompet asal.',
      transferInsufficientErr: 'Saldo dompet asal tidak mencukupi untuk nominal ini.',
      transferInvalidAmountErr: 'Masukkan nominal transfer lebih dari Rp 0.',
      needTwoWalletsHint: 'Tambahkan minimal 2 dompet untuk melakukan transfer antar dompet.',
      editTxTitle: 'Edit Transaksi',
      txDescLabel: 'Keterangan Transaksi',
      txTypeLabel: 'Jenis',
      txAmountLabel: 'Nominal (Rp)',
      txCategoryLabel: 'Kategori',
      txWalletLabel: 'Wallet',
      txDateLabel: 'Tanggal',
      txRoutineLabel: 'Tandai sebagai transaksi rutin berkala',
      addBudgetBtn: 'Tambah Anggaran',
      addBudgetTitle: 'Tambah Anggaran Kategori',
      editBudgetTitle: 'Edit Anggaran',
      budgetNameLabel: 'Nama Kategori Anggaran',
      budgetNamePh: 'Contoh: Rumah Tangga, Transportasi',
      budgetLimitLabel: 'Batas Anggaran (Rp)',
      budgetSpentLabel: 'Sudah Terpakai (Rp)',
      addGoalBtn: 'Tambah Goal',
      addGoalTitle: 'Tambah Goal & Tabungan',
      editGoalTitle: 'Edit Goal & Tabungan',
      goalNameLabel: 'Nama Target Tabungan',
      goalNamePh: 'Contoh: Dana Darurat, Liburan',
      goalTargetLabel: 'Target Dana (Rp)',
      goalSavedLabel: 'Sudah Terkumpul (Rp)',
      goalDeadlineLabel: 'Tenggat / Target Waktu',
      customDepositBtn: 'Setor',
      depositAmountLabel: 'Nominal Setoran (Rp)',
      depositTitle: 'Tambah Dana ke Tabungan',
      addAssetBtn: 'Tambah Aset',
      addAssetTitle: 'Tambah Aset & Investasi',
      editAssetTitle: 'Edit Aset & Investasi',
      assetNameLabel: 'Nama Aset',
      assetNamePh: 'Contoh: Reksa Dana Pasar Uang, Emas',
      assetKindLabel: 'Jenis / Kategori',
      assetKindPh: 'Contoh: Reksa Dana, Saham, Emas',
      assetValueLabel: 'Nilai Saat Ini (Rp)',
      addDebtBtn: 'Catat Utang / Piutang',
      addDebtTitle: 'Catat Utang atau Piutang',
      editDebtTitle: 'Edit Catatan Utang / Piutang',
      debtTitleLabel: 'Keterangan',
      debtTitlePh: 'Contoh: Cicilan Laptop / Piutang Teman',
      debtAmountLabel: 'Nominal (Rp)',
      debtKindLabel: 'Jenis Catatan',
      debtPayableOption: 'Utang (Harus Dibayar)',
      debtReceivableOption: 'Piutang (Akan Diterima)',
      debtDueLabel: 'Tanggal Jatuh Tempo',
      editBtn: 'Edit',
      deleteBtn: 'Hapus',
      saveBtn: 'Simpan',
      cancelBtn: 'Batal',
      emptyWallets: 'Belum ada dompet. Klik "Saldo Awal" untuk mengisi saldo pertamamu.',
      emptyTx: 'Belum ada transaksi tercatat.',
      emptyBudgets: 'Belum ada anggaran kategori.',
      emptyGoals: 'Belum ada target tabungan.',
      emptyAssets: 'Belum ada aset investasi tercatat.',
      emptyDebts: 'Tidak ada catatan utang atau piutang.',
      txSearchPh: 'Cari keterangan atau kategori...',
      txTypeAll: 'Semua',
      txTypeIn: 'Masuk',
      txTypeOut: 'Keluar',
      allWalletsOption: 'Semua Dompet',
      clearFilters: 'Reset Filter',
      exportCsvBtn: 'Ekspor CSV',
      filteredInLabel: 'Masuk',
      filteredOutLabel: 'Keluar',
      dashboard: {
        cashflowChartTitle: 'Grafik Perubahan Arus Kas & Kekayaan',
        cashflowChartSub: 'Ketuk atau arahkan kursor ke tiap bulan untuk melihat detail perubahan',
        modeCashflow: 'Arus Kas 6 Bulan',
        modeNetWorth: 'Tren Kekayaan',
        legendIncome: 'Pemasukan',
        legendExpense: 'Pengeluaran',
        legendSurplus: 'Surplus bersih',
        selectedMonthLabel: (monthYear) => `Rincian ${monthYear}`,
        surplusLabel: 'Surplus',
        deficitLabel: 'Defisit',
        momChangeLabel: 'vs bulan lalu',
        allocationTitle: 'Komposisi Pengeluaran & Aset',
        allocationSub: 'Distribusi pos terbesar bulan berjalan',
        modeExpenses: 'Pengeluaran',
        modeAssets: 'Alokasi Aset',
        totalLabel: 'Total',
        emptyAllocation: 'Belum ada transaksi pengeluaran bulan ini.',
        kpiSavingsRate: 'Rasio Tabungan',
        kpiSavingsHealthy: 'Sehat (≥ 20%)',
        kpiSavingsTight: 'Perlu dijaga',
        kpiNetCashflow: 'Arus Kas Bersih',
        kpiNetCashflowSub: 'Selisih masuk dikurangi keluar',
        kpiNetWorthGrowth: 'Kenaikan Kekayaan',
        kpiGrowthSub: 'Perubahan vs akhir bulan lalu',
        kpiDebtRatio: 'Rasio Utang / Aset',
        kpiDebtFree: 'Bebas utang',
        kpiDebtSafe: 'Aman (< 30%)',
        kpiDebtWatch: 'Perlu prioritas lunas',
        reportTitle: 'Rangkuman Laporan & Anggaran',
        reportSub: 'Ringkasan otomatis dari transaksi, anggaran, dan target tabunganmu',
        budgetStatusSafe: 'Aman',
        budgetStatusNear: 'Mendekati batas',
        budgetStatusOver: 'Melebihi batas',
        insightTopExpense: (category, pct) =>
          `Pos pengeluaran terbesar saat ini adalah ${category} (${pct}% dari total keluar).`,
        insightSavingsPace: (rate, surplus) =>
          `Kamu menyisihkan ${rate}% pemasukan bulan ini dengan selisih bersih ${surplus}.`,
        insightGoalProgress: (title, pct) =>
          `Target "${title}" sudah mencapai ${pct}% dari sasaran akhir.`,
        liquidWalletGroup: 'Kas & Dompet Aktif',
        otherCategory: 'Lainnya',
      },
    },
    customizer: {
      title: 'Studio Modul & Tata Letak',
      activeSummary: (active, total) => `${active} dari ${total} modul aktif di Beranda`,
      tabCustomize: 'Sesuaikan Modul',
      tabArchitecture: 'Arsitektur Desain',
      light: 'Terang',
      dark: 'Gelap',
      presetsHeading: '1. Pilih Profil Kebutuhan (Preset Cepat)',
      presetsSub: 'Terapkan kombinasi modul otomatis sesuai pola kerja harianmu.',
      modulesCount: (n) => `${n} modul`,
      visibilityHeading: '2. Atur Visibilitas, Urutan & Ukuran Blok',
      visibilitySub:
        'Menonaktifkan modul hanya menyembunyikannya dari Beranda—seluruh data tetap aman.',
      compact: 'Ringkas',
      wide: 'Lebar',
      resetDefault: 'Setel Ulang Default',
      done: 'Selesai',
      archTitle: `Arsitektur Antarmuka Modular ${APP_NAME}`,
      archDesc:
        'Menggabungkan produktivitas, jadwal, catatan, dan keuangan dalam satu kanvas modular dengan dukungan tema terang/gelap, bilingual ID/EN, serta kunci keamanan lokal.',
      archLayers: [
        {
          title: '01. Lapisan Navigasi Adaptif',
          desc: 'Bilah bawah di ponsel dan bilah atas tiga zona di desktop dengan ruang kerja yang tetap lapang.',
        },
        {
          title: '02. Kanvas Beranda Berbasis Blok',
          desc: 'Setiap modul (Tugas, Kalender, Catatan, hingga Neraca Keuangan) bisa diatur urutan dan kepadatannya.',
        },
      ],
      moduleMeta: {
        focus_hero: {
          title: 'Ringkasan & Fokus',
          description: 'Sapaan harian, progres tugas hari ini, dan timer fokus Pomodoro terintegrasi.',
          category: 'produktivitas',
        },
        shortcuts_grid: {
          title: 'Pintasan Beranda',
          description: 'Kisi ikon cepat ke sub-fitur aktif agar berpindah ruang kerja cukup satu ketukan.',
          category: 'produktivitas',
        },
        agenda_today: {
          title: 'Agenda & Tugas Hari Ini',
          description: 'Daftar periksa tugas prioritas hari ini beserta proyek dan jam target.',
          category: 'produktivitas',
        },
        upcoming_deadlines: {
          title: 'Akan Jatuh Tempo & Rutin',
          description: 'Pengingat tenggat mendatang dan jadwal pemeliharaan berkala.',
          category: 'jadwal',
        },
        mini_calendar: {
          title: 'Kalender & Jadwal',
          description: 'Tampilan bulan interaktif dengan penanda kategori dan jadwal per tanggal.',
          category: 'jadwal',
        },
        habits_goals: {
          title: 'Target & Kebiasaan',
          description: 'Pelacak kebiasaan harian dan kemajuan target mingguan.',
          category: 'produktivitas',
        },
        notes_journal: {
          title: 'Catatan & Refleksi',
          description: 'Catatan tersemat, ringkasan rapat, dan jurnal refleksi harian.',
          category: 'catatan',
        },
        important_links: {
          title: 'Tautan & Arsip Penting',
          description: 'Penyimpanan tautan dokumen Google Drive, referensi riset, dan sumber daya.',
          category: 'catatan',
        },
        finance_overview: {
          title: 'Keuangan & Neraca',
          description: 'Ringkasan kekayaan bersih, harta vs utang, menu transaksi, anggaran, tabungan, dan aset.',
          category: 'keuangan',
        },
      },
      presetMeta: {
        seimbang: {
          name: 'Seimbang Harian',
          audience: 'Penggunaan Umum',
          summary:
            'Menggabungkan agenda tugas, neraca keuangan, pengingat rutin, kalender, dan catatan refleksi.',
        },
        eksekutif: {
          name: 'Jadwal & Rapat',
          audience: 'Profesional & Manajer',
          summary:
            'Memprioritaskan kalender harian, tenggat proyek, catatan rapat, serta tautan dokumen kerja.',
        },
        deepwork: {
          name: 'Fokus & Belajar',
          audience: 'Pelajar, Penulis & Kreator',
          summary:
            'Menonjolkan timer fokus, daftar tugas harian, pelacak kebiasaan, dan ruang catatan pengetahuan.',
        },
        minimalis: {
          name: 'Minimalis Tenang',
          audience: 'Fokus Tanpa Distraksi',
          summary:
            'Hanya menampilkan tiga modul inti: ringkasan fokus, agenda hari ini, dan catatan cepat.',
        },
      },
    },
    quickCapture: {
      title: 'Tangkap Cepat',
      tabs: {
        tugas: 'Tugas',
        jadwal: 'Jadwal',
        catatan: 'Catatan',
        keuangan: 'Uang',
        tautan: 'Tautan',
      },
      nameLabels: {
        tugas: 'Nama Tugas',
        jadwal: 'Judul Agenda',
        catatan: 'Judul Catatan',
        keuangan: 'Keterangan Transaksi',
        tautan: 'Judul Tautan',
      },
      placeholders: {
        tugas: 'Contoh: Finalisasi proposal desain',
        jadwal: 'Contoh: Rapat review produk',
        catatan: 'Contoh: Ide fitur baru',
        keuangan: 'Contoh: Belanja kebutuhan rumah',
        tautan: 'Contoh: Dokumen Panduan Desain',
      },
      txType: 'Jenis',
      expense: 'Pengeluaran',
      income: 'Pemasukan',
      amount: 'Nominal (Rp)',
      wallet: 'Wallet',
      category: 'Kategori',
      date: 'Tanggal',
      time: 'Jam',
      project: 'Proyek / Label',
      priority: 'Prioritas',
      priorityOptions: { tinggi: 'Tinggi', sedang: 'Sedang', rendah: 'Rendah' },
      makeRoutine: 'Jadikan tugas rutin / pengingat berkala',
      location: 'Lokasi / Tautan',
      noteKind: 'Jenis',
      folder: 'Folder',
      noteBody: 'Isi Catatan',
      urlLabel: 'URL Tautan',
      shortDesc: 'Deskripsi Singkat',
      linkFolderPh: 'Contoh: Referensi, Kerja, Riset',
      categoryChipsExpense: ['Belanja Bulanan', 'Makan & Minum', 'Transportasi', 'Tagihan', 'Kesehatan'],
      categoryChipsIncome: ['Gaji', 'Bonus', 'Freelance', 'Investasi'],
      cancel: 'Batal',
      save: 'Simpan',
    },
    settings: {
      usernameLabel: 'Nama Pengguna / Ruang Kerja',
      onboardingBtnTitle: 'Panduan Mulai Cepat & Profil',
      onboardingBtnSub: 'Atur ulang sapaan nama, pilih gaya tampilan, atau muat data contoh/kosong',
      share: {
        title: `Bagikan ${APP_NAME} ke Teman`,
        sub: 'Ajak teman mencoba ruang kerja terpadu atau bagikan ringkasan progres harianmu tanpa angka keuangan.',
        shareAppBtn: 'Bagikan Aplikasi',
        copyInviteBtn: 'Salin Undangan',
        copyProgressBtn: 'Salin Progres Hari Ini',
        inviteText: (url) =>
          `Aku lagi pakai ${APP_NAME} buat atur tugas, jadwal, catatan, dan keuangan pribadi dalam satu tempat—bisa jalan offline & di-custom modulnya. Coba di sini: ${url}`,
        progressText: (name, done, total, streak, url) =>
          `Progres ${name} hari ini di ${APP_NAME}: ${done}/${total} tugas selesai, rangkaian kebiasaan ${streak} hari! ${url}`,
        copiedToast: 'Teks berhasil disalin ke papan klip.',
        sharedToast: 'Siap dibagikan!',
        shareFailed: 'Gagal menyalin teks. Coba lagi.',
      },
      financeShortcutTitle: 'Buka Ruang Keuangan & Neraca',
      financeShortcutSub: 'Catat transaksi, transfer dompet, anggaran, dan laporan keuangan kapan saja',
      languageTitle: 'Bahasa Aplikasi',
      languageSub: 'Pilih Bahasa Indonesia atau English untuk seluruh antarmuka',
      themeTitle: 'Mode Tampilan Layar',
      themeSub: 'Pilih tema Terang atau Gelap yang nyaman di mata',
      light: 'Terang',
      dark: 'Gelap',
      modulesTitle: 'Tampilan & Susunan Modul',
      modulesSub: (count, preset) => `${count} modul aktif · Profil ${preset}`,
      presetCustom: 'Kustom',
      quickPresetTitle: 'Ganti Profil Cepat',
      quickPresetSub: 'Pilih konfigurasi modul siap pakai sesuai kebutuhanmu',
      securityTitle: 'Keamanan & Kunci Aplikasi',
      securityActive: 'Aktif · Password dienkripsi di perangkat',
      securityInactive:
        'Belum aktif · Lindungi catatan dan keuanganmu dengan password & sidik jari',
      lockNow: 'Kunci Sekarang',
      currentPassword: 'Password Saat Ini (diperlukan untuk ubah atau matikan kunci)',
      currentPasswordPh: 'Masukkan password saat ini...',
      newPassword: 'Password Baru',
      createPassword: 'Buat Password Baru',
      passwordPh: 'Minimal 4 karakter',
      confirmPassword: 'Konfirmasi Password',
      confirmPasswordPh: 'Ulangi password',
      updatePassword: 'Perbarui Password',
      enablePassword: 'Aktifkan Kunci Password',
      disableLock: 'Matikan Kunci',
      biometricTitle: 'Buka dengan Sidik Jari / Biometrik',
      biometricSupported: 'Perangkat mendukung autentikasi biometrik browser (WebAuthn)',
      biometricUnsupported:
        'Gunakan di Chrome Android atau laptop berfitur Touch ID / Windows Hello',
      biometricActive: 'Sidik Jari Aktif',
      biometricRegister: 'Daftarkan Sidik Jari',
      resetTitle: 'Reset Demo (Kosongkan Semua Data)',
      resetSub: 'Hapus seluruh data demo tugas, jadwal, catatan, dan keuangan menjadi kosong semua',
      feedback: {
        minLen: 'Password minimal 4 karakter.',
        mismatch: 'Konfirmasi password tidak cocok.',
        wrongOld: 'Password lama salah.',
        saved: 'Kunci password berhasil disimpan dan dienkripsi secara lokal.',
        needCurrentToDisable: 'Masukkan password saat ini untuk menonaktifkan kunci aplikasi.',
        wrongCurrent: 'Password saat ini tidak sesuai.',
        disabled: 'Kunci aplikasi dinonaktifkan.',
        needPasswordFirst: 'Buat password terlebih dahulu sebelum mengaktifkan sidik jari.',
        bioDisabled: 'Kunci sidik jari dinonaktifkan.',
        bioSuccess: 'Sidik jari / biometrik perangkat berhasil didaftarkan.',
        bioFail: 'Gagal mengaktifkan sidik jari.',
      },
      syncBackup: {
        sectionTitle: 'Cadangan & Sinkronisasi Cloud',
        sectionSub:
          'Simpan salinan data ruang kerja ke Google Drive akunmu atau ekspor file JSON lokal.',
        connectedAs: (email) => `Terhubung dengan ${email}`,
        reauthHint: (email) =>
          `Akun ${email} terdeteksi — masuk ulang dengan Google untuk mengaktifkan akses Drive sesi ini.`,
        notConnected: 'Belum terhubung ke akun Google.',
        signInGoogle: 'Sign in with Google',
        signOutGoogle: 'Putuskan Akun',
        backupToDrive: 'Cadangkan ke Google Drive',
        restoreFromDrive: 'Pulihkan dari Drive',
        refreshDrive: 'Periksa Cadangan',
        driveFound: (date) => `Cadangan Drive ditemukan · diperbarui ${date}`,
        driveNotFound: `Belum ada file cadangan ${APP_NAME} di Google Drive akun ini.`,
        localTitle: 'Cadangan File Lokal (JSON)',
        localSub: 'Ekspor atau pulihkan data secara offline kapan saja tanpa akun Google.',
        exportJson: 'Ekspor JSON',
        importJson: 'Impor JSON',
        confirmTitle: 'Konfirmasi Perubahan Data',
        confirmDriveOverwrite: (fileName, lastModified) =>
          `Perbarui dan timpa file cadangan "${fileName}" di Google Drive (terakhir diubah ${lastModified}) dengan data ruang kerjamu saat ini?`,
        confirmDriveRestore: (date, tasks, notes, txs) =>
          `Pulihkan data dari cadangan Google Drive (${date})? Data lokal saat ini akan diganti dengan ${tasks} tugas, ${notes} catatan, dan ${txs} transaksi keuangan dari cadangan.`,
        confirmLocalImport: (date, tasks, notes, txs) =>
          `Impor file cadangan lokal (${date})? Data saat ini akan diganti dengan ${tasks} tugas, ${notes} catatan, dan ${txs} transaksi keuangan.`,
        confirmResetStep1Title: 'Verifikasi 1 dari 2 · Hapus Data Demo',
        confirmResetStep1:
          'Apakah Anda ingin menghapus semua data demo (tugas, jadwal, catatan, kebiasaan, tautan, dan seluruh keuangan) agar aplikasi menjadi kosong semua?',
        confirmResetStep1Yes: 'Yes, Lanjutkan',
        confirmResetStep2Title: 'Verifikasi 2 dari 2 · Konfirmasi Akhir',
        confirmResetStep2:
          'Verifikasi kedua: Semua data akan dihapus permanen menjadi kosong dan tidak dapat dikembalikan tanpa cadangan. Yakin ingin mengosongkan semua data?',
        confirmResetStep2Yes: 'Yes, Hapus Semua Data',
        confirmBtn: 'Ya, Lanjutkan',
        cancelBtn: 'Batal',
        statusResetDone: 'Seluruh data demo telah dihapus. Ruang kerja kini kosong dan siap diisi data Anda.',
        statusExported: 'File cadangan JSON berhasil diunduh ke perangkat.',
        statusImported: 'Data ruang kerja berhasil dipulihkan dari file JSON.',
        statusDriveSaved: 'Data berhasil dicadangkan ke Google Drive pribadimu.',
        statusDriveRestored: 'Data berhasil dipulihkan dari cadangan Google Drive.',
        statusSignedIn: (email) => `Berhasil masuk dengan akun Google (${email}).`,
        statusSignedOut: 'Akun Google telah diputuskan dari sesi ini.',
        errInvalidFile: 'Format file cadangan JSON tidak valid atau rusak.',
        errAuthFailed: 'Login Google dibatalkan atau gagal. Silakan coba lagi.',
        errDriveAction: 'Gagal terhubung ke Google Drive. Periksa koneksi lalu coba lagi.',
        errNoDriveBackup: 'Belum ada file cadangan tersimpan di Google Drive.',
        errSessionExpired: 'Sesi Google Drive berakhir. Silakan klik Sign in with Google lagi.',
      },
    },
    lockScreen: {
      title: `${APP_NAME} Terkunci`,
      subtitle: (name) => `Masukkan password untuk membuka ruang kerja ${name}.`,
      passwordLabel: 'Password Aplikasi',
      passwordPh: 'Masukkan password...',
      unlockBtn: 'Buka Aplikasi',
      checking: 'Memeriksa...',
      waitSeconds: (s) => `Tunggu ${s} detik`,
      biometricBtn: 'Buka dengan Sidik Jari / Biometrik',
      tooManyAttempts: 'Terlalu banyak percobaan salah. Tunggu 15 detik.',
      wrongPassword: 'Password tidak sesuai. Silakan coba lagi.',
      bioFailed: 'Verifikasi sidik jari gagal.',
    },
    pwa: {
      offlineBanner: 'Mode Offline Aktif — Perubahan tersimpan aman di perangkat',
      offlineSub: 'Sinkronisasi Google Drive tersedia kembali saat terhubung internet.',
      onlineLabel: 'Terhubung',
      offlineLabel: 'Offline',
      cacheReady: 'Cache offline & pembaruan otomatis aktif',
      sectionTitle: 'Aplikasi Android & Web (PWA)',
      sectionSub:
        'Pasang DayFlow ke layar utama Android atau desktop untuk akses layar penuh, dukungan offline, dan pembaruan otomatis.',
      installedBadge: 'Terpasang sebagai Aplikasi Mandiri',
      installedDesc:
        'DayFlow berjalan dalam mode aplikasi penuh tanpa bilah browser dan siap menerima pembaruan modul secara otomatis.',
      installPromptTitle: 'Siap dipasang ke perangkatmu',
      installPromptDesc:
        'Pasang DayFlow satu ketukan untuk mendapatkan ikon di layar utama, mode layar penuh, dan akses cepat tanpa koneksi.',
      installBtn: 'Pasang Aplikasi DayFlow',
      iosBtn: 'Cara Pasang di iPhone / iPad',
      iosTitle: 'Pasang DayFlow di iOS Safari',
      iosSteps: [
        'Ketuk ikon Bagikan (Share) di bilah bawah Safari.',
        'Gulir ke bawah lalu pilih "Tambahkan ke Layar Utama" (Add to Home Screen).',
        'Ketuk "Tambah" di pojok kanan atas untuk menyimpan ikon DayFlow.',
      ],
      androidGuideTitle: 'Langkah Pasang di Android (Chrome / Edge)',
      androidSteps: [
        'Buka alamat web DayFlow langsung di browser Chrome Android (bukan di dalam preview frame).',
        'Ketuk menu titik tiga (⋮) di pojok kanan atas browser.',
        'Pilih "Instal aplikasi" atau "Tambahkan ke Layar utama" lalu konfirmasi.',
      ],
      webDesktopTitle: 'Mode Web Base & Desktop',
      webDesktopDesc:
        'Di Chrome atau Edge desktop, klik ikon instal di ujung kanan bilah alamat untuk membuka DayFlow sebagai jendela aplikasi tersendiri.',
      apkNoteTitle: 'Siap Dibungkus ke APK Android Native',
      apkNoteDesc:
        'Konfigurasi Android (appId: app.dayflow.workspace) telah disiapkan agar proyek ini bisa langsung dibuild ke APK/Play Store via Capacitor atau TWA.',
      homePromptTitle: 'Pasang DayFlow ke Layar Utama',
      homePromptDesc: 'Akses lebih cepat dalam mode aplikasi penuh dan tetap jalan saat offline.',
      homePromptBtn: 'Pasang',
      closeBtn: 'Tutup',
    },
    onboarding: {
      title: `Selamat datang di ${APP_NAME}`,
      subtitle: 'Siapkan ruang kerja pribadimu dalam 10 detik. Semua pengaturan bisa diubah kapan saja.',
      stepNameLabel: '1. Bagaimana kami menyapamu?',
      stepNamePh: 'Masukkan nama panggilanmu...',
      stepPresetLabel: '2. Pilih tata letak awal Beranda',
      stepDataLabel: '3. Mulai dengan data apa?',
      dataDemoTitle: 'Pakai Data Contoh',
      dataDemoSub: 'Lihat contoh tugas, jadwal, catatan, dan keuangan agar cepat memahami fitur.',
      dataEmptyTitle: 'Mulai Bersih (Kosong)',
      dataEmptySub: 'Mulai dari ruang kerja kosong dan langsung isi datamu sendiri.',
      startBtn: 'Masuk ke Ruang Kerja',
      skipBtn: 'Lewati',
    },
    toasts: {
      taskCreated: 'Tugas baru berhasil ditambahkan.',
      eventCreated: 'Agenda berhasil dijadwalkan.',
      noteCreated: 'Catatan baru berhasil disimpan.',
      txCreated: 'Transaksi keuangan tercatat.',
      linkCreated: 'Tautan penting tersimpan.',
      updated: 'Perubahan berhasil disimpan.',
      deleted: 'Item berhasil dihapus.',
      transferDone: 'Transfer antar dompet berhasil.',
      onboardingDone: 'Ruang kerja siap digunakan!',
      presetApplied: 'Profil tata letak diterapkan.',
      csvExported: 'File CSV transaksi berhasil diunduh.',
      clearedCompleted: 'Tugas yang selesai telah dibersihkan.',
    },
    globalSearch: {
      title: 'Pencarian Cepat Ruang Kerja',
      placeholder: 'Ketik kata kunci tugas, agenda, catatan, tautan, atau transaksi...',
      emptyQuery: 'Mulai ketik untuk mencari di seluruh tugas, jadwal, catatan, tautan, dan transaksi keuanganmu.',
      noResults: 'Tidak ada item yang cocok dengan pencarianmu.',
      sections: {
        tasks: 'Tugas',
        events: 'Jadwal & Agenda',
        notes: 'Catatan & Refleksi',
        links: 'Tautan Penting',
        transactions: 'Transaksi Keuangan',
      },
      shortcutHint: 'Tips: Tekan Ctrl+K atau Cmd+K kapan saja untuk membuka pencarian.',
      closeBtn: 'Tutup',
    },
  },
  en: {
    nav: {
      beranda: 'Home',
      tugas: 'Tasks',
      jadwal: 'Schedule',
      catatan: 'Notes',
      lainnya: 'More',
      customizeBtn: 'Customize',
      addItemAria: 'Add new item',
    },
    banner: {
      title: 'Modular Home: keep only the features you actually use',
      desc: 'Hide modules you do not need, reorder blocks on Home, or pick a preset tailored to your workflow. Your data stays safe and can be restored anytime.',
      cta: 'Customize modules',
      dismiss: 'Maybe later',
    },
    emptyHome: {
      title: 'All Home modules are currently hidden',
      desc: 'Enable at least one module to bring your workspace cards back here.',
      cta: 'Open Module Studio',
    },
    focus: {
      todayDate: 'Monday, December 7, 2026',
      eventsCount: (n) => `${n} events today`,
      greeting: (name) => `Have a focused day, ${name}`,
      summaryProgress: (done, total, pct) =>
        `${done} of ${total} tasks completed today (${pct}%).`,
      nextEvent: (time, title) => `Next up at ${time}: ${title}.`,
      openScheduleHint: 'Your schedule has open blocks for deep work today.',
      progressLabel: 'Daily target progress',
      timerTitle: 'Focus Timer',
      viewSchedule: 'View schedule',
      pause: 'Pause',
      start: 'Start',
      resetAria: 'Reset timer',
      presetsLabel: 'Focus duration presets',
      breakLabel: 'Break',
      sessionsDone: (n) => `${n} focus sessions today`,
      timerDoneTitle: 'Session complete! Time for a short break.',
      muteAria: 'Mute timer sound',
      unmuteAria: 'Unmute timer sound',
    },
    shortcuts: {
      title: 'Workspace Shortcuts',
      customize: 'Customize',
      tasksFocus: 'Tasks & Focus',
      calendar: 'Calendar',
      notes: 'Notes',
      finance: 'Finance',
      routines: 'Routines',
      habits: 'Habits',
      links: 'Links',
      modules: 'Modules',
    },
    homeCards: {
      agendaTitle: "Today's Agenda",
      doneCount: (done, total) => `${done}/${total} done`,
      manageTasks: 'Manage all tasks',
      upcomingTitle: 'Upcoming & Routines',
      upcomingSub: 'Project deadlines & recurring tasks',
      viewRoutines: (n) => `View routines (${n})`,
      tomorrow: 'Tomorrow',
      daysLeft: (n) => `In ${n} days`,
      habitsTitle: 'Goals & Habits',
      habitsSub: 'Weekly consistency progress',
      daysUnit: 'd',
      notesTitle: 'Notes & Reflections',
      notesSub: 'Pinned docs and recent journal entries',
      openNotes: 'Open notes space',
      linksTitle: 'Important Links',
      linksSub: 'Quick access to external documents',
      emptyToday: 'No tasks scheduled for today yet.',
      emptyUpcoming: 'No upcoming deadlines or routines yet.',
      emptyHabits: 'No habits tracked yet.',
      emptyNotes: 'No saved notes yet.',
      emptyLinks: 'No saved links yet.',
      allTodayDone: "Nice work! All of today's tasks are complete.",
      quickSearchPlaceholder: 'Search tasks, events, notes, links, or transactions...',
    },
    calendar: {
      title: 'Calendar & Schedule',
      eventsScheduled: (monthYear, n) => `${monthYear} · ${n} events scheduled`,
      dayMode: 'Day',
      monthMode: 'Month',
      all: 'All',
      categories: {
        kerja: 'Work & Focus',
        rutin: 'Routines',
        pribadi: 'Personal',
      },
      dayInitials: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
      prevMonthAria: 'Previous month',
      nextMonthAria: 'Next month',
      today: 'Today',
      todayLabel: 'Today',
      allEventsTitle: (monthYear) => `All ${monthYear} Events`,
      summaryCounts: (evCount, taskCount) => `${evCount} events · ${taskCount} tasks`,
      eventsFound: (n) => `${n} events found`,
      add: 'Add',
      emptyDay: (dayLabel) => `No events scheduled for ${dayLabel}.`,
      schedulePrompt: 'Schedule something for this day',
      tasksDueOnDate: 'Tasks due on this date',
      editEvent: 'Edit Event',
      deleteEvent: 'Delete Event',
      eventTitleLabel: 'Event Title',
      eventCategoryLabel: 'Category',
      startTimeLabel: 'Start Time',
      endTimeLabel: 'End Time',
      locationLabel: 'Location / Link',
      dateLabel: 'Date',
      saveChanges: 'Save Changes',
      cancel: 'Cancel',
    },
    tasks: {
      title: 'Tasks & Routines',
      counts: (active, done) => `${active} active · ${done} completed`,
      newTask: 'New Task',
      filters: {
        semua: 'All',
        hari_ini: 'Today',
        rutin: 'Routines',
        selesai: 'Completed',
      },
      searchPlaceholder: 'Search tasks or projects...',
      today: 'Today',
      priorityPrefix: 'Priority',
      priorityMap: { tinggi: 'high', sedang: 'medium', rendah: 'low' },
      empty: 'No tasks match this filter.',
      addNew: 'Add new task',
      habitsTitle: 'Goals & Habits',
      habitsSub: 'Daily consistency',
      streak: (days) => `${days}-day streak`,
      emptyHabits: 'No goals or habits added yet.',
      editTaskAria: 'Edit task',
      deleteTaskAria: 'Delete task',
      editTaskTitle: 'Edit Task',
      taskNameLabel: 'Task Name',
      projectLabel: 'Project / Label',
      dueDateLabel: 'Due Date',
      dueTimeLabel: 'Due Time',
      priorityLabel: 'Priority',
      routineLabel: 'Repeat as a routine task',
      routineIntervalPh: 'e.g. Every Monday, Monthly',
      addHabitBtn: 'Add',
      editHabitAria: 'Edit habit',
      deleteHabitAria: 'Delete habit',
      addHabitTitle: 'Add Goal & Habit',
      editHabitTitle: 'Edit Goal & Habit',
      habitTitleLabel: 'Habit / Goal Name',
      habitTitlePh: 'e.g. 20-minute morning walk',
      habitTargetLabel: 'Target Frequency',
      habitTargetPh: 'e.g. 5 days / week',
      habitStreakLabel: 'Current Streak (Days)',
      habitProgressLabel: 'Weekly Progress (%)',
      saveBtn: 'Save',
      cancelBtn: 'Cancel',
      sortLabel: 'Sort',
      sortOptions: {
        default: 'Default Order',
        priority: 'Highest Priority',
        date: 'Earliest Due',
      },
      clearCompletedBtn: 'Clear Done',
    },
    notes: {
      title: 'Notes & Reflections',
      savedCount: (n) => `${n} saved notes`,
      newNote: 'New Note',
      all: 'All',
      kinds: { catatan: 'Notes', rapat: 'Meetings', refleksi: 'Reflection' },
      kindFull: {
        catatan: 'General Note',
        rapat: 'Meeting Notes',
        refleksi: 'Daily Reflection',
      },
      searchPlaceholder: 'Search note content or folder...',
      untitled: 'Untitled note',
      emptyCategory: 'No notes in this category yet.',
      pinned: 'Pinned',
      pin: 'Pin',
      titlePlaceholder: 'Note title...',
      contentPlaceholder: 'Write ideas, meeting takeaways, or daily reflections here...',
      selectOrCreate: 'Select a note or create a new one.',
      createFirst: 'Create First Note',
      linksTitle: 'Important Links & Archives',
      linksSub: 'Save Google Drive, Notion, or reference links',
      addLink: 'Add Link',
      openLink: 'Open link',
      justNow: 'Just now',
      templateMeetingBtn: '+ Meeting Template',
      templateReflectionBtn: '+ Reflection Template',
      meetingTemplateBody:
        'Agenda:\n- \n\nDiscussion Notes:\n- \n\nAction Items:\n- [ ] ',
      reflectionTemplateBody:
        'What went well today:\n- \n\nLessons / Challenges:\n- \n\nTop priority for tomorrow:\n- ',
      editLinkTitle: 'Edit Important Link',
      editLinkAria: 'Edit link',
      deleteLinkAria: 'Delete link',
      emptyLinks: 'No important links saved yet. Store your Drive, Notion, or reference URLs here.',
      linkTitleLabel: 'Link Title',
      linkUrlLabel: 'Link URL',
      linkFolderLabel: 'Folder / Category',
      linkDescLabel: 'Short Description',
      saveLinkBtn: 'Save Link',
      cancelBtn: 'Cancel',
    },
    finance: {
      balanceSheetTitle: (dateLabel) => `Balance Sheet · ${dateLabel}`,
      netWorth: 'Net worth',
      netWorthSub: 'Remaining wealth if all debts were settled today',
      assetsLabel: 'Assets',
      assetsOwned: 'owned',
      debtLabel: '- Liabilities',
      debtOwed: 'to be paid',
      assetsByOwner: 'Assets by owner',
      vsLastMonth: (prevMonth) => `vs end of ${prevMonth}`,
      viewFullSheet: 'View full balance sheet',
      menuTitle: 'Finance Menu',
      customize: 'Customize',
      menuLabels: {
        transaksi: 'Transactions',
        anggaran: 'Budgets',
        utang: 'Debts',
        goal: 'Savings Goals',
        aset: 'Assets',
        alokasi: 'Allocation',
        wallet: 'Wallets & Transfer',
        rutin: 'Recurring',
        laporan: 'Reports',
      },
      workspaceTitle: 'Finance Workspace',
      backHome: 'Home',
      walletsLabel: 'Wallet balance',
      assetsShort: 'Assets',
      show: 'Show',
      hide: 'Hide',
      recordTx: 'Add Transaction',
      sectionTabs: {
        ringkasan: 'Overview',
        transaksi: 'Transactions',
        anggaran: 'Budgets',
        goal: 'Savings Goals',
        aset: 'Assets',
        utang: 'Debts',
        wallet: 'Wallets',
        alokasi: 'Allocation',
        rutin: 'Recurring',
        laporan: 'Reports',
      },
      netWorthSummarySub: 'Active wallets + investments minus liabilities',
      incomeMonth: 'Monthly Income',
      incomeSub: 'Recorded across all wallets',
      expenseMonth: 'Monthly Expenses',
      expenseSub: 'Includes recurring items',
      routineTxTitle: 'Recurring Transactions',
      recentTxTitle: 'Recent Transactions',
      recordsCount: (n) => `${n} records`,
      budgetsTitle: 'Category Budgets',
      usedOf: (used, limit) => `Used ${used} of ${limit}`,
      goalsTitle: 'Savings Goals',
      targetPrefix: 'Target',
      collected: (saved, target, pct) => `Saved ${saved} / ${target} (${pct}%)`,
      walletsTitle: 'Wallets',
      ownerPrefix: 'Owner',
      assetsTitle: 'Assets & Investments',
      debtsTitle: 'Debts & Receivables',
      debtPayable: 'Payable',
      debtReceivable: 'Receivable',
      duePrefix: 'Due',
      settled: 'Settled',
      markSettled: 'Mark Settled',
      openingBalanceBtn: 'Opening Balance',
      openingBalanceTitle: 'Set Opening Balance & Wallets',
      openingBalanceSub:
        'Enter the opening balance for an existing wallet or add a new account to start tracking your finances.',
      walletNameLabel: 'Wallet / Account Name',
      walletNamePh: 'e.g. Primary Bank, Cash, E-Wallet',
      ownerLabel: 'Owner',
      ownerPh: 'e.g. Personal / Joint',
      initialBalanceLabel: 'Opening Balance (Rp)',
      saveBalanceBtn: 'Save Balance',
      addWalletBtn: 'Add Wallet & Opening Balance',
      editBalanceBtn: 'Edit Balance',
      deleteWalletBtn: 'Delete wallet',
      transferBtn: 'Transfer',
      transferTitle: 'Transfer Between Wallets',
      transferSub: 'Move funds between accounts without inflating your monthly expense totals.',
      fromWalletLabel: 'From Wallet',
      toWalletLabel: 'To Wallet',
      transferAmountLabel: 'Transfer Amount (Rp)',
      transferSameWalletErr: 'Choose a destination wallet different from the source wallet.',
      transferInsufficientErr: 'Insufficient balance in the source wallet.',
      transferInvalidAmountErr: 'Enter a transfer amount greater than Rp 0.',
      needTwoWalletsHint: 'Add at least 2 wallets to transfer funds between accounts.',
      editTxTitle: 'Edit Transaction',
      txDescLabel: 'Transaction Description',
      txTypeLabel: 'Type',
      txAmountLabel: 'Amount (Rp)',
      txCategoryLabel: 'Category',
      txWalletLabel: 'Wallet',
      txDateLabel: 'Date',
      txRoutineLabel: 'Mark as recurring transaction',
      addBudgetBtn: 'Add Budget',
      addBudgetTitle: 'Add Category Budget',
      editBudgetTitle: 'Edit Budget',
      budgetNameLabel: 'Budget Category Name',
      budgetNamePh: 'e.g. Groceries, Transport',
      budgetLimitLabel: 'Budget Limit (Rp)',
      budgetSpentLabel: 'Amount Spent (Rp)',
      addGoalBtn: 'Add Goal',
      addGoalTitle: 'Add Savings Goal',
      editGoalTitle: 'Edit Savings Goal',
      goalNameLabel: 'Goal Name',
      goalNamePh: 'e.g. Emergency Fund, Vacation',
      goalTargetLabel: 'Target Amount (Rp)',
      goalSavedLabel: 'Saved So Far (Rp)',
      goalDeadlineLabel: 'Target Date / Deadline',
      customDepositBtn: 'Deposit',
      depositAmountLabel: 'Deposit Amount (Rp)',
      depositTitle: 'Add Funds to Goal',
      addAssetBtn: 'Add Asset',
      addAssetTitle: 'Add Asset & Investment',
      editAssetTitle: 'Edit Asset & Investment',
      assetNameLabel: 'Asset Name',
      assetNamePh: 'e.g. Index Fund, Gold',
      assetKindLabel: 'Asset Type',
      assetKindPh: 'e.g. Mutual Fund, Stocks, Gold',
      assetValueLabel: 'Current Value (Rp)',
      addDebtBtn: 'Add Debt / Receivable',
      addDebtTitle: 'Record Debt or Receivable',
      editDebtTitle: 'Edit Debt / Receivable',
      debtTitleLabel: 'Description',
      debtTitlePh: 'e.g. Laptop Installment / Loan to Friend',
      debtAmountLabel: 'Amount (Rp)',
      debtKindLabel: 'Record Type',
      debtPayableOption: 'Debt (Payable)',
      debtReceivableOption: 'Receivable (Owed to You)',
      debtDueLabel: 'Due Date',
      editBtn: 'Edit',
      deleteBtn: 'Delete',
      saveBtn: 'Save',
      cancelBtn: 'Cancel',
      emptyWallets: 'No wallets yet. Click "Opening Balance" to set your starting funds.',
      emptyTx: 'No transactions recorded yet.',
      emptyBudgets: 'No category budgets set yet.',
      emptyGoals: 'No savings goals added yet.',
      emptyAssets: 'No investment assets recorded yet.',
      emptyDebts: 'No debts or receivables recorded.',
      txSearchPh: 'Search description or category...',
      txTypeAll: 'All',
      txTypeIn: 'Income',
      txTypeOut: 'Expense',
      allWalletsOption: 'All Wallets',
      clearFilters: 'Reset Filters',
      exportCsvBtn: 'Export CSV',
      filteredInLabel: 'In',
      filteredOutLabel: 'Out',
      dashboard: {
        cashflowChartTitle: 'Cashflow & Net Worth Trend',
        cashflowChartSub: 'Tap or hover any month bar to inspect monthly changes',
        modeCashflow: '6-Month Cashflow',
        modeNetWorth: 'Net Worth Growth',
        legendIncome: 'Income',
        legendExpense: 'Expenses',
        legendSurplus: 'Net surplus',
        selectedMonthLabel: (monthYear) => `${monthYear} Breakdown`,
        surplusLabel: 'Surplus',
        deficitLabel: 'Deficit',
        momChangeLabel: 'vs prev month',
        allocationTitle: 'Spending & Asset Mix',
        allocationSub: 'Distribution across major categories',
        modeExpenses: 'Expenses',
        modeAssets: 'Asset Mix',
        totalLabel: 'Total',
        emptyAllocation: 'No expense transactions recorded this month.',
        kpiSavingsRate: 'Savings Rate',
        kpiSavingsHealthy: 'Healthy (≥ 20%)',
        kpiSavingsTight: 'Watch pace',
        kpiNetCashflow: 'Net Cashflow',
        kpiNetCashflowSub: 'Income minus expenses this month',
        kpiNetWorthGrowth: 'Net Worth Change',
        kpiGrowthSub: 'Change vs end of last month',
        kpiDebtRatio: 'Debt-to-Asset',
        kpiDebtFree: 'Debt-free',
        kpiDebtSafe: 'Healthy (< 30%)',
        kpiDebtWatch: 'Prioritize payoff',
        reportTitle: 'Automated Report & Budget Pacing',
        reportSub: 'Key takeaways generated live from your transactions, budgets, and goals',
        budgetStatusSafe: 'On track',
        budgetStatusNear: 'Near limit',
        budgetStatusOver: 'Over limit',
        insightTopExpense: (category, pct) =>
          `Largest spending category is ${category} (${pct}% of monthly expenses).`,
        insightSavingsPace: (rate, surplus) =>
          `You are saving ${rate}% of monthly income with a net cashflow of ${surplus}.`,
        insightGoalProgress: (title, pct) =>
          `Savings goal "${title}" has reached ${pct}% of its target.`,
        liquidWalletGroup: 'Liquid Wallets & Cash',
        otherCategory: 'Other',
      },
    },
    customizer: {
      title: 'Module & Layout Studio',
      activeSummary: (active, total) => `${active} of ${total} modules active on Home`,
      tabCustomize: 'Customize Modules',
      tabArchitecture: 'Design Architecture',
      light: 'Light',
      dark: 'Dark',
      presetsHeading: '1. Choose a Profile Preset',
      presetsSub: 'Apply a curated module layout matched to your daily workflow.',
      modulesCount: (n) => `${n} modules`,
      visibilityHeading: '2. Toggle Visibility, Order & Size',
      visibilitySub:
        'Disabling a module only hides it from Home—all your data remains intact.',
      compact: 'Compact',
      wide: 'Wide',
      resetDefault: 'Reset Default',
      done: 'Done',
      archTitle: `${APP_NAME} Modular Interface Architecture`,
      archDesc:
        'Unifies productivity, schedule, notes, and personal finance in one customizable canvas with light/dark themes, bilingual ID/EN support, and local security lock.',
      archLayers: [
        {
          title: '01. Adaptive Navigation Layer',
          desc: 'Thumb-zone bottom bar on mobile and clean three-zone top bar on desktop.',
        },
        {
          title: '02. Block-Based Home Canvas',
          desc: 'Every module (Tasks, Calendar, Notes, and Finance) can be reordered, resized, or hidden.',
        },
      ],
      moduleMeta: {
        focus_hero: {
          title: 'Summary & Focus',
          description: 'Daily greeting, task completion progress, and integrated Pomodoro focus timer.',
          category: 'productivity',
        },
        shortcuts_grid: {
          title: 'Home Shortcuts',
          description: 'Quick-launch icon grid to jump into any active workspace section in one tap.',
          category: 'productivity',
        },
        agenda_today: {
          title: "Today's Agenda & Tasks",
          description: "Checklist of today's priority tasks with project labels and due times.",
          category: 'productivity',
        },
        upcoming_deadlines: {
          title: 'Upcoming & Routines',
          description: 'Upcoming project deadlines and recurring maintenance schedules.',
          category: 'schedule',
        },
        mini_calendar: {
          title: 'Calendar & Schedule',
          description: 'Interactive monthly calendar with category dots and daily agenda items.',
          category: 'schedule',
        },
        habits_goals: {
          title: 'Goals & Habits',
          description: 'Daily habit check-ins and weekly consistency progress bars.',
          category: 'productivity',
        },
        notes_journal: {
          title: 'Notes & Reflections',
          description: 'Pinned knowledge notes, meeting summaries, and daily reflections.',
          category: 'notes',
        },
        important_links: {
          title: 'Important Links',
          description: 'Bookmark repository for Google Drive docs, research, and resources.',
          category: 'notes',
        },
        finance_overview: {
          title: 'Finance & Balance Sheet',
          description: 'Net worth overview, assets vs debts, transactions, budgets, goals, and assets.',
          category: 'finance',
        },
      },
      presetMeta: {
        seimbang: {
          name: 'Balanced Daily',
          audience: 'Everyday All-in-One',
          summary:
            'Combines daily agenda, net worth overview, routine reminders, calendar, and reflections.',
        },
        eksekutif: {
          name: 'Schedule & Meetings',
          audience: 'Managers & Leads',
          summary:
            'Prioritizes daily calendar, project deadlines, meeting notes, and reference links.',
        },
        deepwork: {
          name: 'Focus & Study',
          audience: 'Students & Creators',
          summary:
            'Highlights focus timer, daily task list, habit tracker, and knowledge notes.',
        },
        minimalis: {
          name: 'Calm Minimalist',
          audience: 'Distraction-Free',
          summary:
            'Shows only three essential blocks: daily focus summary, agenda, and quick notes.',
        },
      },
    },
    quickCapture: {
      title: 'Quick Capture',
      tabs: {
        tugas: 'Task',
        jadwal: 'Event',
        catatan: 'Note',
        keuangan: 'Finance',
        tautan: 'Link',
      },
      nameLabels: {
        tugas: 'Task Name',
        jadwal: 'Event Title',
        catatan: 'Note Title',
        keuangan: 'Transaction Description',
        tautan: 'Link Title',
      },
      placeholders: {
        tugas: 'e.g. Finalize design proposal',
        jadwal: 'e.g. Product review meeting',
        catatan: 'e.g. New feature ideas',
        keuangan: 'e.g. Monthly groceries',
        tautan: 'e.g. Design System Guide',
      },
      txType: 'Type',
      expense: 'Expense',
      income: 'Income',
      amount: 'Amount (Rp)',
      wallet: 'Wallet',
      category: 'Category',
      date: 'Date',
      time: 'Time',
      project: 'Project / Label',
      priority: 'Priority',
      priorityOptions: { tinggi: 'High', sedang: 'Medium', rendah: 'Low' },
      makeRoutine: 'Repeat as a routine / recurring reminder',
      location: 'Location / Link',
      noteKind: 'Type',
      folder: 'Folder',
      noteBody: 'Note Content',
      urlLabel: 'Link URL',
      shortDesc: 'Short Description',
      linkFolderPh: 'e.g. Reference, Work, Research',
      categoryChipsExpense: ['Groceries', 'Food & Dining', 'Transport', 'Bills', 'Health'],
      categoryChipsIncome: ['Salary', 'Bonus', 'Freelance', 'Investments'],
      cancel: 'Cancel',
      save: 'Save',
    },
    settings: {
      usernameLabel: 'User / Workspace Name',
      onboardingBtnTitle: 'Welcome Setup & Starter Profile',
      onboardingBtnSub: 'Update your display name, pick a starter layout, or choose demo vs clean start',
      share: {
        title: `Share ${APP_NAME} with Friends`,
        sub: 'Invite others to try this modular workspace or copy your daily progress streak without exposing financial numbers.',
        shareAppBtn: 'Share App',
        copyInviteBtn: 'Copy Invite',
        copyProgressBtn: 'Copy Daily Recap',
        inviteText: (url) =>
          `I'm using ${APP_NAME} to organize tasks, schedule, notes, and personal finance in one customizable offline-ready workspace. Try it here: ${url}`,
        progressText: (name, done, total, streak, url) =>
          `${name}'s daily recap on ${APP_NAME}: ${done}/${total} tasks done, ${streak}-day habit streak! ${url}`,
        copiedToast: 'Copied to clipboard.',
        sharedToast: 'Ready to share!',
        shareFailed: 'Could not copy to clipboard.',
      },
      financeShortcutTitle: 'Open Finance Workspace & Balance Sheet',
      financeShortcutSub: 'Manage transactions, wallet transfers, budgets, and reports anytime',
      languageTitle: 'App Language',
      languageSub: 'Switch the entire interface between Bahasa Indonesia and English',
      themeTitle: 'Display Theme',
      themeSub: 'Choose comfortable Light or Dark appearance',
      light: 'Light',
      dark: 'Dark',
      modulesTitle: 'Modules & Layout',
      modulesSub: (count, preset) => `${count} active modules · ${preset} profile`,
      presetCustom: 'Custom',
      quickPresetTitle: 'Quick Profile Preset',
      quickPresetSub: 'Switch ready-to-use module combinations anytime',
      securityTitle: 'Security & App Lock',
      securityActive: 'Active · Password encrypted locally on device',
      securityInactive:
        'Not active · Protect your notes and finances with password & fingerprint',
      lockNow: 'Lock Now',
      currentPassword: 'Current Password (required to change or disable lock)',
      currentPasswordPh: 'Enter current password...',
      newPassword: 'New Password',
      createPassword: 'Create Password',
      passwordPh: 'Minimum 4 characters',
      confirmPassword: 'Confirm Password',
      confirmPasswordPh: 'Repeat password',
      updatePassword: 'Update Password',
      enablePassword: 'Enable Password Lock',
      disableLock: 'Disable Lock',
      biometricTitle: 'Unlock with Fingerprint / Biometric',
      biometricSupported: 'Device supports browser biometric authentication (WebAuthn)',
      biometricUnsupported:
        'Use Chrome on Android or a laptop with Touch ID / Windows Hello',
      biometricActive: 'Fingerprint Active',
      biometricRegister: 'Register Fingerprint',
      resetTitle: 'Reset Demo (Clear All Data)',
      resetSub: 'Permanently clear all demo tasks, schedule, notes, and finance data to start empty',
      feedback: {
        minLen: 'Password must be at least 4 characters.',
        mismatch: 'Password confirmation does not match.',
        wrongOld: 'Current password is incorrect.',
        saved: 'Password lock saved and encrypted locally.',
        needCurrentToDisable: 'Enter your current password to disable app lock.',
        wrongCurrent: 'Current password is incorrect.',
        disabled: 'App lock disabled.',
        needPasswordFirst: 'Create a password first before enabling fingerprint unlock.',
        bioDisabled: 'Fingerprint unlock disabled.',
        bioSuccess: 'Device fingerprint / biometric registered successfully.',
        bioFail: 'Failed to register fingerprint.',
      },
      syncBackup: {
        sectionTitle: 'Backup & Google Drive Sync',
        sectionSub:
          'Back up your workspace to your personal Google Drive or export a local JSON file.',
        connectedAs: (email) => `Signed in as ${email}`,
        reauthHint: (email) =>
          `Signed in as ${email} — sign in again with Google to unlock Drive access for this session.`,
        notConnected: 'Not connected to a Google account.',
        signInGoogle: 'Sign in with Google',
        signOutGoogle: 'Sign Out',
        backupToDrive: 'Back Up to Google Drive',
        restoreFromDrive: 'Restore from Drive',
        refreshDrive: 'Check Backup',
        driveFound: (date) => `Drive backup found · updated ${date}`,
        driveNotFound: `No ${APP_NAME} backup file found in this Google Drive yet.`,
        localTitle: 'Local Backup File (JSON)',
        localSub: 'Export or restore your workspace offline anytime without signing in.',
        exportJson: 'Export JSON',
        importJson: 'Import JSON',
        confirmTitle: 'Confirm Data Update',
        confirmDriveOverwrite: (fileName, lastModified) =>
          `Update and overwrite "${fileName}" in your Google Drive (last modified ${lastModified}) with your current workspace data?`,
        confirmDriveRestore: (date, tasks, notes, txs) =>
          `Restore workspace from Google Drive backup (${date})? Your current local data will be replaced with ${tasks} tasks, ${notes} notes, and ${txs} transactions.`,
        confirmLocalImport: (date, tasks, notes, txs) =>
          `Import local backup file (${date})? Current workspace data will be replaced with ${tasks} tasks, ${notes} notes, and ${txs} transactions.`,
        confirmResetStep1Title: 'Verification 1 of 2 · Clear Demo Data',
        confirmResetStep1:
          'Do you want to delete all demo data (tasks, schedule, notes, habits, links, and all financial records) so the app starts completely empty?',
        confirmResetStep1Yes: 'Yes, Continue',
        confirmResetStep2Title: 'Verification 2 of 2 · Final Confirmation',
        confirmResetStep2:
          'Second verification: All data will be permanently cleared to zero unless you have a backup. Proceed to delete everything?',
        confirmResetStep2Yes: 'Yes, Delete Everything',
        confirmBtn: 'Yes, Proceed',
        cancelBtn: 'Cancel',
        statusResetDone: 'All demo data has been cleared. Your workspace is now empty and ready.',
        statusExported: 'Backup JSON file downloaded to your device.',
        statusImported: 'Workspace restored from local JSON backup.',
        statusDriveSaved: 'Workspace backed up to your Google Drive.',
        statusDriveRestored: 'Workspace restored from Google Drive backup.',
        statusSignedIn: (email) => `Signed in with Google (${email}).`,
        statusSignedOut: 'Signed out of Google account.',
        errInvalidFile: 'Invalid or corrupted JSON backup file.',
        errAuthFailed: 'Google sign-in was cancelled or failed. Please try again.',
        errDriveAction: 'Could not reach Google Drive. Please check your connection and try again.',
        errNoDriveBackup: 'No backup file found on Google Drive yet.',
        errSessionExpired: 'Google Drive session expired. Please click Sign in with Google again.',
      },
    },
    lockScreen: {
      title: `${APP_NAME} Locked`,
      subtitle: (name) => `Enter password to unlock ${name}'s workspace.`,
      passwordLabel: 'App Password',
      passwordPh: 'Enter password...',
      unlockBtn: 'Unlock App',
      checking: 'Verifying...',
      waitSeconds: (s) => `Wait ${s}s`,
      biometricBtn: 'Unlock with Fingerprint / Biometric',
      tooManyAttempts: 'Too many failed attempts. Wait 15 seconds.',
      wrongPassword: 'Incorrect password. Please try again.',
      bioFailed: 'Fingerprint verification failed.',
    },
    pwa: {
      offlineBanner: 'Offline Mode Active — Changes are saved locally on this device',
      offlineSub: 'Google Drive sync will resume once your connection returns.',
      onlineLabel: 'Online',
      offlineLabel: 'Offline',
      cacheReady: 'Offline cache & automatic module updates active',
      sectionTitle: 'Android & Web App (PWA)',
      sectionSub:
        'Install DayFlow to your Android home screen or desktop for full-screen launch, offline access, and automatic module updates.',
      installedBadge: 'Installed as Standalone App',
      installedDesc:
        'DayFlow is running in standalone app mode without browser chrome and receives updates automatically.',
      installPromptTitle: 'Ready to install on your device',
      installPromptDesc:
        'Install DayFlow in one tap for a home-screen icon, standalone window, and reliable offline usage.',
      installBtn: 'Install DayFlow App',
      iosBtn: 'How to Install on iPhone / iPad',
      iosTitle: 'Install DayFlow on iOS Safari',
      iosSteps: [
        'Tap the Share icon in the Safari bottom toolbar.',
        'Scroll down and choose "Add to Home Screen".',
        'Tap "Add" in the top-right corner to place DayFlow on your home screen.',
      ],
      androidGuideTitle: 'Install Steps on Android (Chrome / Edge)',
      androidSteps: [
        'Open the live DayFlow web URL directly in Android Chrome (outside an embedded preview frame).',
        'Tap the three-dot menu (⋮) in the top-right corner.',
        'Choose "Install app" or "Add to Home screen" and confirm.',
      ],
      webDesktopTitle: 'Web Base & Desktop Mode',
      webDesktopDesc:
        'On desktop Chrome or Edge, click the install icon in the address bar to launch DayFlow in its own app window.',
      apkNoteTitle: 'Android APK Packaging Ready',
      apkNoteDesc:
        'Native Android packaging config (appId: app.dayflow.workspace) is included for Capacitor or Trusted Web Activity (TWA) APK builds.',
      homePromptTitle: 'Install DayFlow to Home Screen',
      homePromptDesc: 'Launch faster in standalone app mode and keep working offline.',
      homePromptBtn: 'Install',
      closeBtn: 'Close',
    },
    onboarding: {
      title: `Welcome to ${APP_NAME}`,
      subtitle: 'Personalize your workspace in 10 seconds. Every option can be changed anytime.',
      stepNameLabel: '1. What should we call you?',
      stepNamePh: 'Enter your name...',
      stepPresetLabel: '2. Pick your Home layout style',
      stepDataLabel: '3. How would you like to start?',
      dataDemoTitle: 'Start with Sample Data',
      dataDemoSub: 'Explore realistic tasks, schedule, notes, and finance entries right away.',
      dataEmptyTitle: 'Start Clean (Empty)',
      dataEmptySub: 'Begin with a blank slate and enter only your own real data.',
      startBtn: 'Enter Workspace',
      skipBtn: 'Skip',
    },
    toasts: {
      taskCreated: 'New task added.',
      eventCreated: 'Event scheduled.',
      noteCreated: 'New note saved.',
      txCreated: 'Transaction recorded.',
      linkCreated: 'Important link saved.',
      updated: 'Changes saved.',
      deleted: 'Item deleted.',
      transferDone: 'Wallet transfer completed.',
      onboardingDone: 'Your workspace is ready!',
      presetApplied: 'Layout preset applied.',
      csvExported: 'Transactions CSV downloaded.',
      clearedCompleted: 'Completed tasks cleared.',
    },
    globalSearch: {
      title: 'Quick Workspace Search',
      placeholder: 'Search tasks, events, notes, links, or transactions...',
      emptyQuery: 'Start typing to search across all your tasks, schedule, notes, links, and financial records.',
      noResults: 'No matching items found across your workspace.',
      sections: {
        tasks: 'Tasks',
        events: 'Schedule & Events',
        notes: 'Notes & Reflections',
        links: 'Important Links',
        transactions: 'Transactions',
      },
      shortcutHint: 'Tip: Press Ctrl+K or Cmd+K anytime to open quick search.',
      closeBtn: 'Close',
    },
  },
};
