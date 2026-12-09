import { type WindowHeaderButtons } from '@app/types/enums.ts';

export interface WindowConfig {
  width: number;
  height?: number;

  titleKey?: string;
  title?: string;

  headerButtons?: WindowHeaderButtons[];
  isAlert?: boolean;
  icon?: string;
}

export interface WindowState extends WindowConfig {
  id: string;
  component: string;

  x: number;
  y: number;
  isMinimized: boolean;
  zIndex: number;

  params?: AlertWindowParams | SongWindowParams;
}

export interface AlertWindowParams {
  type: string;
  text: string;
  title?: string;
}

export interface SongWindowParams {
  songId: string;
}

export enum PlayerState {
  IDLE = 0,
  LOADING = 1,
  PLAYING = 2,
}
