<template>
	<v-container>
		<v-row>
			<v-col cols="12" sm="6">
				<v-text-field 
					placeholder="Rego Number"
					label="Rego Number"
					v-model="input_regonumber"
					@update:model-value="onChange(input_regonumber)"                
					variant="outlined"  >          
					
				</v-text-field>      
			</v-col>
		
			<v-col cols="12" sm="6" align-end justify-end>
				<v-row>
					<v-col>
						<v-checkbox v-model="slanted" label="Slanted"></v-checkbox>
					</v-col>
		
				</v-row>
			</v-col>
		</v-row>
	</v-container>    
</template>
<script>
import eventBus from "@/eventBus";
import {mapState, mapMutations} from 'vuex' 

export default {
	name:"InputRego",
	data:()=>({ 
		slanted:null,
		input_regonumber:null,
	}),

	watch:{
		slanted(val){
			this.setCurrentDisplay("RegoNumber")
			this.updateDisplay({ display: 'RegoNumber', path: 'slanted', value: val })
		}
	},
	
	computed:{
		...mapState(['addable','design_displays','current_display'])
	},
	methods: {
		...mapMutations(['setCurrentDisplay', 'updateDisplay', 'setAddableFlag']),
		onChange()  {
			this.setCurrentDisplay("RegoNumber");
			this.setAddableFlag({ product: 'regonumbers', key: 'bt_visible', value: true });
			if(this.input_regonumber.length == 0) {
				this.input_regonumber = null;
				this.setAddableFlag({ product: 'regonumbers', key: 'bt_visible', value: false });
				this.updateDisplay({ display: 'RegoNumber', path: 'text', value: "Rego Number" });
			}
			else{
				this.updateDisplay({ display: 'RegoNumber', path: 'text', value: this.input_regonumber });
			}
		}
	},
	created(){
		eventBus.on('reset_display',() => {
			this.input_regonumber = null;
		})
	},
	mounted(){
		if(this.design_displays.RegoNumber.text != "Rego Number"){
			this.input_regonumber  = this.design_displays.RegoNumber.text;
		}
	}
};
</script>