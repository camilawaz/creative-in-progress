// Shared configuration and constants.

// Canonical option lists shown during onboarding and when editing the profile.
// A user's profile stores the subset they select from these.
export const PROFILE_OPTIONS = {
  creativeGoals: [
    "Establish a regular creative habit",
    "Explore new techniques",
    "Experiment with different mediums",
    "Develop existing creative skills",
    "Have fun and enjoy making things"
  ],
  creativeInterests: [
    "Paper crafts", "Painting", "Abstract art", "Doodles",
    "Bold colour", "Dark backgrounds", "Lettering"
  ],
  physicalMaterials: [
    "Posca / acrylic markers", "Acrylic paint", "Brush pens", "Watercolour set",
    "Parallel pen", "Screen-printing materials", "Lino-cutting materials", "Brushes"
  ],
  digitalTools: ["iPad", "Apple Pencil", "Canva", "Procreate"],
  // Duration presets map to the profile's min/max duration range.
  durationPresets: [
    { label: "Quick", detail: "10–20 min", min: 10, max: 20 },
    { label: "Short", detail: "15–30 min", min: 15, max: 30 },
    { label: "Medium", detail: "30–45 min", min: 30, max: 45 },
    { label: "Longer", detail: "45–60 min", min: 45, max: 60 }
  ]
};

// Prefilled testing profile. Values are taken directly from the supplied
// onboarding data. Used by the "use the testing profile" paths.
export const DEFAULT_PROFILE = {
  name: "Camila",
  physicalMaterials: [...PROFILE_OPTIONS.physicalMaterials],
  digitalTools: [...PROFILE_OPTIONS.digitalTools],
  creativeInterests: [...PROFILE_OPTIONS.creativeInterests],
  artisticInfluences: [
    "Jessica Hische", "Martina Flor", "@maserart", "@signsofpower",
    "@papermintdecor", "@elettr", "@womanoftype", "@goodtype",
    "@winkandwonder", "@haveaniceday"
  ],
  creativeGoals: [
    "Experiment with materials", "Improve lettering",
    "Develop illustration and painting skills", "Reconnect with creativity"
  ],
  weeklyTarget: 5,
  minDuration: 15,
  maxDuration: 30
};

// IndexedDB settings. A single object store keeps the prototype
// straightforward.
export const DB_NAME = "creative-in-progress";
export const DB_VERSION = 1;
export const STORE_NAME = "app";
export const STATE_KEY = "main";

// Netlify Function that generates activities with the AI service.
export const GENERATE_ENDPOINT = "/.netlify/functions/generate-activity";
