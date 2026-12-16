import type {
  CameraPreset,
  CharacterAction,
  FacialExpression,
  Genre,
  Language,
  MusicMood,
  PropType,
  SceneEnvironment,
  SfxPreset,
} from "../types/studio";

export const UI_LABELS: Record<
  Language,
  {
    navStudio: string;
    navLibrary: string;
    navGuide: string;
    exportBtn: string;
    stopExportBtn: string;
    mode2d: string;
    mode3d: string;
    formatYoutube: string;
    formatShorts: string;
    durationLabel: string;
    genreLabel: string;
    languageLabel: string;
    topicPlaceholder: string;
    generateFreeBtn: string;
    generateAiBtn: string;
    addSceneBtn: string;
    sceneDirector: string;
    videoSetup: string;
    playBtn: string;
    pauseBtn: string;
    restartBtn: string;
    voiceLabel: string;
    musicLabel: string;
  }
> = {
  marathi: {
    navStudio: "स्टुडिओ",
    navLibrary: "माझे व्हिडिओ",
    navGuide: "YouTube गाईड",
    exportBtn: "व्हिडिओ डाउनलोड करा",
    stopExportBtn: "रेकॉर्डिंग थांबवा",
    mode2d: "2D स्टिकमन",
    mode3d: "3D कार्टून",
    formatYoutube: "YouTube 16:9",
    formatShorts: "Shorts 9:16",
    durationLabel: "व्हिडिओ लांबी (1–5 मिनिटे)",
    genreLabel: "प्रकार निवडा",
    languageLabel: "व्हिडिओ भाषा",
    topicPlaceholder: "उदा. बाथरूममधील भूत कॉमेडी, शाळेचा विनोद, किंवा इतिहास...",
    generateFreeBtn: "मोफत टेम्प्लेट बनवा",
    generateAiBtn: "AI ने स्क्रिप्ट लिहा",
    addSceneBtn: "+ नवीन सीन",
    sceneDirector: "सीन सेटिंग्ज",
    videoSetup: "व्हिडिओ सेटअप",
    playBtn: "प्ले",
    pauseBtn: "थांबवा",
    restartBtn: "सुरुवात",
    voiceLabel: "आवाज (Voiceover)",
    musicLabel: "संगीत (Music)",
  },
  hindi: {
    navStudio: "स्टूडियो",
    navLibrary: "मेरे वीडियो",
    navGuide: "YouTube गाइड",
    exportBtn: "वीडियो डाउनलोड करें",
    stopExportBtn: "रिकॉर्डिंग रोकें",
    mode2d: "2D स्टिकमैन",
    mode3d: "3D कार्टून",
    formatYoutube: "YouTube 16:9",
    formatShorts: "Shorts 9:16",
    durationLabel: "वीडियो की लंबाई (1–5 मिनट)",
    genreLabel: "श्रेणी चुनें",
    languageLabel: "वीडियो भाषा",
    topicPlaceholder: "जैसे: बाथरूम भूत कॉमेडी, चिंटू का किस्सा, या इतिहास...",
    generateFreeBtn: "मुफ्त टेम्प्लेट बनाएं",
    generateAiBtn: "AI से स्क्रिप्ट लिखें",
    addSceneBtn: "+ नया सीन",
    sceneDirector: "सीन डायरेक्टर",
    videoSetup: "वीडियो सेटअप",
    playBtn: "चलाएं",
    pauseBtn: "रोकें",
    restartBtn: "शुरू से",
    voiceLabel: "वॉइसओवर",
    musicLabel: "संगीत",
  },
  english: {
    navStudio: "Studio",
    navLibrary: "My Videos",
    navGuide: "YouTube Guide",
    exportBtn: "Export Video",
    stopExportBtn: "Stop & Save",
    mode2d: "2D Stickman",
    mode3d: "3D Cartoon",
    formatYoutube: "YouTube 16:9",
    formatShorts: "Shorts 9:16",
    durationLabel: "Target Length (30s – 5m)",
    genreLabel: "Category",
    languageLabel: "Video Language",
    topicPlaceholder: "e.g., Shower horror comedy, rainy street, Ice Age history...",
    generateFreeBtn: "Free Template",
    generateAiBtn: "AI Script Writer",
    addSceneBtn: "+ Add Scene",
    sceneDirector: "Scene Director",
    videoSetup: "Video Setup",
    playBtn: "Play",
    pauseBtn: "Pause",
    restartBtn: "Restart",
    voiceLabel: "Voiceover",
    musicLabel: "Music",
  },
};

export const GENRE_NAMES: Record<Genre, Record<Language, string>> = {
  funny: { marathi: "कॉमेडी / Funny", hindi: "कॉमेडी / Funny", english: "Funny" },
  story: { marathi: "गोष्ट / Story", hindi: "कहानी / Story", english: "Story" },
  history: { marathi: "इतिहास / History", hindi: "इतिहास / History", english: "History" },
  children: { marathi: "बालकथा / Kids", hindi: "बालकथा / Kids", english: "Children Story" },
  song: { marathi: "गाणे / Song", hindi: "गाना / Song", english: "Song / Rhyme" },
};

export const ENV_NAMES: Record<SceneEnvironment, string> = {
  bathroom_horror: "Shower Room + Monster Door",
  rainy_neon_street: "Rainy Neon Night Street",
  ice_age_cave: "Ice Age Campfire Shelter",
  western_plains: "Cowboy Western Plains",
  village: "Village Courtyard",
  palace_fort: "Historic Fort / Palace",
  comedy_stage: "Comedy Stage",
  kids_park: "Kids Park & Road",
  concert_stage: "Song Concert Stage",
  school_room: "School Classroom",
  forest: "Green Forest",
  space: "Moon & Stars",
};

export const EXPRESSION_NAMES: Record<FacialExpression, string> = {
  happy: "Happy Grin",
  shocked: "Shocked (!)",
  confused: "Dizzy / Confused (?)",
  angry: "Angry Brows",
  scared: "Scared Sweat",
  tired: "Tired / Red Eyes",
  smug: "Smug Smirk",
  laugh: "Laughing Hard",
};

export const ACTION_NAMES: Record<CharacterAction, string> = {
  idle: "Stand / Idle",
  talk: "Talk & Gesture",
  walk: "Walk",
  run: "Run Fast",
  jump: "Jump Joy",
  dance: "Dance Groove",
  wave: "Wave Hello",
  laugh: "Laugh Hard",
  hero: "Hero Pose",
  fall_funny: "Funny Fall",
  think: "Thinking Pose",
  shower: "Taking Shower",
  lean_cool: "Lean on Lamp",
  lift_weight: "Lift Barbell",
  juggle: "Dizzy Juggle",
};

export const PROP_NAMES: Record<PropType, string> = {
  none: "No Prop",
  umbrella: "Rain Umbrella",
  barbell: "Heavy Barbell",
  chicken_juggle: "Juggling Chickens",
  streetlamp: "Bent Streetlamp",
  monster_peek: "Doorway Monster",
  mic: "Microphone",
  crown: "Royal Crown",
  sword: "Hero Sword",
  glasses: "Cool Glasses",
  balloon: "Balloon",
  book: "School Book",
  guitar: "Guitar",
};

export const CAMERA_NAMES: Record<CameraPreset, string> = {
  wide: "Wide Shot",
  closeup_left: "Close-Up Left",
  closeup_right: "Close-Up Right",
  pan: "Smooth Pan",
  low_hero: "Hero Angle",
};

export const SFX_NAMES: Record<SfxPreset, string> = {
  none: "None",
  boing: "Cartoon Boing",
  pop: "Pop Bubble",
  chime: "Happy Chime",
  drumroll: "Drumroll",
  horn: "Comedy / War Horn",
  sparkle: "Magic Sparkle",
};

export const MUSIC_NAMES: Record<MusicMood, string> = {
  none: "No Music",
  comedy_bounce: "Comedy Bounce",
  kids_playful: "Kids Playful",
  epic_history: "Epic History",
  story_warm: "Warm Story",
  song_beat: "Song Dance Beat",
};
