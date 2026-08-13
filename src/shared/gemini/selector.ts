export const GEMINI_SELECTOR = {
    composerHost: "input-container",
    composerWrapper: ".input-area-container",
    composer: ".text-input-field",

    mainContentArea: "bard-sidenav-content",
    sidebar: "bard-sidenav",

    composerEditor: "rich-textarea .ql-editor[contenteditable='true']",

    conversationItem: "gem-nav-list-item[data-test-id='conversation']",
    conversationLink: "a[href^='/app/']",
} as const