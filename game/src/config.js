// Shared constants for The Last Light of Gull Rock: canvas size, palette, walk speed
// and the walkable ground line of each scene. One job: numbers every other file agrees on.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 720;

export const WALK_SPEED = 170; // pixels per second
export const ARRIVE_EPSILON = 6;

// Ground line (feet y) for each scene, where Wren walks.
export const GROUND = {
  cliff: 612,
  workshop: 620,
  lamp: 628,
};

// The warm dusk palette the whole game is painted from.
export const PALETTE = {
  skyTop: '#1d2b53',
  skyMid: '#7e2553',
  skyLow: '#ff7a4d',
  seaDeep: '#123a5c',
  seaLight: '#2f6f8f',
  cliffDark: '#3a2b3f',
  cliffLight: '#6b4a52',
  grass: '#4d6b3a',
  woodDark: '#4a3220',
  wood: '#6b4a2f',
  woodLight: '#8a6a45',
  brass: '#d9a441',
  brassDark: '#9a6b1f',
  cream: '#f7e8c8',
  ink: '#241a1a',
  lampGlow: '#ffd76a',
};

// HUD layout.
export const HUD = {
  topBarHeight: 46,
  inventoryHeight: 84,
  inventoryY: VIEW_HEIGHT - 84,
  slotSize: 64,
  slotGap: 10,
};
