import { VueQueryPlugin } from '@tanstack/vue-query';
import { boot } from 'quasar/wrappers';

export default boot(({ app }) => {
  VueQueryPlugin.install(app, {})
});
