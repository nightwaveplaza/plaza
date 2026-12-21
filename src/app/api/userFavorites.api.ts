import axios from 'axios';
import api from '@app/api/index.ts';
import type { ResultResource, UserFavoritesCollection } from '@app/types';
import { parseContentDispositionFilename } from '@app/utils/download.ts';

// prettier-ignore
export const userFavoritesApi = {
  getFavorites: (data: { page: number }) =>
    api.get<UserFavoritesCollection>('v2/users/me/favorites', { ...data }),
  addFavorite: (data: { song_id: string }) =>
    api.post<ResultResource>('/v2/users/me/favorites', { ...data }),
  deleteFavorite: (data: { id: number }) =>
    api.delete<ResultResource>(`v2/users/me/favorites/${data.id}`),
  deleteFavorites: (data: { ids: number[] }) =>
    api.delete('v2/users/me/favorites', data),
  exportFavorites: async (): Promise<{ blob: Blob; filename: string }> => {
    try {
      const response = await api.getBlob('v2/users/me/favorites/export');
      const blob =
        response.data.type && response.data.type !== 'application/octet-stream'
          ? response.data
          : new Blob([response.data], { type: 'text/csv' });
      const filename = parseContentDispositionFilename(response.headers['content-disposition']);
      return { blob, filename };
    } catch (err) {
      // Axios leaves error payloads as Blobs when responseType is 'blob'
      if (axios.isAxiosError(err) && err.response?.data instanceof Blob) {
        try {
          err.response.data = JSON.parse(await err.response.data.text());
        } catch {
          // Leave non-JSON error payloads as-is
        }
      }
      throw err;
    }
  },
};
