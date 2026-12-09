<template>
	<v-row >
		<v-col cols="12" sm="6" align="center" justify="center">
			<a>Home Port Colour</a>
			<madvColorPalette v-on:picked="nameColorPicked" :colors_array="color_array"/>
		</v-col> 
		<v-col cols="12" sm="6" align="center" justify="center">
			<a>Boat Colour</a>
			<madvColorPalette v-on:picked="boatColorPicked" :colors_array="color_array" default_color="White"/>
		</v-col> 
	</v-row>
</template>
<script>
import {mapState, mapMutations} from 'vuex'
import madvColorPalette from "@/components/gui/colorpalette.vue";
   
export default {
    name:"ColourPick",
    components: {madvColorPalette  },
    
    data: () => ({}),

    computed: {
        ...mapState({ color_array: 'pickable_colors' }),
    },
    methods: {
		...mapMutations(['setCurrentDisplay', 'updateDisplay']),
		boatColorPicked(color) {

			this.setCurrentDisplay("HomePort");
			this.updateDisplay({ display: 'HomePort', path: 'back_color', value: color });
		},
		nameColorPicked(color) {
			this.setCurrentDisplay("HomePort");
			this.updateDisplay({ display: 'HomePort', path: 'font_color', value: color });
		},
	},
    created() {
    }
}
</script>
