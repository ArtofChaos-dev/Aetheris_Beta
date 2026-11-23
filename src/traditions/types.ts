// Tradition packs: the shared shape every tradition's data file follows.
// Adding a tradition = adding one file in src/traditions/ and listing it in
// index.ts; no component edits. Each pack speaks in its own terms; no pack is
// written as a "translation" of another, and none is a default.
// Applejack, Lead Development Agent (Art of Chaos), 2026-11-23
import type { LunarPhaseInfo } from '../types';
import type { NatalChart } from '../utils/astronomy';

export type TraditionId = 'buddhist' | 'christian-contemplative' | 'hermetic' | 'qliphothic';

/** The demo tabs a pack can contribute to. */
export type PackArea = 'planetary' | 'natal' | 'meditation' | 'journal';

export interface SourceCredit {
  id: string;
  title: string;
  author: string;
  translator?: string;
  year: string;
  /** e.g. "Public domain (published 1822)" or "CC0 1.0" */
  licence: string;
  url: string;
  /** What the pack takes from it. */
  usedFor: string;
}

export interface Quote {
  text: string;
  /** Human-readable citation, e.g. "Tetrabiblos I.4 (Ashmand 1822)". */
  cite: string;
  sourceId: string;
}

/** One block of content inside a tab. Plain text only (never voiced by TTS). */
export interface PackCard {
  id: string;
  heading: string;
  lines?: string[];
  steps?: string[];
  quotes?: Quote[];
}

export interface PackContext {
  now: Date;
  lunar: LunarPhaseInfo;
  chart: NatalChart;
}

export interface TraditionPack {
  id: TraditionId;
  /** Name in the tradition's own terms. */
  name: string;
  kind: 'esoteric' | 'religion' | 'philosophy';
  /** Short "About this tradition" text, in our own words. */
  about: string;
  /** Shown on the picker card when the pack has material some people may want to know about first. */
  contentNote?: string;
  sources: SourceCredit[];
  /** One-line credits statement shown with the sources. */
  creditsLine?: string;
  /** Review notes kept with the data (respect and accuracy rules this pack follows). */
  sensitivity: string[];
  areas: Partial<Record<PackArea, (ctx: PackContext) => PackCard[]>>;
  /** Polite line for a tab this tradition has nothing for. */
  absent: Partial<Record<PackArea, string>>;
}
