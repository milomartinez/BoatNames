const { defineConfig } = require('@vue/cli-service')


module.exports = defineConfig({
  publicPath: "/designnew/",

  transpileDependencies: [
    'vuetify'
  ],
  configureWebpack: {
    devtool: 'source-map'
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
