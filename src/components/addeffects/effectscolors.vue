<template>
    <v-row  align="center" justify="center">       
        <v-col cols="12" md="6" align="center" justify="center" >    
            <a>Shadow Colour</a>                  
            <madvColorPalette default_color="MidGrey" v-on:picked="shadowColorPicked" :colors_array="color_array"/>    
        </v-col>
        <v-col cols="12" md="6"  align="center" justify="center">
            <a>Outline Colour</a>         
            <madvColorPalette v-on:picked="outlineColorPicked" :colors_array="color_array"/>    
        </v-col>
    </v-row>  
</template>

<script>
import madvColorPalette from "@/components/gui/colorpalette.vue";
import {mapState, mapMutations} from 'vuex'

export default {
    name:"EffectsColors",

    components: {madvColorPalette,  },
    data () {
      return {
          disabled_shadow:false,
          disabled_outline:false,
        }
    },
    computed: {
        ...mapState({ color_array: 'pickable_colors' }),
    },
    methods: {
        ...mapMutations(['updateDisplay']),
        
        shadowColorPicked(color) {
            if(color == null)
                return;
            this.updateDisplay({ display: 'BoatName', path: 'shadow.color', value: color });
        },

        outlineColorPicked(color) {
            if(color == null)
                return;
            
            this.updateDisplay({ display: 'BoatName', path: 'stroke.color', value: color });
        },
    },


    
}
</Script>
