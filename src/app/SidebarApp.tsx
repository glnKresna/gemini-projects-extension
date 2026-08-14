import { createPortal } from "react-dom"
import { useEffect } from "react"
import { GEMINI_SELECTOR } from "@/shared/gemini/selector"
import { getConversationList } from "@/shared/gemini/conversations"
import { ConversationLeadingIcon } from "@/features/bulk-action/components/ConversationLeadingIcon"

function TestCircle() {
    return (
        <div
            style={{
                width: 16,
                height: 16,
                background: "red",
            }}
        />
    )
}

export function SidebarApp() {
    console.log("[SidebarApp] rendered");

    useEffect(() => {
        console.log("Sidebar mounted");
        return () => console.log("Sidebar unmounted");
    }, [])

    const recentButton = document.querySelector(GEMINI_SELECTOR.recentHeader);
    const headerRow = recentButton?.closest(".expandable-section-header-row");
    const recentHeaderAction =
        headerRow?.querySelector(GEMINI_SELECTOR.recentHeaderActions);

    const conversations = getConversationList();

    return (
        <>
            {recentHeaderAction &&
                createPortal(<TestCircle />, recentHeaderAction)}

            {conversations.map((conv) => {
                const anchor = conv.element.querySelector(GEMINI_SELECTOR.conversationLink);
                if (!anchor) return null;

                const contentNode = anchor.querySelector(".mdc-list-item__content");
                if (!contentNode) return null;

                let target = anchor.querySelector(".retrofit-leading-slot");
                if (!target) {
                    target = document.createElement("div");
                    target.className = "retrofit-leading-slot";
                    anchor.insertBefore(target, contentNode);
                }

                return createPortal(<ConversationLeadingIcon key={conv.id} />, target);
            })}
        </>
    )
}