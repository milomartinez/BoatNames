// Replaces the Vue 2 `this.$root.$on / $emit` event bus (removed in Vue 3).
import mitt from 'mitt'

export default mitt()
