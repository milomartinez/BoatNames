<template>
    <v-container>
		<v-col >
			<v-row  >  
				<v-col cols="12" md="6" align="center" justify="center">             
					<a>Rego Colour</a>
					<madvColorPalette v-on:picked="regoColorPicked" :colors_array="color_array"/>          
				</v-col>
				<v-col cols="12" md="6" align="center" justify="center">
					<a>Boat Colour</a>
					<madvColorPalette v-on:picked="boatColorPicked" :colors_array="color_array"/>    
				</v-col>            
			</v-row>
			<v-row >            
				<v-col cols="12" md="6" align="center" justify="center"  >  
					<v-card class="px-5 mx-5" flat>  
						<v-row align="center" justify="center"   >         
							<v-img cover 
								eager
								width="200"
								max-width="200"
								max-height="80" 
								:src="ShadowImg" 
							/> 
						</v-row> 
						<v-row align="center" justify="center"   >  
							<v-checkbox  
								v-model="disabled_shadow" 
								false-icon="mdi-checkbox-blank-circle-outline"
								true-icon="mdi-circle-slice-8" 
								@update:model-value="shadowPicked()" >							
							</v-checkbox>
						</v-row> 
					</v-card>
					<v-row align="center" justify="center"   >  
						<madvColorPalette  default_color="MidGrey" v-on:picked="shadowColorPicked" :colors_array="color_array"/>    
					</v-row> 					
				</v-col>
				<v-col cols="12" md="6" align="center" justify="center">
					<v-card class="px-5 mx-5" flat> 
						<v-row align="center" justify="center"> 
							<v-img cover   
								eager
								width="200"
								max-width="200"
								max-height="80" 
								:src="OutlineImg" 
							/>  
						</v-row> 
						<v-row align="center" justify="center"> 
							<v-checkbox 
								false-icon="mdi-checkbox-blank-circle-outline"
								true-icon="mdi-circle-slice-8" 
								v-model="disabled_outline" 
								@update:model-value="outlinePicked()" >
							</v-checkbox>
						</v-row>  
					</v-card>
					<v-row align="center" justify="center">   
						<madvColorPalette v-on:picked="outlineColorPicked" :colors_array="color_array"/>    
					</v-row> 				
				</v-col>
			</v-row>
		</v-col>
	</v-container>    
</template>
<script>
import {mapState, mapMutations} from 'vuex'
import { img } from "@/imagePath";
import eventBus from "@/eventBus";
import madvColorPalette from "@/components/gui/colorpalette.vue";
     
export default {
    name:"RegoColours",
    components:{madvColorPalette},
    data(){
        return{
            disabled_outline:null,
            disabled_shadow:null,
            ShadowImg: img('shadow.png'),
            OutlineImg: img('outline.png')
        }
    },

    computed: {
        ...mapState({ color_array: 'pickable_colors' }),
    },
    methods:{
        ...mapMutations(['setCurrentDisplay', 'updateDisplay']),

        regoColorPicked(color)
        {
            var _color ={ color: "#000000", name:"Black"};
            if(color != null)
            _color = color;
            this.setCurrentDisplay("RegoNumber");
            this.updateDisplay({ display: 'RegoNumber', path: 'font_color', value: _color });

        },
        
        outlineColorPicked(color)
        {
            var _color ={ color: "#000000", name:"Black"};
            if(color != null)
            _color = color;
            this.updateDisplay({ display: 'RegoNumber', path: 'stroke.color', value: _color });
        },
        
        shadowColorPicked(color) {
            var _color ={ color: "#FFFFFF", name:"White"};
            if(color != null)
            _color = color;
            console.log(_color);
            this.updateDisplay({ display: 'RegoNumber', path: 'shadow.color', value: _color });
        },

        outlinePicked(){
			if(!this.disabled_outline)
				this.setCurrentDisplay("RegoNumber");
            this.updateDisplay({ display: 'RegoNumber', path: 'stroke.enable', value: this.disabled_outline });
        },

        shadowPicked() {
            if(this.disabled_shadow)
				this.setCurrentDisplay("RegoNumber");
            this.updateDisplay({ display: 'RegoNumber', path: 'shadow.enable', value: this.disabled_shadow });
        },

        boatColorPicked(color) {   
            var _color ={ color: "#FFFFFF", name:"White"};
            if(color != null)
            _color = color;
            this.setCurrentDisplay("RegoNumber");
            this.updateDisplay({ display: 'RegoNumber', path: 'back_color', value: _color });
        },
    },
    created()
    {
        eventBus.on('reset_display',() => {
            this.disabled_outline = null;
            this.disabled_shadow = null;
        })
    }
}
</script>