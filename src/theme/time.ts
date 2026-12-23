/** The app follows the light outside the car, so the screen never glares at night. */
export type Phase = 'dawn' | 'day' | 'dusk' | 'night';

export function phaseForHour(hour: number): Phase {
  if (hour >= 5 && hour < 8) return 'dawn';
  if (hour >= 8 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

export type ScenePalette = {
  skyTop: string;
  skyLow: string;
  sun: string;
  sunGlow: string;
  cloud: string;
  far: string;
  farShade: string;
  mid: string;
  midShade: string;
  near: string;
  nearShade: string;
  ground: string;
  groundShade: string;
  tree: string;
  treeShade: string;
  road: string;
  paint: string;
  stars: boolean;
};

type Biome = 'plains' | 'desert' | 'forest' | 'coast';
export type { Biome };

const base: Record<Phase, Pick<ScenePalette, 'skyTop' | 'skyLow' | 'sun' | 'sunGlow' | 'cloud' | 'road' | 'paint' | 'stars'>> = {
  dawn: { skyTop: '#7FB4D9', skyLow: '#FFD9B8', sun: '#FFF1C9', sunGlow: '#FFE3AE', cloud: '#FFF3E8', road: '#565B63', paint: '#FFF6E2', stars: false },
  day: { skyTop: '#4DB3E6', skyLow: '#C9ECF4', sun: '#FFE680', sunGlow: '#FFF3B8', cloud: '#FFFFFF', road: '#4A5156', paint: '#FFFFFF', stars: false },
  dusk: { skyTop: '#4A4A8C', skyLow: '#FF9D6B', sun: '#FFDD8A', sunGlow: '#FFB974', cloud: '#F58C82', road: '#40414F', paint: '#FFE6C7', stars: false },
  night: { skyTop: '#0B1A33', skyLow: '#24506B', sun: '#F4F1DC', sunGlow: '#3A6680', cloud: '#2B4E68', road: '#262D35', paint: '#C9D3D4', stars: true },
};

const land: Record<Biome, Record<Phase, Omit<ScenePalette, keyof (typeof base)['day']>>> = {
  plains: {
    dawn: { far: '#B9B5C6', farShade: '#A49FB6', mid: '#A9B77E', midShade: '#93A367', near: '#8BA452', nearShade: '#748D3F', ground: '#A8BB5B', groundShade: '#8FA547', tree: '#5F7F3C', treeShade: '#48652B' },
    day: { far: '#9CC9C9', farShade: '#82B7B9', mid: '#8CC46A', midShade: '#74AF55', near: '#6BB04A', nearShade: '#54983A', ground: '#8CCB57', groundShade: '#74B645', tree: '#2F8A4B', treeShade: '#1F6B38' },
    dusk: { far: '#8A5F92', farShade: '#75507F', mid: '#7C5C6E', midShade: '#694B5E', near: '#5F5558', nearShade: '#4E4549', ground: '#7B6A55', groundShade: '#665645', tree: '#3F4245', treeShade: '#303338' },
    night: { far: '#1E4258', farShade: '#193749', mid: '#17404A', midShade: '#12343D', near: '#12363A', nearShade: '#0D2A2E', ground: '#17413E', groundShade: '#113331', tree: '#0E2C2E', treeShade: '#092023' },
  },
  desert: {
    dawn: { far: '#D7A9A0', farShade: '#C3928C', mid: '#DB8D6C', midShade: '#C27457', near: '#CF7A4E', nearShade: '#B4623A', ground: '#EDB67E', groundShade: '#DB9D63', tree: '#6D8B53', treeShade: '#53703E' },
    day: { far: '#E7A98B', farShade: '#D59070', mid: '#E07F4F', midShade: '#C6653A', near: '#D26A3B', nearShade: '#B3512A', ground: '#F5C27A', groundShade: '#E5A95B', tree: '#3E9A5C', treeShade: '#2A7743' },
    dusk: { far: '#8D4A78', farShade: '#783C68', mid: '#A2445A', midShade: '#86354A', near: '#7A3145', nearShade: '#612437', ground: '#B8603F', groundShade: '#9B4C33', tree: '#4A3B4B', treeShade: '#382C3B' },
    night: { far: '#2B3F63', farShade: '#233554', mid: '#35395C', midShade: '#2A2D4B', near: '#292C4A', nearShade: '#1F2139', ground: '#3B3C58', groundShade: '#2E2F48', tree: '#1C2A3B', treeShade: '#131E2C' },
  },
  forest: {
    dawn: { far: '#A9B6CB', farShade: '#93A3BC', mid: '#7F9A9A', midShade: '#6A8586', near: '#5E8268', nearShade: '#4A6B54', ground: '#8FAE72', groundShade: '#789A5E', tree: '#3F6A4E', treeShade: '#2D513A' },
    day: { far: '#8DB9D8', farShade: '#74A4C6', mid: '#5E9FA0', midShade: '#4A8A8C', near: '#3C8A63', nearShade: '#2C7250', ground: '#7DBF63', groundShade: '#66A94F', tree: '#1F7A4D', treeShade: '#145C38' },
    dusk: { far: '#6D5C98', farShade: '#5C4C86', mid: '#54487C', midShade: '#463B6B', near: '#3F3860', nearShade: '#322C50', ground: '#5B5470', groundShade: '#4A445E', tree: '#2C2B4B', treeShade: '#201F3A' },
    night: { far: '#1C3D59', farShade: '#17334B', mid: '#143448', midShade: '#102A3B', near: '#0F2D38', nearShade: '#0B222B', ground: '#153C40', groundShade: '#0F2F33', tree: '#0A2529', treeShade: '#061A1D' },
  },
  coast: {
    dawn: { far: '#8FC0C9', farShade: '#7BAFBA', mid: '#6FB0BB', midShade: '#5A9DA9', near: '#C9B07F', nearShade: '#B49A67', ground: '#EFD9A7', groundShade: '#DDC48C', tree: '#5B8A64', treeShade: '#456F4D' },
    day: { far: '#2FA9C9', farShade: '#1F95B6', mid: '#1E8FB0', midShade: '#167B9A', near: '#E2C07F', nearShade: '#CDA865', ground: '#FBE3A6', groundShade: '#EBCF88', tree: '#2E9660', treeShade: '#1E7547' },
    dusk: { far: '#7A5C9C', farShade: '#694D8A', mid: '#5E4A86', midShade: '#4E3C73', near: '#8A5563', nearShade: '#724452', ground: '#C98468', groundShade: '#AE6E55', tree: '#40375A', treeShade: '#302946' },
    night: { far: '#17496A', farShade: '#123C58', mid: '#113A55', midShade: '#0D2F46', near: '#2B4252', nearShade: '#213543', ground: '#33505A', groundShade: '#284149', tree: '#0E2B35', treeShade: '#091F27' },
  },
};

export const scenePalette = (biome: Biome, phase: Phase): ScenePalette => ({ ...base[phase], ...land[biome][phase] });
