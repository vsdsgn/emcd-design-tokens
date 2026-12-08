// Motion asset contract (theme digital-v1). Media is produced outside the code (ChatGPT / Higgsfield) and dropped into
// public/themes/<theme>/<archetype|shared>/ with a manifest; business logic, UI and playback never change for new media.
import type { ArchetypeV1Id } from '../engine/archetypeV1';

export type ThemeId = 'digital-v1';
export type Folder = ArchetypeV1Id | 'shared';
export type MotionKind = 'still' | 'reveal' | 'loop' | 'transition';
export type QaStatus = 'placeholder' | 'pending' | 'approved' | 'rejected';

/** Scene keys of the digital storyboard. They map 1:1 to the story scenes of the narrative engine. */
export const DIGITAL_SCENES = ['genesis', 'journey', 'rewards', 'scale', 'consistency', 'best', 'fleet', 'network', 'efficiency', 'dna', 'poster', 'next'] as const;
export type SceneKey = typeof DIGITAL_SCENES[number];

/** A master frame is the exact picture a clip starts / ends on: "<folder>/<scene>@master". Two clips join only on equal frame ids. */
export type FrameId = string;
export const masterFrame = (folder: Folder, scene: SceneKey): FrameId => `${folder}/${scene}@master`;

export interface MotionAsset {
  id: string;                 // "<folder>/<file without extension>", unique
  theme: ThemeId; archetype: Folder; scene: SceneKey;
  kind: MotionKind;
  from?: SceneKey; to?: SceneKey;           // transitions only
  file: string;                // relative to the theme root, e.g. "titan/dna.loop.mp4"
  start_frame: FrameId; end_frame: FrameId; // loops: start = end = master; reveal: ends on master; transition: master(from) → master(to)
  duration_s: number; fps: number; width: number; height: number;
  codec: 'h264' | 'webp'; container: 'mp4' | 'webp'; audio: false; faststart: boolean;
  bytes: number;
  qa: QaStatus; qa_notes?: string;
  fallback_24?: string;        // original 24 fps file (kept when the 60 fps version is interpolated)
}

export interface ThemeManifest {
  theme: ThemeId; version: string; generated_at: string;
  placeholder: boolean;        // true while any asset is a placeholder: the UI shows a visible badge
  aspect: 1;                   // the art zone is square (desktop right, mobile top)
  scenes: SceneKey[];
  assets: MotionAsset[];
}

/** What the stage should do to show `to` (pure result of resolve.ts). */
export type PlaybackPlan =
  | { kind: 'reveal'; reveal: MotionAsset; loop: MotionAsset; still: MotionAsset | null; reason: string }
  | { kind: 'transition'; transition: MotionAsset; loop: MotionAsset; still: MotionAsset | null; reason: string }
  | { kind: 'crossfade'; loop: MotionAsset; still: MotionAsset | null; reason: string }
  | { kind: 'still'; still: MotionAsset | null; reason: string };
