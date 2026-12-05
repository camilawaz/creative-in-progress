// Shared configuration and constants.

// Prefilled testing profile. Values are taken directly from the supplied
// onboarding data.
export const DEFAULT_PROFILE = {
  physicalMaterials: [
    "Posca / acrylic markers", "Acrylic paint", "Brush pens", "Watercolour set",
    "Parallel pen", "Screen-printing materials", "Lino-cutting materials", "Brushes"
  ],
  digitalTools: ["iPad", "Apple Pencil", "Canva", "Procreate"],
  creativeInterests: [
    "Paper crafts", "Painting", "Abstract art", "Doodles",
    "Bold colour", "Dark backgrounds", "Lettering"
  ],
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
