"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CAPTURE_MODE_HINTS = void 0;
exports.getPreflightHintsForMode = getPreflightHintsForMode;
exports.evaluateCapturePreflight = evaluateCapturePreflight;
const constants_js_1 = require("./constants.js");
exports.CAPTURE_MODE_HINTS = {
    TAX_INVOICE: {
        mode: "TAX_INVOICE",
        minPages: 1,
        maxPages: constants_js_1.CAPTURE_MAX_FILES,
        recommendedCapture: "document",
        checklist: [
            "Include supplier VAT number, invoice number, and issue date.",
            "Ensure line totals and VAT amount are crisp and uncropped.",
        ],
    },
    BILL_SPLITTER: {
        mode: "BILL_SPLITTER",
        minPages: 1,
        maxPages: 2,
        recommendedCapture: "camera",
        checklist: [
            "Flatten thermal slip and include top-to-bottom line items + total.",
            "Avoid glare or shadows across prices.",
        ],
    },
    CONTACT_CARD: {
        mode: "CONTACT_CARD",
        minPages: 1,
        maxPages: 2,
        recommendedCapture: "camera",
        checklist: [
            "Capture front (and back if present) in bright even light.",
        ],
    },
    BUILDING_INSPECTION: {
        mode: "BUILDING_INSPECTION",
        minPages: 1,
        maxPages: constants_js_1.CAPTURE_MAX_FILES,
        recommendedCapture: "camera",
        checklist: [
            "Include both an overview shot and close-up of any defect.",
        ],
    },
    HOME_INVENTORY: {
        mode: "HOME_INVENTORY",
        minPages: 1,
        maxPages: constants_js_1.CAPTURE_MAX_FILES,
        recommendedCapture: "camera",
        checklist: [
            "Capture item overview plus serial/model plate.",
        ],
    },
};
function getPreflightHintsForMode(mode) {
    return exports.CAPTURE_MODE_HINTS[mode];
}
function evaluateCapturePreflight(mode, queue) {
    const hints = getPreflightHintsForMode(mode);
    const errors = [];
    const warnings = [];
    if (queue.length < hints.minPages) {
        errors.push(`At least ${hints.minPages} page(s) required for ${mode}.`);
    }
    if (queue.length > hints.maxPages) {
        warnings.push(`${mode} recommends at most ${hints.maxPages} page(s); ${queue.length} staged.`);
    }
    const totalBytes = queue.reduce((sum, item) => sum + item.file.size, 0);
    if (totalBytes > constants_js_1.CAPTURE_MAX_TOTAL_BYTES) {
        errors.push("Staged files exceed 10 MB total limit.");
    }
    if (queue.some((item) => item.status === "error")) {
        errors.push("One or more staged files failed normalisation.");
    }
    if (queue.some((item) => item.status === "normalising")) {
        warnings.push("Normalisation still in progress.");
    }
    return {
        ok: errors.length === 0,
        warnings,
        errors,
        hints,
    };
}
