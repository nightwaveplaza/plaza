import { Win, type WindowConfig, WindowHeaderButtons } from '@app/types';

export const registry: Record<Win, WindowConfig> = {
  [Win.ABOUT]: {
    titleKey: 'win.about.title',
    width: 350,
    icon: 'help_question_mark',
  },
  [Win.ALERT]: {
    width: 290,
    isAlert: true,
    icon: 'msg_warning',
  },
  [Win.HISTORY]: {
    titleKey: 'win.history.title',
    width: 400,
    height: 600,
    resizable: true,
    minWidth: 320,
    minHeight: 260,
    icon: 'calendar',
  },
  [Win.LOADING]: {
    titleKey: 'win.loading.title',
    width: 330,
    icon: 'modem',
    headerButtons: [],
  },
  [Win.NEWS]: {
    titleKey: 'win.news.title',
    width: 460,
    icon: 'document',
  },
  [Win.PLAYER]: {
    title: 'Nightwave Plaza',
    width: 450,
    headerButtons: [WindowHeaderButtons.BTN_MAXIMIZE, WindowHeaderButtons.BTN_MINIMIZE],
  },
  [Win.PLAYER_TIMER]: {
    titleKey: 'win.player_timer.title',
    width: 250,
    icon: 'clock',
  },
  [Win.RATINGS]: {
    titleKey: 'win.ratings.title',
    width: 440,
    height: 600,
    resizable: true,
    minWidth: 340,
    minHeight: 280,
    icon: 'chart',
  },
  [Win.SETTINGS]: {
    titleKey: 'win.settings.title',
    width: 340,
    icon: 'gears',
  },
  [Win.SETTINGS_LANGUAGE]: {
    titleKey: 'win.settings_language.title',
    width: 280,
    icon: 'world',
  },
  [Win.SONG]: {
    titleKey: 'win.song.title',
    width: 360,
    icon: 'cd_audio',
  },
  [Win.SUPPORT]: {
    titleKey: 'win.support.title',
    width: 380,
    icon: 'smiley',
  },
  [Win.USER]: {
    titleKey: 'win.user.title',
    width: 290,
    icon: 'user_computer',
  },
  [Win.USER_FAVORITES]: {
    titleKey: 'win.user_favorites.title',
    width: 450,
    height: 600,
    resizable: true,
    minWidth: 360,
    minHeight: 280,
    icon: 'world_star',
  },
  [Win.USER_FAVORITES_EXPORT]: {
    titleKey: 'win.user_favorites.title',
    width: 300,
    icon: 'world_star',
  },
  [Win.USER_LOGIN]: {
    titleKey: 'win.user_login.title',
    width: 480,
    icon: 'keys',
  },
  [Win.USER_PASSWORD]: {
    titleKey: 'win.user_password.title',
    width: 250,
    icon: 'keys',
  },
  [Win.USER_PROFILE_DELETE]: {
    titleKey: 'win.user_profile_delete.title',
    width: 320,
    icon: 'recycle_bin_full',
  },
  [Win.USER_PROFILE_EDIT]: {
    titleKey: 'win.user_profile_edit.title',
    width: 270,
    icon: 'settings-gear',
  },
  [Win.USER_REGISTER]: {
    titleKey: 'win.user_register.title',
    width: 430,
  },
  [Win.USER_RESET]: {
    titleKey: 'win.user_reset.title',
    width: 340,
    icon: 'keys',
  },
  [Win.USER_RESET_PASSWORD]: {
    titleKey: 'win.user_password.title',
    width: 280,
    icon: 'keys',
  },
};
