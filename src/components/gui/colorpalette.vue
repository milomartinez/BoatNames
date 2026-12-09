<template>
    <v-item-group >
        <v-card variant="outlined" class="pa-5 ma-1" width="350"> 
            <v-row>
                <v-col class="py-0 px-5">
                    <v-card id="maindisplay"
                       variant="outlined">
                        <v-card      
                        flat                 
                            :color="pickedColorData.color"
                        
                            height="50">
                            <v-img cover v-if="typeof pickedColorData.image != 'undefined'" 
                                width="100%" height="100%"
                                :src="pickedColorData.image"/>
                            <div></div>
                        </v-card>
                    </v-card>
                </v-col>
            </v-row>  
            <v-row>
                <v-col class="py-2">                    
                    <a>{{pickedColorData.name}}</a>                        
                </v-col>
            </v-row>  
            <v-row>
                <v-col
                class="pa-1"
                v-for="(n,idx) in this.colors_array"
                :key="idx"
                cols="2"                          
                md="2" >
                    <v-item v-slot:default="{ isSelected: active, toggle }">
                        <v-card
                        variant="outlined"
                      
                        >
                            <v-card                               
                                :color=n.color 
                                class="d-flex align-center"
                                width="50"
                                height="20"
                                @click="toggle(); onPick(n,!active) ">
                          
                                    <v-img cover v-if="typeof n.image != 'undefined'" 
                                        width="50" height="20"
                                        :src="n.image"/>    
                                    <!--
                                    <v-scroll-y-transition>
                                            <v-icon  v-if="active" class="center " dark right>mdi-checkbox-marked-circle</v-icon>
                                    </v-scroll-y-transition >    
                                    -->
         
                            </v-card>
                        </v-card>
                    </v-item>
                </v-col>
            </v-row>
        </v-card>
    </v-item-group>
</template>

<script>

import eventBus from "@/eventBus";
export default {
    name:"madvColorPalette",
    props:["colors_array","default_color"],

    data()
    {
        return{
     
            pickedColorData:null,
        }
    },
    methods:
    {
           
        onPick(data,  active)
        {   
           this.pickedColorData = data;
           if(!active)data = null;
            this.$emit("picked", data);
        
        },     

        init(){
            var colorName = (typeof this.default_color == 'undefined')?"Black":this.default_color ;       
            // swatch image URLs are resolved once when the colours are stored (App.vue)
            this.pickedColorData  = this.colors_array[colorName]
            
        }
    },
    created() {
        this.init();
        eventBus.on('reset_display',() => {
            this.init();
       })
        
    }
  
  
}
</script>
<style  scoped>

#maindisplay{
  
    border: 1px solid grey !important
}
</style>