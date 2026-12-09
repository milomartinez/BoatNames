<template>
  <v-row>
    <v-col cols="12" sm="6">
      <v-text-field 
        placeholder="Your Boat Name"
        label="Your Boat Name"
        v-model="input_boatname"
        @update:model-value="onChange(input_boatname)"
        variant="outlined"  >        
      </v-text-field>      
    </v-col>

  </v-row>
</template>
<script>

import {mapState, mapMutations} from 'vuex' 

export default {
	name:"BoatName",
	data () {
		return {
			input_boatname:null,
		}
	},

	computed:{
		...mapState(['addable','design_displays','current_display'])
	},
	
	methods: {
		...mapMutations(['setCurrentDisplay', 'updateDisplay', 'setAddableFlag']),
		onChange (){
	
			this.setCurrentDisplay("BoatName");
			this.setAddableFlag({ product: 'names', key: 'bt_visible', value: true });
			console.log("(this.input_boatname.:"+this.input_boatname);
			if(this.input_boatname.length == 0) {
					
				this.input_boatname = null;
				this.setAddableFlag({ product: 'names', key: 'bt_visible', value: false });
				this.updateDisplay({ display: 'BoatName', path: 'text', value: "Your Boat Name" });
					
			}
			else {
					console.log("1");
				this.updateDisplay({ display: 'BoatName', path: 'text', value: this.input_boatname });
					console.log("2");
			}
		}		
	},

	mounted(){
		if(this.design_displays.BoatName.text != "Your Boat Name"){
			this.input_boatname  = this.design_displays.BoatName.text;
		}
	}
}
</script>