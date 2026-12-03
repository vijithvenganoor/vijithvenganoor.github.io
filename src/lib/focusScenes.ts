export type FocusSceneId =
  | 'calm'
  | 'rain'
  | 'fireplace'
  | 'cosmos'
  | 'stream'
  | 'study';

export interface FocusSceneMeta {
  id: FocusSceneId;
  name: string;
  subtitle: string;
  audioLabel: string;
  isDark: boolean;
  swatch: string;
}

export const FOCUS_SCENES: FocusSceneMeta[] = [
  {
    id: 'calm',
    name: 'Calm',
    subtitle: 'Swaying Willow Breeze',
    audioLabel: 'Pentatonic Ambient Pad',
    isDark: false,
    swatch: 'from-[#FAF7F2] to-[#DCE3D8]',
  },
  {
    id: 'rain',
    name: 'Rain',
    subtitle: 'Monsoon Window & Ripples',
    audioLabel: 'Filtered Monsoon & Thunder',
    isDark: true,
    swatch: 'from-[#2C3E4C] to-[#4A6070]',
  },
  {
    id: 'fireplace',
    name: 'Fireplace',
    subtitle: 'Chimney Hearth',
    audioLabel: 'Hearth Rumble & Crackles',
    isDark: true,
    swatch: 'from-[#231410] to-[#C85A32]',
  },
  {
    id: 'cosmos',
    name: 'Cosmos',
    subtitle: 'Midnight Starlight',
    audioLabel: 'Ethereal Harmonic Drone',
    isDark: true,
    swatch: 'from-[#0E1324] to-[#27335C]',
  },
  {
    id: 'stream',
    name: 'Stream',
    subtitle: 'Forest Brook',
    audioLabel: 'Flowing Water Acoustics',
    isDark: false,
    swatch: 'from-[#E7EFE4] to-[#7AA095]',
  },
  {
    id: 'study',
    name: 'Study',
    subtitle: 'Late-Night Desk',
    audioLabel: 'Warm Rhodes & Night Rain',
    isDark: true,
    swatch: 'from-[#1B1917] to-[#A96838]',
  },
];

export type SoundVolumes = Record<FocusSceneId, number>;

export const DEFAULT_VOLUMES: SoundVolumes = {
  calm: 0.7,
  rain: 0,
  fireplace: 0,
  cosmos: 0,
  stream: 0,
  study: 0,
};
