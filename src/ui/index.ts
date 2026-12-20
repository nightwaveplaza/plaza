import type { App, Plugin } from 'vue';
import WinList from '@ui/components/data/WinList.vue';
import WinListBox from '@ui/components/forms/WinListBox.vue';
import WinRadio from '@ui/components/forms/WinRadio.vue';
import WinIcon from '@ui/components/data/WinIcon.vue';
import WinLoadingBar from '@ui/components/data/WinLoadingBar.vue';
import WinLoadingOverlay from '@ui/components/data/WinLoadingOverlay.vue';
import WinPagination from '@ui/components/data/WinPagination.vue';
import WinSprite from '@ui/components/data/WinSprite.vue';
import WinButton from '@ui/components/forms/WinButton.vue';
import WinCheckbox from '@ui/components/forms/WinCheckbox.vue';
import WinField from '@ui/components/forms/WinField.vue';
import WinInput from '@ui/components/forms/WinInput.vue';
import WinSelect from '@ui/components/forms/WinSelect.vue';
import WinActions from '@ui/components/layout/WinActions.vue';
import WinRow from '@ui/components/layout/WinRow.vue';
import WinStack from '@ui/components/layout/WinStack.vue';
import WinStatusBar from '@ui/components/layout/WinStatusBar.vue';
import WinStatusBarCell from '@ui/components/layout/WinStatusBarCell.vue';
import WinWindowBody from '@ui/components/layout/WinWindowBody.vue';
import WinWindowFrame from '@ui/components/layout/WinWindowFrame.vue';
import WinMenu from '@ui/components/navigation/WinMenu.vue';
import WinMenuAction from '@ui/components/navigation/WinMenuAction.vue';
import WinToolbar from '@ui/components/navigation/WinToolbar.vue';
import WinToolbarButton from '@ui/components/navigation/WinToolbarButton.vue';
import WinGroupBox from '@ui/components/surfaces/WinGroupBox.vue';
import WinMemo from '@ui/components/surfaces/WinMemo.vue';
import WinPanel from '@ui/components/surfaces/WinPanel.vue';
import WinTab from '@ui/components/surfaces/WinTab.vue';
import WinTabs from '@ui/components/surfaces/WinTabs.vue';
import { UI_ICON_RESOLVER_KEY, type PlazaUiOptions } from '@ui/types.ts';
import { initUiPixelScale } from '@ui/utils/pixelScale.ts';

export type {
  PlazaUiOptions,
  UiIcon,
  UiIconResolver,
  UiListBoxOption,
  UiResizeDirection,
  UiSelectOption,
  UiSpacing,
  WinTabItem,
  WinTabsContext,
} from '@ui/types.ts';
export { UI_ICON_RESOLVER_KEY, WIN_TABS_KEY } from '@ui/types.ts';
export {
  WinActions,
  WinButton,
  WinCheckbox,
  WinField,
  WinGroupBox,
  WinIcon,
  WinInput,
  WinList,
  WinListBox,
  WinLoadingBar,
  WinLoadingOverlay,
  WinMemo,
  WinMenu,
  WinMenuAction,
  WinPagination,
  WinPanel,
  WinRadio,
  WinRow,
  WinSelect,
  WinSprite,
  WinStack,
  WinStatusBar,
  WinStatusBarCell,
  WinTab,
  WinTabs,
  WinToolbar,
  WinToolbarButton,
  WinWindowBody,
  WinWindowFrame,
};

export const plazaUi: Plugin<[PlazaUiOptions?]> = {
  install(app: App, options?: PlazaUiOptions): void {
    initUiPixelScale();

    if (options?.resolveIcon) {
      app.provide(UI_ICON_RESOLVER_KEY, options.resolveIcon);
    }

    app.component('WinActions', WinActions);
    app.component('WinButton', WinButton);
    app.component('WinCheckbox', WinCheckbox);
    app.component('WinField', WinField);
    app.component('WinGroupBox', WinGroupBox);
    app.component('WinIcon', WinIcon);
    app.component('WinInput', WinInput);
    app.component('WinList', WinList);
    app.component('WinListBox', WinListBox);
    app.component('WinLoadingBar', WinLoadingBar);
    app.component('WinLoadingOverlay', WinLoadingOverlay);
    app.component('WinMemo', WinMemo);
    app.component('WinMenu', WinMenu);
    app.component('WinMenuAction', WinMenuAction);
    app.component('WinPagination', WinPagination);
    app.component('WinPanel', WinPanel);
    app.component('WinRadio', WinRadio);
    app.component('WinRow', WinRow);
    app.component('WinSelect', WinSelect);
    app.component('WinSprite', WinSprite);
    app.component('WinStack', WinStack);
    app.component('WinStatusBar', WinStatusBar);
    app.component('WinStatusBarCell', WinStatusBarCell);
    app.component('WinTab', WinTab);
    app.component('WinTabs', WinTabs);
    app.component('WinToolbar', WinToolbar);
    app.component('WinToolbarButton', WinToolbarButton);
    app.component('WinWindowBody', WinWindowBody);
    app.component('WinWindowFrame', WinWindowFrame);
  },
};

export default plazaUi;
