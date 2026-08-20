export const GEMINI_SELECTOR = {
    // Composer
    composerHost: "input-container",
    composerContainer: "fieldset.input-area-container",
    composerWrapper: ".input-area-container",
    composer: ".text-input-field",
    composerEditor: "rich-textarea .ql-editor[contenteditable='true']",

    // Sidebar
    mainContentArea: "bard-sidenav-content",
    sidebar: "bard-sidenav",

    // Conversation list
    conversationList: "mat-nav-list",
    conversationItem: "gem-nav-list-item[data-test-id='conversation']",
    conversationLink: "a[href^='/app/']",

    // Conversation item
    conversationLeadingIcon: ".leading-icon-container",
    conversationTrailingMenu: ".hovered-trailing-content",
    conversationTitle: ".title-text",

    // Recent section
    recentHeader: 'button[aria-controls="sidenav-section-content-chats"]',
    recentHeaderButton: ".expandable-section-header",
    recentHeaderTitle: ".expandable-section-title",
    recentHeaderActions: ".expandable-section-header-actions",
    recentSectionWrapper: "[data-test-id='chats-expandable-section']",
} as const