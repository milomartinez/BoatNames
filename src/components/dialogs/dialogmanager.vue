<template>    
	<v-dialog
		v-model="dialog"
		max-width="650px"> 
		<Add2CartResponseOk />
	</v-dialog>
</template>
<script>
import {mapState, mapMutations} from 'vuex' 

import Add2CartResponseOk from '@/components/dialogs/add2cartresponseok'
export default {
	name:"dialog-manager",
	components:{Add2CartResponseOk},
	methods: {
		...mapMutations(['setAddableFlag', 'clearMsgPopup']),
	},
	computed:{
		...mapState(['msg_popups','addable']),
		dialog:{
			get: function() {                
				var result = (this.msg_popups.type != null ) ;
				//result = true; // just for testing, force dialog to be open
				return    result  
			},
			set: function(value) {
				this.clearMsgPopup()
				if(value)
					return;
				for(var e in this.addable)
					this.setAddableFlag({ product: e, key: 'popup', value: false });
			
			}            
		}       
	}
}
</script>