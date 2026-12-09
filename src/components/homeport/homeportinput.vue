<template>
    <v-row>      
        <v-col cols="12" sm="6">  
            <v-text-field 
                placeholder="Your Home Port"
                label="Your Home Port"
                v-model="homeport"  
                @update:model-value="onChange()"      
                variant="outlined"  > 
            </v-text-field> 
        </v-col>     
    </v-row>
</template>
<script>
import eventBus from "@/eventBus";
import {mapState, mapMutations} from 'vuex' 

export default {

	name:"home-port-input",
	data:()=>({
		homeport:"",
	}),
	computed:{
		...mapState(['addable','design_displays'])
	},
	methods: {
		...mapMutations(['setCurrentDisplay', 'updateDisplay', 'setAddableFlag']),
		onChange (){
			this.setCurrentDisplay("HomePort");
			this.setAddableFlag({ product: 'homeport', key: 'bt_visible', value: true });
	
			if(this.homeport.length == 0) {
				this.homeport = null;
				this.setAddableFlag({ product: 'homeport', key: 'bt_visible', value: false });
				this.updateDisplay({ display: 'HomePort', path: 'text', value: "Home Port" });
			} 
			else{
				this.updateDisplay({ display: 'HomePort', path: 'text', value: this.homeport });
			}
		},
	},
	created(){
		eventBus.on('reset_display',() => {
			this.homeport = null;
		})
	},
	mounted(){
		if(this.design_displays.HomePort.text != "Home Port"){
			this.homeport  = this.design_displays.HomePort.text;
		}
	}
}
</script>