import { computed, ref } from 'vue';
import type { User } from '@app/types';
import { useReactions } from '@app/composables/useReactions.ts';
import { usePlatform } from '@app/platform/index.ts';
import { useApi } from '@app/composables/useApi.ts';
import { userApi } from '@app/api/user.api.ts';
import type { ApiError } from '@app/utils/apiErrorHandler.ts';

const { execute: getUser } = useApi(userApi.getUser);

const user = ref<User | null>(null);
const resetToken = ref<string | null>(null);

export function useAuth() {
  const { resetReaction } = useReactions();
  const isSigned = computed(() => user.value !== null);

  const fetchUser = async () => {
    try {
      const res = await getUser();
      user.value = res.data;
    } catch (e) {
      if ((e as ApiError).code === 401) {
        if (user.value !== null) {
          unsetUser();
        } else {
          usePlatform().auth.clearSession();
        }
        return;
      }
      console.error('Failed to get user');
    }
  };

  const unsetUser = () => {
    resetReaction();
    usePlatform().auth.clearSession();
    user.value = null;
  };

  return { fetchUser, unsetUser, user, isSigned, resetToken };
}
