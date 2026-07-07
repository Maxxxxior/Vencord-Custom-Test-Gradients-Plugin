/*
 * Vencord, a Discord client mod
 * Copyright (c) 2026 MaxxxxiorS
 * SPDX-License-Identifier: GPL-3.0-or-later
 */

import { definePluginSettings } from "@api/Settings";
import { Button } from "@components/Button";
import definePlugin, { OptionType } from "@utils/types";

interface GradientGroup {
    id: string;
    regex: RegExp;
    colors: string[];
    duration: string;
    bold?: boolean;
}

interface RawPreset {
    id: string;
    name: string;
    pattern: string;
    flags?: string;
    colors: string[];
    duration?: string;
}

const DEFAULT_PRESETS_JSON = JSON.stringify([
    {
        id: "rainbow",
        name: "Rainbow Effect",
        pattern: "\\b(gay|rainbow)\\b",
        flags: "gi",
        colors: ["#ff0000", "#ff7f00", "#ffff00", "#00ff00", "#0000ff", "#8b00ff"],
        duration: "8s"
    },
    {
        id: "pastel",
        name: "Pastel Wave",
        pattern: "\\b(cute|sweet|femboy[a-zA-Z]*)\\b",
        flags: "gi",
        colors: ["#5bcefa", "#f5a9b8", "#ffffff", "#f5a9b8", "#5bcefa"],
        duration: "5s"
    },
    {
        id: "uwu",
        name: "Cute Emotes (uwu/owo)",
        pattern: "(uwu|owo|:3|;3)",
        flags: "gi",
        colors: ["#ff69b4", "#ffb6c1", "#ffffff", "#ffb6c1", "#ff69b4"],
        duration: "6s"
    },
    {
        id: "cool",
        name: "Cool Vibes",
        pattern: "\\b(cool|super)\\b",
        flags: "gi",
        colors: ["#00ffff", "#38bdf8", "#ffffff", "#38bdf8", "#00ffff"],
        duration: "4s"
    },
    {
        id: "awesome",
        name: "Awesome",
        pattern: "\\b(awesome)\\b",
        flags: "gi",
        colors: ["#00ff00", "#ff00ff", "#00ffff"],
        duration: "4s"
    }
], null, 2);

function exportSettings(jsonData: string) {
    try {
        const parsed = JSON.parse(jsonData);
        const blob = new Blob([JSON.stringify(parsed, null, 2)], { type: "application/json" });
        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "customTextEffects.json";
        document.body.appendChild(a);
        a.click();

        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch (e) {
        console.error("[CustomTextGradients] Export failed:", e);
    }
}

function importSettings(onSuccess: (content: string) => void) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".json";

    input.onchange = (e: Event) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onload = event => {
            const content = event.target?.result as string;
            try {
                JSON.parse(content);
                onSuccess(content);
            } catch (err) {
                console.error("[CustomTextGradients] Import failed - Invalid JSON", err);
                alert("Error: Selected file is not a valid JSON!");
            }
        };
        reader.readAsText(file);
    };

    input.click();
}

function BackupButtonsComponent() {
    return (
        <div style={{ display: "flex", gap: "10px", marginTop: "12px" }}>
            <Button
                onClick={() => {
                    const currentJson = settings.store.presetsJson || DEFAULT_PRESETS_JSON;
                    exportSettings(currentJson);
                }}
            >
                Export to File
            </Button>

            <Button
                onClick={() => {
                    importSettings(loadedContent => {
                        settings.store.presetsJson = loadedContent;
                        const textarea = document.querySelector("textarea.vc-text-effects-custom-textarea") as HTMLTextAreaElement;
                        if (textarea) {
                            textarea.value = loadedContent;
                            textarea.dispatchEvent(new Event("input", { bubbles: true }));
                        }
                        alert("Configuration imported successfully! Restart Discord to apply changes. (Ctrl + R)");
                    });
                }}
            >
                Import from File
            </Button>
        </div>
    );
}

export const settings = definePluginSettings({
    presetsJson: {
        type: OptionType.STRING,
        multiline: true,
        description: "Presets Configuration (JSON Format) - Custom text styling configuration.",
        default: DEFAULT_PRESETS_JSON,
        restartNeeded: true
    },
    backupActions: {
        type: OptionType.COMPONENT,
        component: BackupButtonsComponent
    }
});

let cachedConfigs: GradientGroup[] = [];

function updateConfigCache(): void {
    const list: GradientGroup[] = [];
    try {
        const rawJson = settings.store.presetsJson || DEFAULT_PRESETS_JSON;
        const parsedPresets = JSON.parse(rawJson);

        if (Array.isArray(parsedPresets)) {
            parsedPresets.forEach((p: RawPreset) => {
                if (p.id && p.pattern && Array.isArray(p.colors)) {
                    try {
                        const regex = new RegExp(p.pattern, p.flags || "gi");
                        list.push({
                            id: p.id,
                            regex: regex,
                            colors: p.colors,
                            duration: p.duration || "0s",
                            bold: true
                        });
                    } catch (regErr) {
                        console.error(`[CustomTextGradients] Invalid RegExp pattern for preset "${p.id}":`, regErr);
                    }
                }
            });
        }
    } catch (e) {
        console.error("[CustomTextGradients] Failed to parse presetsJson setting:", e);
    }
    cachedConfigs = list;
}

const style = document.createElement("style");

function buildStyles() {
    let cssContent = "";
    let notSelectors = "";
    const activeConfigs = cachedConfigs;

    activeConfigs.forEach(group => {
        const propName = `--vc-${group.id}-pos`;
        const className = `vc-${group.id}-effect`;

        notSelectors += `:not(.${className})`;

        const doubledColors = [...group.colors, ...group.colors].join(", ");
        const fontWeight = group.bold ? "900" : "inherit";

        cssContent += `
@property ${propName} {
    syntax: '<number>';
    inherits: false;
    initial-value: 0;
}
@keyframes vc-${group.id}-move {
    from { ${propName}: 0; }
    to { ${propName}: 200; }
}
.${className} {
    font-weight: ${fontWeight} !important;
    display: inline-block !important;
    background: linear-gradient(90deg, ${doubledColors}) !important;
    background-size: 200% 100% !important;
    background-position-x: calc(var(${propName}) * 1%) !important;
    -webkit-background-clip: text !important;
    background-clip: text !important;
    -webkit-text-fill-color: transparent !important;
    color: transparent !important;
    ${group.duration !== "0s" && group.duration !== "0" ? `animation: vc-${group.id}-move ${group.duration} linear infinite !important;` : ""}
}
`;
    });

    cssContent += `
[class*="messageContent_"] span${notSelectors} {
    color: inherit;
}
.vc-text-effects-settings-section,
.vc-text-effects-settings-section [class*="container_"],
.vc-text-effects-settings-section [class*="wrapper_"],
.vc-text-effects-settings-section [class*="input_"],
.vc-text-effects-settings-section [class*="note_"] {
    width: 100% !important;
    max-width: 100% !important;
}
textarea.vc-text-effects-custom-textarea {
    font-family: Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', monospace !important;
    font-size: 14px !important;
    line-height: 1.5 !important;
    white-space: pre !important;
    overflow-x: auto !important;
    height: 600px !important;
    min-height: 600px !important;
    width: 100% !important;
    max-width: 100% !important;
    display: block !important;
    background-color: var(--background-secondary-alt) !important;
}
`;
    style.textContent = cssContent;
}

export default definePlugin({
    name: "CustomTextGradients",
    description: "Modular text gradient animator with user-customizable JSON presets setting",
    authors: [{ name: "MaxxxxiorS", id: 185541094484738049n }],
    settings,

    start() {
        document.head.appendChild(style);
        updateConfigCache();
        buildStyles();
        this.setupObserver();
        this.processExistingMessages();
        this.targetOwnTextarea();
    },

    stop() {
        style.textContent = "";
        style.remove();
        if (this.observer) {
            this.observer.disconnect();
            this.observer = null;
        }
        this.revertChanges();
        this.removeCustomClasses();
        cachedConfigs = [];
    },

    onSettingsUpdate() {
        updateConfigCache();
        buildStyles();
        this.revertChanges();
        this.processExistingMessages();
    },

    observer: null as MutationObserver | null,

    setupObserver() {
        const observer = new MutationObserver(() => {
            const messageContents = document.querySelectorAll('[class*="messageContent_"]');
            for (const messageContent of messageContents) {
                this.processMessageContent(messageContent as HTMLElement);
            }
            this.targetOwnTextarea();
        });
        observer.observe(document.body, { childList: true, subtree: true });
        this.observer = observer;
    },

    processExistingMessages() {
        const messageContents = document.querySelectorAll('[class*="messageContent_"]');
        for (const messageContent of messageContents) {
            this.processMessageContent(messageContent as HTMLElement);
        }
    },

    targetOwnTextarea() {
        const titles = document.querySelectorAll(".vc-plugins-setting-title");
        for (const title of titles) {
            const text = title.textContent?.trim().toLowerCase();
            if (text === "presetsjson" || text === "presets_json" || text === "presets json") {
                const section = title.closest(".vc-plugins-setting-section");
                if (section) {
                    if (section.classList.contains("vc-text-effects-settings-section")) {
                        continue;
                    }

                    section.classList.add("vc-text-effects-settings-section");

                    const textarea = section.querySelector("textarea");
                    if (textarea) {
                        textarea.classList.add("vc-text-effects-custom-textarea");
                    }
                }
            }
        }
    },

    removeCustomClasses() {
        const sections = document.querySelectorAll(".vc-text-effects-settings-section");
        sections.forEach(section => {
            section.classList.remove("vc-text-effects-settings-section");
            const textarea = section.querySelector("textarea.vc-text-effects-custom-textarea");
            if (textarea) {
                textarea.classList.remove("vc-text-effects-custom-textarea");
            }
        });
    },

    processMessageContent(element: HTMLElement) {
        const activeConfigs = cachedConfigs;

        const walkAndReplace = (node: Node) => {
            if (node.nodeType === Node.TEXT_NODE) {
                const text = node.nodeValue || "";
                if (!text.trim()) return;

                const { parentElement } = node;
                if (parentElement) {
                    const closestSpoiler = parentElement.closest("[class*='spoiler']");
                    if (closestSpoiler && closestSpoiler.getAttribute("aria-expanded") === "false") {
                        return;
                    }
                }

                let matchedGroup: GradientGroup | null = null;
                let matchResult: RegExpExecArray | null = null;

                for (const group of activeConfigs) {
                    group.regex.lastIndex = 0;
                    const m = group.regex.exec(text);
                    if (m) {
                        matchedGroup = group;
                        matchResult = m;
                        break;
                    }
                }

                if (!matchedGroup || !matchResult) return;

                const parent = node.parentNode;
                if (!parent) return;

                const matchedText = matchResult[0];
                const matchIndex = matchResult.index;
                const fragment = document.createDocumentFragment();

                if (matchIndex > 0) {
                    fragment.appendChild(document.createTextNode(text.substring(0, matchIndex)));
                }

                const span = document.createElement("span");
                span.className = `vc-${matchedGroup.id}-effect`;
                span.textContent = matchedText;
                fragment.appendChild(span);

                const remainingText = text.substring(matchIndex + matchedText.length);
                let remainingNode: Text | null = null;
                if (remainingText) {
                    remainingNode = document.createTextNode(remainingText);
                    fragment.appendChild(remainingNode);
                }

                parent.replaceChild(fragment, node);

                if (remainingNode) {
                    walkAndReplace(remainingNode);
                }
            } else {
                if (node instanceof HTMLElement && node.className.includes("-effect")) return;

                const children = Array.from(node.childNodes);
                children.forEach(walkAndReplace);
            }
        };

        walkAndReplace(element);
    },

    revertChanges() {
        const activeConfigs = cachedConfigs;
        const selectors = activeConfigs.map(g => `.vc-${g.id}-effect`).join(", ");
        if (!selectors) return;

        const effectSpans = document.querySelectorAll(selectors);
        for (const span of effectSpans) {
            const text = span.textContent || "";
            const textNode = document.createTextNode(text);
            span.parentNode?.replaceChild(textNode, span);
        }
    }
});
