import { createApp } from 'vue'
import App from './App.vue'
import store from './store'
import router from './router'
import vuetify from './plugins/vuetify';
import './assets/global.css'
import { img } from './imagePath'
// es2015 module
import VueCookies from 'vue-cookies'
//Vue.use(VueAxios, axios)

// Design fonts live in public/fnts/ (copied as-is, stable names) instead of being bundled by webpack.
// Load their @font-face CSS from the app's base path, so it works with any publicPath
// and when WordPress loads the JS directly (without index.html).
const fontsCss = document.createElement('link')
fontsCss.rel = 'stylesheet'
fontsCss.href = process.env.BASE_URL + 'fnts/fonts.css'
document.head.appendChild(fontsCss)
//window.$ = window.jQuery = require('jquery')



const app = createApp(App)
app.config.globalProperties.$img = img   // image URLs in templates: $img('tips/tip1_1.png')

app
  .use(store)
  .use(router)
  .use(vuetify)
  .use(VueCookies)
  .mount('#app')
