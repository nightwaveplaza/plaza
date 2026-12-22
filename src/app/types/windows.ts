import { type Win, type WindowHeaderButtons } from '@app/types/enums.ts';

export interface WindowConfig {
  width: number;
  height?: number;

  resizable?: boolean;
  minWidth?: number;
  minHeight?: number;
  maxWidth?: number;
  maxHeight?: number;

  titleKey?: string;
  title?: string;

  headerButtons?: WindowHeaderButtons[];
  isAlert?: boolean;
  icon?: string;
}

export interface WindowBounds {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
}

export interface WindowState extends WindowConfig {
  id: string;
  win: Win;
  component: string;

  x: number;
  y: number;
  isMinimized: boolean;
  zIndex: number;

  params?: WindowParams;
}

export interface AlertWindowParams {
  type: string;
  text: string;
  title?: string;
}

export interface FavoritesExportWindowParams {
  link: string;
}

export interface SongWindowParams {
  songId: string;
}

export interface ArtworkWindowParams {
  src: string;
  alt: string;
}

export type WindowParams =
  AlertWindowParams | FavoritesExportWindowParams | SongWindowParams | ArtworkWindowParams;
