export type RenderMode = "2d_stickman" | "3d_cartoon";

export type StickmanArtStyle = "sketch_paper" | "comic_ink";

export type VideoFormat = "youtube_16_9" | "shorts_9_16";

export type Language = "marathi" | "hindi" | "english";

export type Genre = "funny" | "story" | "history" | "children" | "song";

export type SceneEnvironment =
  | "bathroom_horror"
  | "rainy_neon_street"
  | "ice_age_cave"
  | "western_plains"
  | "village"
  | "palace_fort"
  | "comedy_stage"
  | "kids_park"
  | "concert_stage"
  | "school_room"
  | "forest"
  | "space";

export type CharacterPreset =
  | "classic_sketch"
  | "hoodie_cap"
  | "suit_hero"
  | "raincoat"
  | "caveman"
  | "police"
  | "cowboy"
  | "chotu"
  | "golu"
  | "raja"
  | "pari"
  | "rockstar"
  | "guruji";

export type FacialExpression =
  | "happy"
  | "shocked"
  | "confused"
  | "angry"
  | "scared"
  | "tired"
  | "smug"
  | "laugh";

export type CharacterAction =
  | "idle"
  | "talk"
  | "walk"
  | "run"
  | "jump"
  | "dance"
  | "wave"
  | "laugh"
  | "hero"
  | "fall_funny"
  | "think"
  | "shower"
  | "lean_cool"
  | "lift_weight"
  | "juggle";

export type PropType =
  | "none"
  | "umbrella"
  | "barbell"
  | "chicken_juggle"
  | "streetlamp"
  | "monster_peek"
  | "mic"
  | "crown"
  | "sword"
  | "glasses"
  | "balloon"
  | "book"
  | "guitar";

export type CameraPreset =
  | "wide"
  | "closeup_left"
  | "closeup_right"
  | "pan"
  | "low_hero";

export type SfxPreset =
  | "none"
  | "boing"
  | "pop"
  | "chime"
  | "drumroll"
  | "horn"
  | "sparkle";

export type MusicMood =
  | "none"
  | "comedy_bounce"
  | "kids_playful"
  | "epic_history"
  | "story_warm"
  | "song_beat";

export type SubtitleStyle = "classic" | "karaoke" | "bubble";

export interface SceneItem {
  id: string;
  title: string;
  dialogue: string;
  speaker: "char1" | "char2" | "narrator";
  durationSec: number;
  environment: SceneEnvironment;
  char1Preset: CharacterPreset;
  char1Color: string;
  char1Action: CharacterAction;
  char1Expression: FacialExpression;
  char1Prop: PropType;
  char2Enabled: boolean;
  char2Preset: CharacterPreset;
  char2Color: string;
  char2Action: CharacterAction;
  char2Expression: FacialExpression;
  char2Prop: PropType;
  camera: CameraPreset;
  sfx: SfxPreset;
  subtitleStyle: SubtitleStyle;
}

export interface CartoonProject {
  id: string;
  title: string;
  renderMode: RenderMode;
  artStyle: StickmanArtStyle;
  videoFormat: VideoFormat;
  language: Language;
  genre: Genre;
  musicMood: MusicMood;
  voiceEnabled: boolean;
  voicePitch: number;
  voiceRate: number;
  scenes: SceneItem[];
  updatedAt: number;
}
