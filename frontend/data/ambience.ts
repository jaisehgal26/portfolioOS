export type AmbienceTrackId =
  | "off"
  | "rain"
  | "stream"
  | "night"
  | "fire"
  | "babble"
  | "steam"
  | "airplane"
  | "boat"
  | "bus"
  | "train";

export interface AmbienceTrack {
  id: AmbienceTrackId;
  label: string;
  summary: string;
  /** Lucide icon key — mapped in MusicApp */
  icon: string;
  /** Who made the public domain field recording, and its archive.org item. */
  credit: string;
  archiveId: string;
}

export const DEFAULT_AMBIENCE_VOLUME = 0.38;

export const AMBIENCE_TRACKS: AmbienceTrack[] = [
  {
    id: "rain",
    label: "Rain",
    summary: "Light rain on broad leaves",
    icon: "cloudRain",
    credit: "Felix Blume",
    archiveId: "aporee_48133_54753",
  },
  {
    id: "stream",
    label: "Stream",
    summary: "Gentle flowing water",
    icon: "waves",
    credit: "Radio Aporee",
    archiveId: "aporee_26411_30501",
  },
  {
    id: "night",
    label: "Night",
    summary: "Crickets on a summer night",
    icon: "moon",
    credit: "Piotrek Zyla",
    archiveId: "aporee_51783_62256",
  },
  {
    id: "fire",
    label: "Fire",
    summary: "Crackling fireplace",
    icon: "flame",
    credit: "Piotrek Zyla",
    archiveId: "aporee_60408_69385",
  },
  {
    id: "babble",
    label: "Brook",
    summary: "Babbling creek over stones",
    icon: "droplets",
    credit: "Matthes",
    archiveId: "aporee_21934_25484",
  },
  {
    id: "steam",
    label: "Steam",
    summary: "Water gently boiling",
    icon: "cloudFog",
    credit: "Radio Aporee",
    archiveId: "aporee_16770_19512",
  },
  {
    id: "airplane",
    label: "Airplane",
    summary: "Cabin drone at cruise",
    icon: "plane",
    credit: "svenx",
    archiveId: "airplane_inflight_audio_recordings",
  },
  {
    id: "boat",
    label: "Boat",
    summary: "Water rippling past the hull",
    icon: "ship",
    credit: "Peter Cusack",
    archiveId: "aporee_55998_64023",
  },
  {
    id: "bus",
    label: "Bus",
    summary: "City bus on the move",
    icon: "bus",
    credit: "Piotrek Zyla",
    archiveId: "aporee_63554_73147",
  },
  {
    id: "train",
    label: "Train",
    summary: "Night train sleeping cabin",
    icon: "train",
    credit: "Benjamin Trimoreau",
    archiveId: "aporee_41149_46961",
  },
];

export function getAmbienceTrack(id: AmbienceTrackId): AmbienceTrack | undefined {
  if (id === "off") return undefined;
  return AMBIENCE_TRACKS.find((t) => t.id === id);
}
