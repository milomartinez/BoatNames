<template>
    <v-container>       
        <v-col cols="12" align="center">
               <v-row class="mx-4 my-9">
                    <v-text-field 
                        v-model="tender_model"
                        placeholder="tender to lettering"
                        >
                    </v-text-field>
            </v-row>
            <v-row>
                <v-combobox
                    v-model="select"
                    :items="combo_data"
                    label="Tender to"
                    :disabled="tender_model == null"
                    @update:model-value="getSelected()"
                />
            </v-row>
            <v-row align="center" justify="center">
                <v-img cover
                    
                    :src="image"
                    :lazy-src="image"
                    aspect-ratio="1"                    
                    max-width="187"
                    max-height="71"
                />
            </v-row>  
            <v-row>
                <a>After this design tool you wil be able to select Striping & Graphics </a>
            </v-row>  
         </v-col>
    </v-container>
</template>
<script>
import { img } from "@/imagePath";
import {mapState, mapMutations} from 'vuex'

export default {
    name:"Tender-comp",
      data()
    {
        return{
            tender_model:null,
            select:null,
            data:null,
            combo_data:null,
            image: img('Australian-Tender-To-inflatable-dinghy-lettering.png')
        }
    },
    watch:{
        design_products(){
            this.loadData()
        },

        tender_model(newval){
            this.setTenderText(newval)
        }
    },
    computed:{
        ...mapState(['cart','tender_txt','design_products'])
    },
    methods:{
        ...mapMutations(['setTender', 'setTenderText']),
        // Runs on creation and again when the products API answers
        loadData(){
            var p = this.design_products && this.design_products.tenderto;
            this.data = (p && p.variations) ? p.variations : [];
            this.combo_data=[];
            this.combo_data.push(0)
            for(var each in this.data){
                this.combo_data.push( this.data[each].attribute_amount);
            }
        },
        getSelected(){
             
            var winnner = null
            for(var each in this.data){

                if(this.data[each].attribute_amount == this.select){
                    winnner = this.data[each]
                    break
                }
            }
            this.setTender(winnner)
            if(winnner == null){
                this.$nextTick(() =>  {
                    this.select = null
                })
            }
        },

      
    },
    created() {
        this.loadData()
    }
}
</script>