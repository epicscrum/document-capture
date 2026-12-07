import type { StagedItem } from "./staged-queue.js";
export type CaptureScanMode = "TAX_INVOICE" | "BILL_SPLITTER" | "CONTACT_CARD" | "BUILDING_INSPECTION" | "HOME_INVENTORY";
export interface CaptureModeHints {
    readonly mode: CaptureScanMode;
    readonly minPages: number;
    readonly maxPages: number;
    readonly recommendedCapture: "camera" | "document";
    readonly checklist: readonly string[];
}
export declare const CAPTURE_MODE_HINTS: Readonly<Record<CaptureScanMode, CaptureModeHints>>;
export declare function getPreflightHintsForMode(mode: CaptureScanMode): CaptureModeHints;
export interface PreflightEvaluation {
    readonly ok: boolean;
    readonly warnings: readonly string[];
    readonly errors: readonly string[];
    readonly hints: CaptureModeHints;
}
export declare function evaluateCapturePreflight(mode: CaptureScanMode, queue: readonly StagedItem[]): PreflightEvaluation;
