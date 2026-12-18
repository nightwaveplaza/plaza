import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { useNowPlayingStatus } from '@app/composables/player/useNowPlayingStatus';
import { useSocketStore } from '@app/composables/useSocketStore.ts';
import type { StatusResource } from '@app/types';

export interface AppSocketController {
  connect(): void;
  disconnect(): void;
}

const noopController: AppSocketController = {
  connect: () => {},
  disconnect: () => {},
};

let controller: AppSocketController | null = null;

export function initAppSocket(): AppSocketController {
  if (controller) return controller;

  const { setStatus, listeners, reactions } = useNowPlayingStatus();
  const { isConnected, isDead } = useSocketStore();

  const appId = import.meta.env.VITE_REVERB_APP_ID;
  if (!appId) {
    isDead.value = true;
    controller = noopController;
    return controller;
  }

  // wsPath is prefixed to /app/<key>, so the socket is wss://plaza.one/echo/app/<key>
  const echo = new Echo({
    broadcaster: 'reverb',
    Pusher,
    key: appId,
    wsHost: 'plaza.one',
    wsPort: 80,
    wssPort: 443,
    forceTLS: true,
    enabledTransports: ['ws', 'wss'],
    wsPath: '/echo',
    disableStats: true,
    withoutInterceptors: true,
  });

  echo.connector.onConnectionChange(status => {
    isConnected.value = status === 'connected';
    if (status === 'failed') {
      isDead.value = true;
    }
  });

  // Leading dot keeps the broadcast name as sent (status, listeners, reactions)
  echo
    .channel('status')
    .listen('.status', (data: StatusResource) => setStatus(data))
    .listen('.listeners', (data: { listeners: number }) => {
      listeners.value = data.listeners;
    })
    .listen('.reactions', (data: { reactions: number }) => {
      reactions.value = data.reactions;
    });

  controller = {
    connect(): void {
      const status = echo.connectionStatus();
      if (status !== 'connected' && status !== 'connecting') {
        // Reconnect the existing Pusher client so channel subscriptions and status listeners stay attached
        echo.connector.pusher.connect();
      }
    },
    disconnect(): void {
      if (echo.connectionStatus() !== 'disconnected') {
        echo.disconnect();
      }
    },
  };

  return controller;
}
