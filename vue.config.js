const { defineConfig } = require('@vue/cli-service')
const { VuetifyPlugin } = require('webpack-plugin-vuetify')


module.exports = defineConfig({
  publicPath: "/designnew/",

  transpileDependencies: [
    'vuetify'
  ],
  configureWebpack: {
    devtool: 'source-map',
    plugins: [new VuetifyPlugin({ autoImport: true })]
  },
  // Vue 3 compile-time flag Vue CLI 5 doesn't define (silences the console warning)
  chainWebpack: config => {
    config.plugin('define').tap(args => {
      args[0].__VUE_PROD_HYDRATION_MISMATCH_DETAILS__ = 'false'
      return args
    })
  },

    devServer: {
      proxy: {
        '/wp-json/boatnames': {
          target: 'https://www.boatnames.com.au',
          changeOrigin: true,
          secure: false,
          pathRewrite: {
            '^/wp-json/boatnames': '/wp-json/boatnames'
          }
        }
      }
    }

})
