const { defineConfig } = require('@vue/cli-service')

const isDev = process.env.NODE_ENV === 'development'

module.exports = defineConfig({
  publicPath: "/designnew/designtmp/",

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
