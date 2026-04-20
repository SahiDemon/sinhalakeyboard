/**
 * Content Script for injecting listeners into DOM inputs.
 */

let isEnabled = false;
let visualIndicatorEnabled = true;
let engine = null;

// Initialize engine
if (typeof Transliterator !== 'undefined') {
    engine = new Transliterator();
} else {
    console.error("Sinhala Keyboard: Transliterator script failed to load.");
}

// Visual Indicator Elements
let indicatorBadge = null;

function updateVisualIndicator() {
    if (!visualIndicatorEnabled) {
        if (indicatorBadge) {
            indicatorBadge.remove();
            indicatorBadge = null;
        }
        return;
    }

    if (isEnabled) {
        if (!indicatorBadge) {
            indicatorBadge = document.createElement('div');
            indicatorBadge.className = 'sinhala-active-indicator';
            indicatorBadge.textContent = 'සිංහල ON';
            document.body.appendChild(indicatorBadge);
        }
    } else {
        if (indicatorBadge) {
            indicatorBadge.remove();
            indicatorBadge = null;
        }
    }
}

chrome.storage.local.get(['sinhalaEnabled', 'visualIndicatorEnabled'], (res) => {
    isEnabled = !!res.sinhalaEnabled;
    visualIndicatorEnabled = res.visualIndicatorEnabled !== false;
    updateVisualIndicator();
});

chrome.storage.onChanged.addListener((changes) => {
    if (changes.sinhalaEnabled) {
        isEnabled = changes.sinhalaEnabled.newValue;
        updateVisualIndicator();
    }
    if (changes.visualIndicatorEnabled) {
        visualIndicatorEnabled = changes.visualIndicatorEnabled.newValue;
        updateVisualIndicator();
    }
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.type === 'STATE_CHANGED') {
        isEnabled = request.sinhalaEnabled;
        updateVisualIndicator();
    }
});


// STATE FOR TRANSLITERATION BUFFER
let lastWordEng = "";
let lastSinhalaText = "";

function resetBuffer() {
    lastWordEng = "";
    lastSinhalaText = "";
}

// Helper to atomically replace text 
function replaceAtomic(oldText, newText, target) {
    if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") {
        const start = target.selectionStart;
        const deleteCount = oldText.length;
        if (start !== null) {
            const actualStart = Math.max(0, start - deleteCount);
            if (typeof target.setRangeText === 'function') {
                target.setRangeText(newText, actualStart, start, 'end');
                target.dispatchEvent(new Event('input', { bubbles: true }));
            } else {
                target.setSelectionRange(actualStart, start);
                document.execCommand("insertText", false, newText);
            }
        }
    } else if (target.isContentEditable) {
        const selection = window.getSelection();
        if (selection.rangeCount > 0) {
            const range = selection.getRangeAt(0);
            const utf16Len = oldText.length;
            
            // First attempt: Safe pure DOM Range replacement (Exact size in memory)
            if (range.endContainer.nodeType === Node.TEXT_NODE && range.endOffset >= utf16Len) {
                range.setStart(range.endContainer, range.endOffset - utf16Len);
                selection.removeAllRanges();
                selection.addRange(range);
            } else {
                // Fallback attempt: Grapheme-based backward selection using native behavior
                let fallbackCount = utf16Len;
                if (typeof Intl !== 'undefined' && Intl.Segmenter) {
                    const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
                    fallbackCount = Array.from(segmenter.segment(oldText)).length;
                }
                for (let i = 0; i < fallbackCount; i++) {
                    selection.modify("extend", "backward", "character");
                }
            }
            
            document.execCommand("insertText", false, newText);
        }
    }
}

document.addEventListener("mousedown", resetBuffer);

document.addEventListener("keydown", (e) => {
    if (!isEnabled || !engine) return;

    const target = e.target;
    if (target.type === "password" || target.type === "email" || target.type === "url") return;
    const isEditable = target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable;
    if (!isEditable) return;

    if (e.ctrlKey || e.altKey || e.metaKey) {
        resetBuffer();
        return;
    }

    if (e.key === " " || e.key === "Enter" || e.key === "Tab") {
        resetBuffer();
        return;
    }

    if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        lastWordEng += e.key;

        const newSinhala = engine.transliterate(lastWordEng);
        replaceAtomic(lastSinhalaText, newSinhala, target);
        lastSinhalaText = newSinhala;

    } else if (e.key === "Backspace") {
        if (lastWordEng.length > 0) {
            e.preventDefault();
            lastWordEng = lastWordEng.slice(0, -1);
            
            if (lastWordEng.length === 0) {
                replaceAtomic(lastSinhalaText, "", target);
                lastSinhalaText = "";
            } else {
                const newSinhala = engine.transliterate(lastWordEng);
                replaceAtomic(lastSinhalaText, newSinhala, target);
                lastSinhalaText = newSinhala;
            }
        } else {
            resetBuffer();
        }
    } else {
        if (e.key !== "Shift" && e.key !== "CapsLock") {
            resetBuffer();
        }
    }
}, { capture: true });
