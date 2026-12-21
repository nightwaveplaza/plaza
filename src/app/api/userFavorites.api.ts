import api from '@app/api/index.ts';
import type { ResultResource, UserFavoritesCollection } from '@app/types';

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
  exportFavorites: () =>
    api.post<{ link: string }>('v2/users/me/favorites/export'),
};
