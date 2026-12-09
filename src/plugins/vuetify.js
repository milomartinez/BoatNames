import 'vuetify/styles'
import { createVuetify } from 'vuetify'

// Vuetify 2 default colours and input style, so the upgrade keeps the same look.
export default createVuetify({
  defaults: {
    VTextField: { variant: 'underlined' },
    VSelect: { variant: 'underlined' },
    VCombobox: { variant: 'underlined' },
  },
  theme: {
    defaultTheme: 'light',
    themes: {
      light: {
        dark: false,
        colors: {
          primary: '#1976D2',
          secondary: '#424242',
          accent: '#82B1FF',
          error: '#FF5252',
          info: '#2196F3',
          success: '#4CAF50',
          warning: '#FFC107',
        },
      },
    },
    // Generates secondary-lighten-2 (used by the "Choose Letter Style" button)
    variations: {
      colors: ['secondary'],
      lighten: 2,
      darken: 0,
    },
  },
})
