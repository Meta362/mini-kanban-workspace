import type { Locale } from "@/lib/i18n/types";
import type { WorkspaceRole } from "@/lib/kanban/permissions";
import type { TaskPriority } from "@/lib/kanban/types";

export interface Messages {
  common: {
    brandName: string;
    demoMode: string;
    tryDemo: string;
    signIn: string;
    signOut: string;
    createAccount: string;
    workspaces: string;
    backHome: string;
    cancel: string;
    save: string;
    saving: string;
    delete: string;
    deleting: string;
    rename: string;
    edit: string;
    close: string;
    loading: string;
    dismiss: string;
    switchLanguage: string;
    toggleTheme: string;
    lightMode: string;
    darkMode: string;
    roles: Record<WorkspaceRole, string>;
    priorities: Record<TaskPriority, string>;
  };
  home: {
    heroBadge: string;
    heroTitle: string;
    heroSubtitle: string;
    primaryCta: string;
    secondaryCta: string;
    previewWorkspace: string;
    previewBoard: string;
    previewColumns: [string, string, string];
    previewTasks: [
      { title: string; priority: TaskPriority; assignee: string },
      { title: string; priority: TaskPriority; assignee: string },
      { title: string; priority: TaskPriority; assignee: string },
    ];
    features: [
      { title: string; description: string },
      { title: string; description: string },
      { title: string; description: string },
      { title: string; description: string },
    ];
    readyBadge: string;
    stackNote: string;
  };
  demo: {
    sandboxBanner: string;
    switchBoardAria: string;
    roleLabel: string;
    roleAria: string;
    actingAs: string;
    resetDemo: string;
    totalTasks: string;
    urgentTasks: string;
    completedTasks: string;
    loadingDemo: string;
  };
  kanban: {
    searchPlaceholder: string;
    searchAria: string;
    allStatuses: string;
    filterByStatusAria: string;
    allPriorities: string;
    filterByPriorityAria: string;
    allAssignees: string;
    unassigned: string;
    filterByAssigneeAria: string;
    clearFilters: string;
    shortcutNew: string;
    shortcutSearch: string;
    shortcutClose: string;
    newTaskButton: string;
    filteredNotice: string;
    addColumnButton: string;
    newColumnPlaceholder: string;
    newColumnAria: string;
    addColumnSubmit: string;
    noColumnsViewer: string;
    columnNameAria: string;
    reorderColumnAria: string;
    deleteColumnAria: string;
    dropTasksHere: string;
    noTasks: string;
    addTaskButton: string;
    taskTitlePlaceholder: string;
    taskTitleAria: string;
    taskPriorityAria: string;
    addTaskSubmit: string;
    deleteTaskAria: string;
    quickCreateAria: string;
    quickCreateTitle: string;
    closeQuickCreateAria: string;
    titleLabel: string;
    titlePlaceholder: string;
    statusLabel: string;
    priorityLabel: string;
    createTaskSubmit: string;
    taskDetailsAria: string;
    taskDetailsTitle: string;
    readOnlyBadge: string;
    closeTaskDetailsAria: string;
    assigneeLabel: string;
    dueDateLabel: string;
    descriptionLabel: string;
    descriptionPlaceholder: string;
    deleteTaskButton: string;
    savedNotice: string;
    saveChangesButton: string;
    commentsHeading: string;
    noComments: string;
    memberFallback: string;
    editCommentAria: string;
    newCommentPlaceholder: string;
    newCommentAria: string;
    postingComment: string;
    postComment: string;
    errors: {
      titleRequired: string;
      reorderColumnFailed: string;
      moveTaskFailed: string;
      createColumnFailed: string;
      renameColumnFailed: string;
      deleteColumnFailed: string;
      createTaskFailed: string;
      deleteTaskFailed: string;
      updateTaskFailed: string;
      loadCommentsFailed: string;
      postCommentFailed: string;
      updateCommentFailed: string;
      deleteCommentFailed: string;
    };
  };
  auth: {
    signInTitle: string;
    signInSubtitle: string;
    createAccountTitle: string;
    createAccountSubtitle: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholderSignIn: string;
    passwordPlaceholderRegister: string;
    confirmPasswordLabel: string;
    confirmPasswordPlaceholder: string;
    signingIn: string;
    creatingAccount: string;
    needAccount: string;
    createOne: string;
    alreadyHaveAccount: string;
    callbackFailed: string;
  };
  workspaces: {
    pageTitle: string;
    pageSubtitle: string;
    loadingWorkspaces: string;
    loadingWorkspace: string;
    loadingBoard: string;
    loadingMembers: string;
    allWorkspacesOption: string;
    switchWorkspaceAria: string;
    dbNotConfiguredTitle: string;
    dbNotConfiguredBody: string;
    emptyWorkspacesTitle: string;
    emptyWorkspacesBody: string;
    boardSingular: string;
    boardPlural: string;
    createWorkspaceTitle: string;
    createWorkspaceSubtitle: string;
    workspaceNameLabel: string;
    workspaceNamePlaceholder: string;
    slugLabel: string;
    slugPlaceholder: string;
    creatingWorkspace: string;
    createWorkspaceButton: string;
    tabBoards: string;
    tabMembers: string;
    navAria: string;
    newBoardLabel: string;
    newBoardPlaceholder: string;
    creatingBoard: string;
    createBoardButton: string;
    noBoardsTitle: string;
    noBoardsManage: string;
    noBoardsViewer: string;
    createdPrefix: string;
    openBoard: string;
    boardTitleAria: string;
    backToWorkspace: string;
    roleBadgePrefix: string;
    membersSubtitle: string;
    inviteMemberTitle: string;
    inviteMemberSubtitle: string;
    memberEmailAria: string;
    memberEmailPlaceholder: string;
    memberRoleAria: string;
    addingMember: string;
    addMemberButton: string;
    workspaceMembersTitle: string;
    youBadge: string;
    joinedPrefix: string;
    updateButton: string;
    updatingButton: string;
    leaveButton: string;
    removeButton: string;
    removingButton: string;
    settingsTitle: string;
    dangerZoneTitle: string;
    dangerZoneDescPrefix: string;
    dangerZoneDescSuffix: string;
    confirmWorkspaceNameAria: string;
    deleteWorkspaceButton: string;
  };
  recovery: {
    errorTag: string;
    errorTitle: string;
    errorBody: string;
    referenceLabel: string;
    tryAgain: string;
    notFoundTag: string;
    notFoundTitle: string;
    notFoundBody: string;
  };
}

const KM_MESSAGES: Messages = {
  common: {
    brandName: "Kanban Workspace",
    demoMode: "សាកល្បង Demo",
    tryDemo: "សាកល្បង Demo",
    signIn: "ចូលប្រើប្រាស់",
    signOut: "ចាកចេញ",
    createAccount: "បង្កើតគណនី",
    workspaces: "កន្លែងធ្វើការ",
    backHome: "ត្រឡប់ទៅទំព័រដើម",
    cancel: "បោះបង់",
    save: "រក្សាទុក",
    saving: "កំពុងរក្សាទុក...",
    delete: "លុប",
    deleting: "កំពុងលុប...",
    rename: "ប្ដូរឈ្មោះ",
    edit: "កែសម្រួល",
    close: "បិទ",
    loading: "កំពុងផ្ទុក...",
    dismiss: "បិទ",
    switchLanguage: "ប្ដូរភាសា",
    toggleTheme: "ប្ដូរពន្លឺ/ងងឹត",
    lightMode: "ផ្ទៃភ្លឺ",
    darkMode: "ផ្ទៃងងឹត",
    roles: {
      owner: "ម្ចាស់ (Owner)",
      admin: "អ្នកគ្រប់គ្រង (Admin)",
      member: "សមាជិក (Member)",
      viewer: "អ្នកមើល (Viewer)",
    },
    priorities: {
      low: "ទាប",
      medium: "មធ្យម",
      high: "ខ្ពស់",
      urgent: "បន្ទាន់",
    },
  },
  home: {
    heroBadge: "រចនាឡើងសម្រាប់ក្រុមការងារឌីជីថលនៅកម្ពុជា",
    heroTitle: "គ្រប់គ្រងការងារក្រុម និងគម្រោងដោយរលូនក្នុងមួយកន្លែង",
    heroSubtitle:
      "កម្មវិធី Kanban បែបទំនើប និងស្រាលសម្រាប់ក្រុមអភិវឌ្ឍន៍ និងភ្នាក់ងារឌីជីថលនៅភ្នំពេញ — គាំទ្រ Drag & Drop ភាសាខ្មែរ/អង់គ្លេស និងសិទ្ធិសមាជិក RBAC។",
    primaryCta: "សាកល្បង Demo ឥឡូវនេះ",
    secondaryCta: "បង្កើតគណនីថ្មី",
    previewWorkspace: "ភ្នំពេញ ឌីជីថល",
    previewBoard: "ផែនការផលិតផល",
    previewColumns: ["រង់ចាំធ្វើ", "កំពុងអនុវត្ត", "បានបញ្ចប់"],
    previewTasks: [
      { title: "ភ្ជាប់ប្រព័ន្ធទូទាត់ ABA PayWay & KHQR", priority: "urgent", assignee: "សុខា" },
      { title: "បង្កើត Telegram Bot ជូនដំណឹងការបញ្ជាទិញ", priority: "high", assignee: "ដារ៉ា" },
      { title: "រចនា UX/UI ភាសាខ្មែរ និង English", priority: "medium", assignee: "បុប្ផា" },
    ],
    features: [
      {
        title: "អូស និងទម្លាក់រហ័ស (Drag & Drop)",
        description: "ប្រើ Fractional Indexing ដើម្បីផ្លាស់ទីកាតដោយរលូន និង Optimistic UI។",
      },
      {
        title: "សុវត្ថិភាព RBAC + Supabase RLS",
        description: "បែងចែកសិទ្ធិ Owner, Admin, Member និង Viewer យ៉ាងច្បាស់លាស់។",
      },
      {
        title: "ស្វែងរក និងផ្លូវកាត់ (C, /, Esc)",
        description: "តម្រងស្វែងរកភ្ជាប់ URL ងាយស្រួលចែករំលែកតំណ និងប្រើ Keyboard រហ័ស។",
      },
      {
        title: "គាំទ្រភាសាខ្មែរ និង English",
        description: "ប្ដូរភាសា និងផ្ទៃភ្លឺ/ងងឹតបានគ្រប់ទំព័រ ដោយប្រើពុម្ពអក្សរ Kantumruy Pro។",
      },
    ],
    readyBadge: "អាចសាកល្បង Demo ភ្លាមៗ — មិនបាច់ចុះឈ្មោះជាមុន",
    stackNote: "បច្ចេកវិទ្យា $0: Next.js • TypeScript • Tailwind CSS • Drizzle ORM • Supabase",
  },
  demo: {
    sandboxBanner:
      "បរិវេណសាកល្បង (Sandbox) — រាល់ការកែប្រែត្រូវបានរក្សាទុកក្នុង Browser របស់អ្នក។ សាកប្ដូរតួនាទីដើម្បីពិនិត្យសិទ្ធិ RBAC។",
    switchBoardAria: "ប្ដូរក្ដារ Demo",
    roleLabel: "តួនាទី៖",
    roleAria: "តួនាទី Demo",
    actingAs: "កំពុងប្រើជា៖",
    resetDemo: "កំណត់ Demo ឡើងវិញ",
    totalTasks: "ការងារសរុប",
    urgentTasks: "បន្ទាន់",
    completedTasks: "បានបញ្ចប់",
    loadingDemo: "កំពុងផ្ទុកក្ដារ Demo...",
  },
  kanban: {
    searchPlaceholder: "ស្វែងរកការងារ... (ចុច /)",
    searchAria: "ស្វែងរកការងារ",
    allStatuses: "គ្រប់ស្ថានភាព",
    filterByStatusAria: "តម្រងតាមស្ថានភាព",
    allPriorities: "គ្រប់កម្រិតអាទិភាព",
    filterByPriorityAria: "តម្រងតាមអាទិភាព",
    allAssignees: "គ្រប់អ្នកទទួលខុសត្រូវ",
    unassigned: "មិនទាន់មានអ្នកទទួល",
    filterByAssigneeAria: "តម្រងតាមអ្នកទទួលខុសត្រូវ",
    clearFilters: "សម្អាតតម្រង",
    shortcutNew: "ថ្មី",
    shortcutSearch: "ស្វែងរក",
    shortcutClose: "បិទ",
    newTaskButton: "+ ការងារថ្មី",
    filteredNotice: "កំពុងបង្ហាញការងារតាមតម្រង — សូមសម្អាតតម្រងដើម្បីអូស និងរៀបចំលំដាប់។",
    addColumnButton: "+ បន្ថែមជួរឈរ",
    newColumnPlaceholder: "ឈ្មោះជួរឈរ...",
    newColumnAria: "ឈ្មោះជួរឈរថ្មី",
    addColumnSubmit: "បន្ថែម",
    noColumnsViewer: "មិនទាន់មានជួរឈរនៅឡើយទេ។ សូមទាក់ទងម្ចាស់ ឬអ្នកគ្រប់គ្រងកន្លែងធ្វើការដើម្បីបន្ថែមជួរឈរ។",
    columnNameAria: "ឈ្មោះជួរឈរ",
    reorderColumnAria: "រៀបចំលំដាប់ជួរឈរ",
    deleteColumnAria: "លុបជួរឈរ",
    dropTasksHere: "ទម្លាក់ការងារនៅទីនេះ",
    noTasks: "មិនមានការងារ",
    addTaskButton: "+ បន្ថែមការងារ",
    taskTitlePlaceholder: "ចំណងជើងការងារ...",
    taskTitleAria: "ចំណងជើងការងារ",
    taskPriorityAria: "កម្រិតអាទិភាពការងារ",
    addTaskSubmit: "បន្ថែម",
    deleteTaskAria: "លុបការងារ",
    quickCreateAria: "បង្កើតការងាររហ័ស",
    quickCreateTitle: "ការងារថ្មី",
    closeQuickCreateAria: "បិទផ្ទាំងបង្កើតការងាររហ័ស",
    titleLabel: "ចំណងជើង",
    titlePlaceholder: "តើត្រូវធ្វើអ្វីខ្លះ?",
    statusLabel: "ស្ថានភាព",
    priorityLabel: "កម្រិតអាទិភាព",
    createTaskSubmit: "បង្កើតការងារ",
    taskDetailsAria: "ព័ត៌មានលម្អិតការងារ",
    taskDetailsTitle: "ព័ត៌មានលម្អិតការងារ",
    readOnlyBadge: "បានត្រឹមអាន",
    closeTaskDetailsAria: "បិទព័ត៌មានលម្អិតការងារ",
    assigneeLabel: "អ្នកទទួលខុសត្រូវ",
    dueDateLabel: "ថ្ងៃកំណត់",
    descriptionLabel: "ការពិពណ៌នា",
    descriptionPlaceholder: "បន្ថែមកំណត់ចំណាំ លក្ខខណ្ឌ ឬតំណភ្ជាប់...",
    deleteTaskButton: "លុបការងារ",
    savedNotice: "បានរក្សាទុក",
    saveChangesButton: "រក្សាទុកការកែប្រែ",
    commentsHeading: "មតិយោបល់",
    noComments: "មិនទាន់មានមតិយោបល់នៅឡើយទេ។ សូមសរសេរខាងក្រោម។",
    memberFallback: "សមាជិក",
    editCommentAria: "កែសម្រួលមតិយោបល់",
    newCommentPlaceholder: "សរសេរមតិយោបល់...",
    newCommentAria: "មតិយោបល់ថ្មី",
    postingComment: "កំពុងបញ្ជូន...",
    postComment: "បញ្ជូនមតិ",
    errors: {
      titleRequired: "សូមបញ្ចូលចំណងជើងការងារ។",
      reorderColumnFailed: "មិនអាចផ្លាស់ប្ដូរលំដាប់ជួរឈរបានទេ។ ការកែប្រែត្រូវបានត្រឡប់វិញ។",
      moveTaskFailed: "មិនអាចផ្លាស់ទីការងារបានទេ។ ការកែប្រែត្រូវបានត្រឡប់វិញ។",
      createColumnFailed: "មិនអាចបង្កើតជួរឈរបានទេ។ ការកែប្រែត្រូវបានត្រឡប់វិញ។",
      renameColumnFailed: "មិនអាចប្ដូរឈ្មោះជួរឈរបានទេ។ ការកែប្រែត្រូវបានត្រឡប់វិញ។",
      deleteColumnFailed: "មិនអាចលុបជួរឈរបានទេ។ ការកែប្រែត្រូវបានត្រឡប់វិញ។",
      createTaskFailed: "មិនអាចបង្កើតការងារបានទេ។ ការកែប្រែត្រូវបានត្រឡប់វិញ។",
      deleteTaskFailed: "មិនអាចលុបការងារបានទេ។ ការកែប្រែត្រូវបានត្រឡប់វិញ។",
      updateTaskFailed: "មិនអាចកែប្រែការងារបានទេ។",
      loadCommentsFailed: "មិនអាចផ្ទុកមតិយោបល់បានទេ។",
      postCommentFailed: "មិនអាចបញ្ជូនមតិយោបល់បានទេ។",
      updateCommentFailed: "មិនអាចកែប្រែមតិយោបល់បានទេ។",
      deleteCommentFailed: "មិនអាចលុបមតិយោបល់បានទេ។",
    },
  },
  auth: {
    signInTitle: "ចូលប្រើប្រាស់",
    signInSubtitle: "ចូលទៅកាន់ក្ដារការងារ និងក្រុមរបស់អ្នក។",
    createAccountTitle: "បង្កើតគណនី",
    createAccountSubtitle: "ចាប់ផ្ដើមរៀបចំការងារ និងគម្រោងក្រុមក្នុងពេលប៉ុន្មានវិនាទី។",
    emailLabel: "អ៊ីមែល",
    emailPlaceholder: "sokha@ppdigital.kh",
    passwordLabel: "ពាក្យសម្ងាត់",
    passwordPlaceholderSignIn: "••••••••",
    passwordPlaceholderRegister: "យ៉ាងតិច ៨ តួអក្សរ",
    confirmPasswordLabel: "បញ្ជាក់ពាក្យសម្ងាត់",
    confirmPasswordPlaceholder: "វាយពាក្យសម្ងាត់ម្ដងទៀត",
    signingIn: "កំពុងចូលប្រើ...",
    creatingAccount: "កំពុងបង្កើតគណនី...",
    needAccount: "មិនទាន់មានគណនីមែនទេ?",
    createOne: "បង្កើតថ្មី",
    alreadyHaveAccount: "មានគណនីរួចហើយមែនទេ?",
    callbackFailed: "មិនអាចផ្ទៀងផ្ទាត់តំណភ្ជាប់បានទេ។ សូមសាកល្បងចូលប្រើម្ដងទៀត។",
  },
  workspaces: {
    pageTitle: "កន្លែងធ្វើការ",
    pageSubtitle: "ជ្រើសរើសកន្លែងធ្វើការដើម្បីគ្រប់គ្រងក្ដារ និងសមាជិក ឬបង្កើតថ្មី។",
    loadingWorkspaces: "កំពុងផ្ទុកកន្លែងធ្វើការ...",
    loadingWorkspace: "កំពុងផ្ទុកកន្លែងធ្វើការ...",
    loadingBoard: "កំពុងផ្ទុកក្ដារការងារ...",
    loadingMembers: "កំពុងផ្ទុកសមាជិក...",
    allWorkspacesOption: "គ្រប់កន្លែងធ្វើការ",
    switchWorkspaceAria: "ប្ដូរកន្លែងធ្វើការ",
    dbNotConfiguredTitle: "មិនទាន់បានកំណត់ការតភ្ជាប់មូលដ្ឋានទិន្នន័យ (Database)",
    dbNotConfiguredBody: "សូមបន្ថែម DATABASE_URL ទៅក្នុង .env.local ហើយដំណើរការ npm run db:push។",
    emptyWorkspacesTitle: "មិនទាន់មានកន្លែងធ្វើការនៅឡើយទេ",
    emptyWorkspacesBody: "សូមបង្កើតកន្លែងធ្វើការដំបូងរបស់អ្នកខាងក្រោម។",
    boardSingular: "ក្ដារ",
    boardPlural: "ក្ដារ",
    createWorkspaceTitle: "បង្កើតកន្លែងធ្វើការថ្មី",
    createWorkspaceSubtitle: "កន្លែងធ្វើការបែងចែកក្ដារ ការងារ និងសិទ្ធិក្រុមដោយឯករាជ្យ។",
    workspaceNameLabel: "ឈ្មោះកន្លែងធ្វើការ",
    workspaceNamePlaceholder: "ភ្នំពេញ ឌីជីថល",
    slugLabel: "URL Slug",
    slugPlaceholder: "phnom-penh-digital",
    creatingWorkspace: "កំពុងបង្កើត...",
    createWorkspaceButton: "បង្កើតកន្លែងធ្វើការ",
    tabBoards: "ក្ដារការងារ",
    tabMembers: "សមាជិក និងការកំណត់",
    navAria: "ម៉ឺនុយកន្លែងធ្វើការ",
    newBoardLabel: "ក្ដារថ្មី",
    newBoardPlaceholder: "ឧ. ផែនការផលិតផល",
    creatingBoard: "កំពុងបង្កើត...",
    createBoardButton: "បង្កើតក្ដារ",
    noBoardsTitle: "មិនទាន់មានក្ដារនៅឡើយទេ",
    noBoardsManage: "សូមបង្កើតក្ដារដំបូងខាងលើដើម្បីចាប់ផ្ដើម។",
    noBoardsViewer: "សូមស្នើម្ចាស់ ឬអ្នកគ្រប់គ្រងកន្លែងធ្វើការដើម្បីបង្កើតក្ដារ។",
    createdPrefix: "បានបង្កើត",
    openBoard: "បើកក្ដារ",
    boardTitleAria: "ចំណងជើងក្ដារ",
    backToWorkspace: "ត្រឡប់ទៅ",
    roleBadgePrefix: "តួនាទី៖",
    membersSubtitle: "គ្រប់គ្រងសិទ្ធិចូលប្រើ តួនាទីក្រុម និងការកំណត់កន្លែងធ្វើការ។",
    inviteMemberTitle: "អញ្ជើញសមាជិក",
    inviteMemberSubtitle: "បន្ថែមអ្នកប្រើប្រាស់ដែលបានចុះឈ្មោះតាមអ៊ីមែលរបស់ពួកគេ។",
    memberEmailAria: "អ៊ីមែលសមាជិក",
    memberEmailPlaceholder: "teammate@ppdigital.kh",
    memberRoleAria: "តួនាទី",
    addingMember: "កំពុងបន្ថែម...",
    addMemberButton: "បន្ថែមសមាជិក",
    workspaceMembersTitle: "សមាជិកកន្លែងធ្វើការ",
    youBadge: "អ្នក",
    joinedPrefix: "ចូលរួម",
    updateButton: "កែប្រែ",
    updatingButton: "កំពុងរក្សាទុក...",
    leaveButton: "ចាកចេញ",
    removeButton: "ដកចេញ",
    removingButton: "កំពុងដក...",
    settingsTitle: "ការកំណត់កន្លែងធ្វើការ",
    dangerZoneTitle: "តំបន់គ្រោះថ្នាក់",
    dangerZoneDescPrefix: "ការលុបកន្លែងធ្វើការនេះនឹងលុបក្ដារ ជួរឈរ ការងារ និងមតិយោបល់ទាំងអស់ជាអចិន្ត្រៃយ៍។ សូមវាយ",
    dangerZoneDescSuffix: "ដើម្បីបញ្ជាក់។",
    confirmWorkspaceNameAria: "បញ្ជាក់ឈ្មោះកន្លែងធ្វើការ",
    deleteWorkspaceButton: "លុបកន្លែងធ្វើការ",
  },
  recovery: {
    errorTag: "បញ្ហាបណ្ដោះអាសន្ន",
    errorTitle: "មានបញ្ហាបច្ចេកទេសបន្តិច",
    errorBody:
      "មិនអាចផ្ទុកកន្លែងធ្វើការបានទេនៅពេលនេះ។ ប្រសិនបើមូលដ្ឋានទិន្នន័យ Free-tier កំពុងចាប់ផ្ដើមឡើងវិញ សូមព្យាយាមម្ដងទៀត ឬសាកល្បងផ្ទាំង Demo។",
    referenceLabel: "លេខយោង៖",
    tryAgain: "ព្យាយាមម្ដងទៀត",
    notFoundTag: "404 មិនមានទំព័រនេះ",
    notFoundTitle: "រកមិនឃើញទំព័រនេះទេ",
    notFoundBody: "ទំព័រ ឬកន្លែងធ្វើការដែលអ្នកកំពុងស្វែងរកមិនមាន ឬអ្នកមិនមានសិទ្ធិចូលប្រើទេ។",
  },
};

const EN_MESSAGES: Messages = {
  common: {
    brandName: "Kanban Workspace",
    demoMode: "Demo Mode",
    tryDemo: "Try Demo Workspace",
    signIn: "Sign in",
    signOut: "Sign out",
    createAccount: "Create account",
    workspaces: "Workspaces",
    backHome: "Back to home",
    cancel: "Cancel",
    save: "Save",
    saving: "Saving...",
    delete: "Delete",
    deleting: "Deleting...",
    rename: "Rename",
    edit: "Edit",
    close: "Close",
    loading: "Loading...",
    dismiss: "Dismiss",
    switchLanguage: "Switch language",
    toggleTheme: "Toggle light/dark theme",
    lightMode: "Light",
    darkMode: "Dark",
    roles: {
      owner: "Owner",
      admin: "Admin",
      member: "Member",
      viewer: "Viewer",
    },
    priorities: {
      low: "Low",
      medium: "Medium",
      high: "High",
      urgent: "Urgent",
    },
  },
  home: {
    heroBadge: "Built for digital teams in Cambodia",
    heroTitle: "Organize team tasks and ship projects clearly in one workspace",
    heroSubtitle:
      "A fast, minimal Trello/Linear-style Kanban workspace for Phnom Penh agencies and product teams — with smooth Drag & Drop, Khmer/English UI, and RBAC.",
    primaryCta: "Try Demo Workspace",
    secondaryCta: "Create account",
    previewWorkspace: "Phnom Penh Digital",
    previewBoard: "Product Roadmap",
    previewColumns: ["Backlog", "In Progress", "Done"],
    previewTasks: [
      { title: "Integrate ABA PayWay & KHQR checkout", priority: "urgent", assignee: "Sokha" },
      { title: "Build Telegram Bot order alert flow", priority: "high", assignee: "Dara" },
      { title: "Design bilingual Khmer & English UX", priority: "medium", assignee: "Bopha" },
    ],
    features: [
      {
        title: "Smooth Drag & Drop",
        description: "Fractional indexing updates a single row with Optimistic UI & rollback.",
      },
      {
        title: "RBAC + Supabase RLS",
        description: "Server-verified Owner, Admin, Member, and Viewer workspace isolation.",
      },
      {
        title: "URL Filters & Shortcuts (C, /, Esc)",
        description: "Shareable query filters and fast keyboard navigation without friction.",
      },
      {
        title: "Khmer & English Ready",
        description: "Instant language switcher and Light/Dark mode with Kantumruy Pro font.",
      },
    ],
    readyBadge: "Interactive demo ready — no sign-up required",
    stackNote: "$0 Stack: Next.js • TypeScript • Tailwind CSS • Drizzle ORM • Supabase",
  },
  demo: {
    sandboxBanner:
      "Interactive sandbox — changes save locally in your browser. Switch roles to test RBAC permissions.",
    switchBoardAria: "Switch demo board",
    roleLabel: "Role:",
    roleAria: "Demo role",
    actingAs: "Acting as:",
    resetDemo: "Reset demo",
    totalTasks: "Total tasks",
    urgentTasks: "Urgent",
    completedTasks: "Completed",
    loadingDemo: "Loading demo workspace...",
  },
  kanban: {
    searchPlaceholder: "Search tasks... (press /)",
    searchAria: "Search tasks",
    allStatuses: "All statuses",
    filterByStatusAria: "Filter by status",
    allPriorities: "All priorities",
    filterByPriorityAria: "Filter by priority",
    allAssignees: "All assignees",
    unassigned: "Unassigned",
    filterByAssigneeAria: "Filter by assignee",
    clearFilters: "Clear filters",
    shortcutNew: "new",
    shortcutSearch: "search",
    shortcutClose: "close",
    newTaskButton: "+ New task",
    filteredNotice: "Showing filtered tasks — clear filters to drag and reorder.",
    addColumnButton: "+ Add column",
    newColumnPlaceholder: "Column name...",
    newColumnAria: "New column name",
    addColumnSubmit: "Add column",
    noColumnsViewer: "No columns yet. Ask a workspace owner or admin to add columns to this board.",
    columnNameAria: "Column name",
    reorderColumnAria: "Reorder column",
    deleteColumnAria: "Delete column",
    dropTasksHere: "Drop tasks here",
    noTasks: "No tasks",
    addTaskButton: "+ Add task",
    taskTitlePlaceholder: "Task title...",
    taskTitleAria: "Task title",
    taskPriorityAria: "Task priority",
    addTaskSubmit: "Add",
    deleteTaskAria: "Delete task",
    quickCreateAria: "Quick create task",
    quickCreateTitle: "New task",
    closeQuickCreateAria: "Close quick create modal",
    titleLabel: "Title",
    titlePlaceholder: "What needs to be done?",
    statusLabel: "Status",
    priorityLabel: "Priority",
    createTaskSubmit: "Create task",
    taskDetailsAria: "Task details",
    taskDetailsTitle: "Task details",
    readOnlyBadge: "Read-only",
    closeTaskDetailsAria: "Close task details",
    assigneeLabel: "Assignee",
    dueDateLabel: "Due date",
    descriptionLabel: "Description",
    descriptionPlaceholder: "Add acceptance criteria, notes, or links...",
    deleteTaskButton: "Delete task",
    savedNotice: "Saved",
    saveChangesButton: "Save changes",
    commentsHeading: "Comments",
    noComments: "No comments yet. Start the discussion below.",
    memberFallback: "Member",
    editCommentAria: "Edit comment",
    newCommentPlaceholder: "Write a comment...",
    newCommentAria: "New comment",
    postingComment: "Posting...",
    postComment: "Post comment",
    errors: {
      titleRequired: "Task title is required.",
      reorderColumnFailed: "Failed to reorder column. Changes were reverted.",
      moveTaskFailed: "Failed to move task. Changes were reverted.",
      createColumnFailed: "Failed to create column. Changes were reverted.",
      renameColumnFailed: "Failed to rename column. Changes were reverted.",
      deleteColumnFailed: "Failed to delete column. Changes were reverted.",
      createTaskFailed: "Failed to create task. Changes were reverted.",
      deleteTaskFailed: "Failed to delete task. Changes were reverted.",
      updateTaskFailed: "Failed to update task.",
      loadCommentsFailed: "Failed to load comments.",
      postCommentFailed: "Failed to post comment.",
      updateCommentFailed: "Failed to update comment.",
      deleteCommentFailed: "Failed to delete comment.",
    },
  },
  auth: {
    signInTitle: "Sign in",
    signInSubtitle: "Access your boards and team workspaces.",
    createAccountTitle: "Create account",
    createAccountSubtitle: "Start organizing boards and tasks in seconds.",
    emailLabel: "Email",
    emailPlaceholder: "sokha@ppdigital.kh",
    passwordLabel: "Password",
    passwordPlaceholderSignIn: "••••••••",
    passwordPlaceholderRegister: "At least 8 characters",
    confirmPasswordLabel: "Confirm password",
    confirmPasswordPlaceholder: "Repeat your password",
    signingIn: "Signing in...",
    creatingAccount: "Creating account...",
    needAccount: "Need an account?",
    createOne: "Create one",
    alreadyHaveAccount: "Already have an account?",
    callbackFailed: "Authentication link could not be verified. Please try signing in again.",
  },
  workspaces: {
    pageTitle: "Workspaces",
    pageSubtitle: "Select a workspace to manage boards and team members, or create a new one.",
    loadingWorkspaces: "Loading workspaces...",
    loadingWorkspace: "Loading workspace...",
    loadingBoard: "Loading board...",
    loadingMembers: "Loading members...",
    allWorkspacesOption: "All Workspaces",
    switchWorkspaceAria: "Switch workspace",
    dbNotConfiguredTitle: "Database connection not configured",
    dbNotConfiguredBody: "Add DATABASE_URL to .env.local and push the schema with npm run db:push.",
    emptyWorkspacesTitle: "No workspaces yet",
    emptyWorkspacesBody: "Create your first workspace below to get started.",
    boardSingular: "board",
    boardPlural: "boards",
    createWorkspaceTitle: "Create a workspace",
    createWorkspaceSubtitle: "Workspaces isolate boards, tasks, and team permissions.",
    workspaceNameLabel: "Workspace name",
    workspaceNamePlaceholder: "Phnom Penh Digital",
    slugLabel: "URL slug",
    slugPlaceholder: "phnom-penh-digital",
    creatingWorkspace: "Creating...",
    createWorkspaceButton: "Create workspace",
    tabBoards: "Boards",
    tabMembers: "Members & Settings",
    navAria: "Workspace navigation",
    newBoardLabel: "New board",
    newBoardPlaceholder: "e.g. Product Roadmap",
    creatingBoard: "Creating...",
    createBoardButton: "Create board",
    noBoardsTitle: "No boards yet",
    noBoardsManage: "Create your first board above to start organizing tasks.",
    noBoardsViewer: "Ask a workspace owner or admin to create a board.",
    createdPrefix: "Created",
    openBoard: "Open board",
    boardTitleAria: "Board title",
    backToWorkspace: "Back to",
    roleBadgePrefix: "Role:",
    membersSubtitle: "Manage team access, roles, and workspace settings.",
    inviteMemberTitle: "Invite member",
    inviteMemberSubtitle: "Add a registered user by their account email address.",
    memberEmailAria: "Member email",
    memberEmailPlaceholder: "teammate@ppdigital.kh",
    memberRoleAria: "Role",
    addingMember: "Adding...",
    addMemberButton: "Add member",
    workspaceMembersTitle: "Workspace members",
    youBadge: "You",
    joinedPrefix: "Joined",
    updateButton: "Update",
    updatingButton: "Saving...",
    leaveButton: "Leave",
    removeButton: "Remove",
    removingButton: "Removing...",
    settingsTitle: "Workspace settings",
    dangerZoneTitle: "Danger zone",
    dangerZoneDescPrefix:
      "Deleting this workspace permanently removes all boards, columns, tasks, and comments. Type",
    dangerZoneDescSuffix: "to confirm.",
    confirmWorkspaceNameAria: "Confirm workspace name",
    deleteWorkspaceButton: "Delete workspace",
  },
  recovery: {
    errorTag: "Temporary Issue",
    errorTitle: "Something went wrong",
    errorBody:
      "The workspace could not be loaded right now. If the free-tier database is waking up or temporarily unreachable, you can retry or explore the instant browser demo.",
    referenceLabel: "Reference:",
    tryAgain: "Try again",
    notFoundTag: "404 Not Found",
    notFoundTitle: "Page not found",
    notFoundBody:
      "The page or workspace you requested does not exist or you do not have access to it.",
  },
};

export const MESSAGES: Record<Locale, Messages> = {
  km: KM_MESSAGES,
  en: EN_MESSAGES,
};

const AUTH_ERROR_KM: Record<string, string> = {
  "Enter a valid email address.": "សូមបញ្ចូលអាសយដ្ឋានអ៊ីមែលឱ្យបានត្រឹមត្រូវ។",
  "Password must be at least 8 characters.": "ពាក្យសម្ងាត់ត្រូវមានយ៉ាងតិច ៨ តួអក្សរ។",
  "Password must be at most 72 characters.": "ពាក្យសម្ងាត់មិនត្រូវលើស ៧២ តួអក្សរទេ។",
  "Confirm your password.": "សូមបញ្ជាក់ពាក្យសម្ងាត់របស់អ្នក។",
  "Passwords do not match.": "ពាក្យសម្ងាត់ទាំងពីរមិនដូចគ្នាទេ។",
  "Please fix the highlighted fields.": "សូមកែតម្រូវប្រអប់ដែលបានបង្ហាញខាងក្រោម។",
  "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.":
    "មិនទាន់បានកំណត់ Supabase នៅឡើយទេ។ សូមបន្ថែម NEXT_PUBLIC_SUPABASE_URL និង NEXT_PUBLIC_SUPABASE_ANON_KEY ទៅក្នុង .env.local។",
  "Check your email to confirm your account, then sign in.":
    "សូមពិនិត្យអ៊ីមែលរបស់អ្នកដើម្បីបញ្ជាក់គណនី រួចចូលប្រើប្រាស់។",
};

export function translateAuthError(message: string, locale: Locale): string {
  if (locale === "en") {
    return message;
  }
  return AUTH_ERROR_KM[message] ?? message;
}

const KM_MONTHS = [
  "មករា",
  "កុម្ភៈ",
  "មីនា",
  "មេសា",
  "ឧសភា",
  "មិថុនា",
  "កក្កដា",
  "សីហា",
  "កញ្ញា",
  "តុលា",
  "វិច្ឆិកា",
  "ធ្នូ",
] as const;

const EN_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
] as const;

export function formatLocalizedDate(isoDate: string, locale: Locale): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate.slice(0, 10);
  }
  // Convert to Asia/Phnom_Penh (UTC+7, no DST) deterministically so Node SSR and browsers match.
  const phnomPenhMs = date.getTime() + 7 * 60 * 60 * 1000;
  const local = new Date(phnomPenhMs);
  const year = local.getUTCFullYear();
  const monthIdx = local.getUTCMonth();
  const day = local.getUTCDate();
  if (locale === "km") {
    return `${day} ${KM_MONTHS[monthIdx]} ${year}`;
  }
  return `${day} ${EN_MONTHS[monthIdx]} ${year}`;
}

const DEMO_MEMBER_NAMES: Record<string, Record<Locale, string>> = {
  "sokha@ppdigital.kh": { km: "សុខា", en: "Sokha" },
  "dara@ppdigital.kh": { km: "ដារ៉ា", en: "Dara" },
  "bopha@ppdigital.kh": { km: "បុប្ផា", en: "Bopha" },
  "visal@ppdigital.kh": { km: "វិសាល", en: "Visal" },
};

export function getMemberDisplayName(
  email: string | null | undefined,
  userId: string,
  locale: Locale
): string {
  if (!email) {
    return userId.slice(0, 8);
  }
  const normalized = email.trim().toLowerCase();
  const mapped = DEMO_MEMBER_NAMES[normalized];
  if (mapped) {
    return mapped[locale];
  }
  return email.split("@")[0] ?? email;
}
