<template>
    <v-item-group  v-model="radio_selected" row @update:model-value="getRadioButton()">      
        <v-row align="center" justify="center"> 
            <v-card  class="pa-5 mx-5"  color="#FFFFFF" flat> 
                <v-row>
                    <v-img cover :src="ShadowImg" width="170" />   
                </v-row>
                <v-item  key ="shadow" v-slot:default="{ isSelected: active, toggle }">
                    <v-col @click="toggle()">  
                        <v-row align="center" justify="center">                                
                            <v-icon  v-if="!active" >mdi-checkbox-blank-circle-outline</v-icon>
                            <v-icon  v-if="active"  >mdi-circle-slice-8</v-icon>    
                        </v-row>            
                    </v-col>                
                </v-item>
            </v-card>
            <v-card  class="pa-5 mx-5 "  color="#FFFFFF" flat> 
                <v-row>
                    <v-img cover :src="OutlineImg" width="170" />   
                </v-row>
                <v-item  key ="outline" v-slot:default="{ isSelected: active, toggle }">
                    <v-col  @click="toggle()">      
                        <v-row align="center" justify="center">                               
                            <v-icon  v-if="!active"  >mdi-checkbox-blank-circle-outline</v-icon>
                            <v-icon  v-if="active"   >mdi-circle-slice-8</v-icon>      
                        </v-row>          
                    </v-col>                
                </v-item>
            </v-card>
            <v-card  class="pa-5 mx-5"  color="#FFFFFF" flat> 
                <v-row>
                    <v-img cover :src="BothImg" width="170" />  
                </v-row>
                <v-item  key="both"  v-slot:default="{ isSelected: active, toggle }">
                    <v-col  @click="toggle()">  
                        <v-row align="center" justify="center">  
                            <v-icon  v-if="!active"  >mdi-checkbox-blank-circle-outline</v-icon>
                            <v-icon  v-if="active"   >mdi-circle-slice-8</v-icon>    
                        </v-row>            
                    </v-col>                
                </v-item>
            </v-card>              
        </v-row> 
    </v-item-group>    
</template>
<script>

import { img } from "@/imagePath";
import eventBus from "@/eventBus";
import {mapState, mapMutations} from 'vuex' 
export default {
    name:"PickEffect",
     data () {
      return {
          model:null,
          radio_selected: null,
          prev_select:null,
          BothImg: img('both.png'),
          ShadowImg: img('shadow.png'),
          OutlineImg: img('outline.png')
      }
    },

    computed:{
        ...mapState(['current_display','design_displays'])
    },
    methods:
    {
        ...mapMutations(['setCurrentDisplay', 'updateDisplay']),
        getRadioButton()
        {
            var display = true;
            if (typeof this.radio_selected == 'undefined' )
                display = false;
           
            if(this.radio_selected == 0) //shadow
                display = false;


			this.$cookies.set("radio_selected",this.radio_selected)
            this.setCurrentDisplay("BoatName");
            this.updateDisplay({ display: 'BoatName', path: 'shadow.enable', value: false });
            this.updateDisplay({ display: 'BoatName', path: 'stroke.enable', value: false });
            switch(this.radio_selected )
            {
                case 0://shadow  
                    this.updateDisplay({ display: 'BoatName', path: 'effect', value: "Shadow" });
                 //   this.design_displays.BoatName.shadow.color = "#000000" ;    
                    this.updateDisplay({ display: 'BoatName', path: 'shadow.enable', value: (this.radio_selected == 0)?true:false });
                break;
                case 1://outline
                     this.updateDisplay({ display: 'BoatName', path: 'effect', value: "Outline" });
                    this.updateDisplay({ display: 'BoatName', path: 'stroke.enable', value: true });
            
                break;
                case 2://both
                    this.updateDisplay({ display: 'BoatName', path: 'effect', value: "ShadowOutline" });
                    this.updateDisplay({ display: 'BoatName', path: 'stroke.enable', value: true });
                    this.updateDisplay({ display: 'BoatName', path: 'shadow.enable', value: true });
              
                break;
                default:
                    this.updateDisplay({ display: 'BoatName', path: 'shadow.enable', value: false });
                    this.updateDisplay({ display: 'BoatName', path: 'stroke.enable', value: false });
                break;
            }

      
             this.$emit('displaySpecialEffects',display);
        },        
    },

    created(){


        eventBus.on('reset_display',() => {

            console.log("jere")
            this.model = null;
            this.radio_selecte = null;
            this.prev_select = null;
        })
    },
    mounted(){

       // this.radio_selected  = 	this.$cookies.get("radio_selected")
       // console.log(      this.radio_selected )
    }

    
}
</script>