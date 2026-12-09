<template>
	<v-row  align="center" justify="center">
		<v-col cols="0" md="1" />		
		<v-col cols="12" md="5" justify="center" align="center">
			<a>Name Colour</a>
			<madvColorPalette v-on:picked="nameColorPicked" :colors_array="color_array" default_color="Black"/>
		</v-col> 
		<v-col cols="12"  md="5" justify="center" align="center" >
			<a>Boat Colour</a>
			<madvColorPalette v-on:picked="boatColorPicked" :colors_array="color_array"  default_color="White"/>
		</v-col>
		<v-col cols="0" md="1" />      
	</v-row>
</template>
<script>

import {mapState, mapMutations} from 'vuex'
import madvColorPalette from "@/components/gui/colorpalette.vue";
   
export default {
    name:"ColourPick",
    components: {madvColorPalette},
    
    data: () => ({
    

   
    }),

    computed: {
        ...mapState({ color_array: 'pickable_colors' }),
    },
    methods:
    {
      ...mapMutations(['setCurrentDisplay', 'updateDisplay']),
      boatColorPicked(newcolor)
      {       
        var _color ={ color: "rgba(255,255,255)", name:"White"};
        if(newcolor != null)
          _color = newcolor;
        this.setCurrentDisplay("BoatName");
        this.updateDisplay({ display: 'BoatName', path: 'back_color', value: _color });
      },
      nameColorPicked(newcolor)     {

        var _color = { color: "rgba(0,0,0)", name:"Black"};
        if(newcolor != null)
          _color = newcolor;
        this.setCurrentDisplay("BoatName");
        this.updateDisplay({ display: 'BoatName', path: 'font_color', value: _color });
      },
       
    },
    created()
    {

    }
}
</script>
