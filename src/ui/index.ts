import type { App, Plugin } from 'vue';
import WinList from '@ui/components/data/WinList.vue';
import WinLoadingBar from '@ui/components/data/WinLoadingBar.vue';
import WinPagination from '@ui/components/data/WinPagination.vue';
import WinButton from '@ui/components/forms/WinButton.vue';
import WinCheckbox from '@ui/components/forms/WinCheckbox.vue';
import WinField from '@ui/components/forms/WinField.vue';
import WinInput from '@ui/components/forms/WinInput.vue';
import WinSelect from '@ui/components/forms/WinSelect.vue';
import WinWindowFrame from '@ui/components/layout/WinWindowFrame.vue';
import WinMenu from '@ui/components/navigation/WinMenu.vue';
import WinMenuAction from '@ui/components/navigation/WinMenuAction.vue';
import WinGroupBox from '@ui/components/surfaces/WinGroupBox.vue';
import WinMemo from '@ui/components/surfaces/WinMemo.vue';
import WinPanel from '@ui/components/surfaces/WinPanel.vue';
import WinTab from '@ui/components/surfaces/WinTab.vue';
import WinTabs from '@ui/components/surfaces/WinTabs.vue';
import { UI_ICON_RESOLVER_KEY, type PlazaUiOptions } from '@ui/types.ts';

export type {
  PlazaUiOptions,
  UiIcon,
  UiIconResolver,
  UiSelectOption,
  UiSpacing,
  WinTabItem,
  WinTabsContext,
} from '@ui/types.ts';
export { UI_ICON_RESOLVER_KEY, WIN_TABS_KEY } from '@ui/types.ts';
export {
  WinButton,
  WinCheckbox,
  WinField,
  WinGroupBox,
  WinInput,
  WinList,
  WinLoadingBar,
  WinMemo,
  WinMenu,
  WinMenuAction,
  WinPagination,
  WinPanel,
  WinSelect,
  WinTab,
  WinTabs,
  WinWindowFrame,
};

export const plazaUi: Plugin<[PlazaUiOptions?]> = {
  install(app: App, options?: PlazaUiOptions): void {
    if (options?.resolveIcon) {
      app.provide(UI_ICON_RESOLVER_KEY, options.resolveIcon);
    }

    app.component('WinButton', WinButton);
    app.component('WinCheckbox', WinCheckbox);
    app.component('WinField', WinField);
    app.component('WinGroupBox', WinGroupBox);
    app.component('WinInput', WinInput);
    app.component('WinList', WinList);
    app.component('WinLoadingBar', WinLoadingBar);
    app.component('WinMemo', WinMemo);
    app.component('WinMenu', WinMenu);
    app.component('WinMenuAction', WinMenuAction);
    app.component('WinPagination', WinPagination);
    app.component('WinPanel', WinPanel);
    app.component('WinSelect', WinSelect);
    app.component('WinTab', WinTab);
    app.component('WinTabs', WinTabs);
    app.component('WinWindowFrame', WinWindowFrame);
  },
};

export default plazaUi;
