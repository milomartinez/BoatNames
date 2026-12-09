<template>
    <v-container>
    
        <v-row class="ma-1">
            <v-col cols="3">
                <h2 class="ml-2" >Rego</h2>
            </v-col>
            <v-col cols="6">
                <v-card color="blue">
                    <v-card-title  class="justify-center text-center text-white"  style="word-break: break-word">
                        
                        PLEASE READ ALL INFO
                    </v-card-title>

                </v-card>
            </v-col>
            <v-col cols="3">
        
            </v-col>
        </v-row>
        <v-item-group  v-model="radio_selected" >
            <!--v-item  v-slot:default="{ isSelected: active, toggle }" :key="each.name" v-for="(each,id) in regodata"-->
                <v-item   :key="each.name" v-for="(each,id) in regodata">
                <v-card
                    class="pa-4 ma-1"
                    variant="outlined"
                    >
                    <v-row>
                        <v-col cols="12" md="3" >
                            <v-row >
                                <v-col>
                                    <v-row> <a class="mx-2 left">{{each.name}}</a></v-row>
                                    <v-row><p class="mx-2 justify">{{each.description}}</p></v-row>                                   
                              
                                </v-col>                                
                            </v-row>
                        </v-col>
                        <v-col cols="12" md="5" >
                            <v-select
                                v-model="each.selected"
                                :items="each.items"
                                variant="outlined"
                      
                                label="Choose State"                       
                                >                
                            </v-select>
                        </v-col>

                        <v-col cols="12" md="4" >
                            <v-text-field                             
                                v-model="each.maxlength"
                                label="RESTRICT Lenght (Optional)"
                                 class="auto-size-label"
                                variant="outlined"  >    
    
                            </v-text-field> 
                        </v-col>
                                        
                    </v-row>
                    <v-row>                                  
                    <v-container class="mx-4 mt-n6" >   
                            <v-row justify="center" align="center">     
                                <v-spacer></v-spacer>       
                                <v-col cols="12" md="5">   
                                <h2 class="mx-2 my-1 ">Price:</h2>
                                </v-col>
                                <v-col cols="12" md="5">
                                <v-card width="120px">
                                    <v-card-title  class="justify-center text-center">
                                            <a  class="auto-size-link" v-if="prices.RegoNumber[id]!=null">{{prices.RegoNumber[id].toLocaleString('us-US', { style: 'currency', currency: 'AUD' })   }}</a>  
                                   </v-card-title>
                                </v-card>  
                                </v-col>
                                <v-btn color="primary"                                     
                                    :disabled="!each.bt_enable || prices.RegoNumber[id] == null"
                                    @click="add2Cart(id, each)"
                                    class="mx-4 my-2">
                                    Add to Cart
                                </v-btn> 
                            </v-row>  
                        </v-container> 
                    </v-row>
				</v-card>
            </v-item>
        </v-item-group>
		<v-row>
			<v-text-field 
				class="ma-4"
				v-model="xtrainfo"
				placeholder="Extra Info"
				label="Extra Info"
				variant="outlined"  >          
			</v-text-field> 
		</v-row>
    </v-container>
</template>

<script>
import eventBus from "@/eventBus";
/* eslint-disable */
import {mapState, mapActions, mapMutations} from 'vuex'
export default {
    name:"regp-cart",
    data:()=>({        
        regodata:{
            powerBoatRego:{
                id:0,
                name:"Planing Power Boat ",
                description:"You will receive 1 Pair, one set for each side",
                selected:null,
                items:[],
                raw_items:[],
                maxlength:null,
                price:null,
                bt_enable:true
              
            },
            yachtRego:{
                id:1,
                name:"Yatch & Displacement",
                description:"If it says \"each Side\" you will receive 1 Pair, one set for each side",
                selected:null,
                items:[],
                raw_items:[],
                maxlength:null,
                price:null,
                bt_enable:true

            },
           PWC: {
                id:2,
                name:"PWC / Jetski",
                description:"You will receive 1 Pair, one set for each side",
                selected:null,
                items:[],
                raw_items:[],
                maxlength:null,
                price:null,
                bt_enable:true

            }
        },
        radio_selected:null,
		keys:[],
		xtrainfo:null,
    }),
      watch: {
		design_products(){
			this.updatePrices()
		},
		xtrainfo(_val){
			this.setXtraInfo({ product: 'regonumbers', text: _val })
		},

		regodata: {		
			handler(){		
               this.updatePrices()
			},
			deep: true
        },
        design_displays: {
            handler(dd){

                this.regodata.powerBoatRego.bt_enable = true
                this.regodata.yachtRego.bt_enable = true
                this.regodata.PWC.bt_enable = true
                if(dd.RegoNumber.text == null || dd.RegoNumber.text == "Rego Number"){
                    this.regodata.powerBoatRego.bt_enable = false
                    this.regodata.yachtRego.bt_enable = false
                    this.regodata.PWC.bt_enable = false
                }

                this.updatePrices()
            },
            deep: true
        },
	},
    computed:{
        ...mapState(['color_tags','design_displays','current_display',
                    'cart','design_products','design_data','prices','xtrainfo_regonumbers'])
    },
    methods:{
       ...mapMutations(['setXtraInfo', 'setPrice', 'setCartItem']),
       ...mapActions(['getRegoPrice','removeFromCart','addRegoToCart']),
       add2Cart(id, each){
           each.bt_enable = false;
            var name = id
           var elem    = this.regodata[name]   
                var obj     = {}
                obj.selected= elem.raw_items[elem.selected]
                obj.tag     = name

           this.getRegoPrice(obj)
           this.addRegoToCart(this.regodata[id]);
       },
       
        updatePrices(){
            for(var name in this.regodata){
                var elem    = this.regodata[name]   
                var obj     = {}
                obj.selected= elem.raw_items[elem.selected]
                obj.tag     = name
                this.setPrice({ group: 'RegoNumber', name: name, value: (obj  == null)?null:this.getRegoPrice(obj) })
                   
            }
        },
        getRegoPrice:function( obj) {	
		
         
			var rn = this.design_products && this.design_products.regonumbers;
			if (!rn || !rn.variations)
				return null; // not loaded yet; price shows empty
			var regonumbers = rn.variations; 
   
			var cart_id = this.design_products.regonumbers.id
			this.setCartItem({ tag: 'regonumbers', item: { id: cart_id } })
	
			var tmp = regonumbers.filter(function(v){return obj.selected == v.attribute_size});

			var design_tmp = this.design_displays['RegoNumber']

			var aColor = []; 
			aColor.push(design_tmp.font_color);
			if(design_tmp.shadow.enable)aColor.push(design_tmp.shadow.color);
			if(design_tmp.stroke.enable)aColor.push(design_tmp.stroke.color);

			var color_obj = {};
			for (var each in aColor) {
                //if(!color_obj.hasOwnProperty(aColor[each].color)) 
                if(!Object.prototype.hasOwnProperty.call(color_obj, aColor[each].color))
					color_obj[aColor[each].color]=1;
			}

			var nColors =  this.color_tags[ Object.keys(color_obj).length - 1 ];

			var result = null;
			if(tmp.length > 0) 	{
				result = tmp.filter(function(v){return nColors == v.attribute_colors})[0];
			}
			if (!result)
				return null;
			this.setCartItem({ tag: 'regonumbers', item: { id: cart_id, variation_id: result.id } });
			return result.price; 

	},
        /*  combobox data*/
        populateElement(data) {

            //console.log("data:",data)
            this.regodata[data.type].items      = this.createComboValues(data.value)
            this.regodata[data.type].selected   = this.regodata[data.type].items[0]
            this.regodata[data.type].raw_items  = this.createRawValues(data.value);
        },

        createRawValues(values) {
            var tmp = {};
            for (var each in values) {
            
                var val = values[each];
                var s = this.createComboElement(val);
                tmp[s] =  val.height+"mm"+" "+val.placement;
            }
            return tmp;
        },

        createComboValues(values) {
            var tmp = [];
            for (var each in values) {
                var s = this.createComboElement(values[each]);
                tmp.push(s);
            }
            return tmp;
        },

        createComboElement(val) {
            return val.state+" "+val.height+"mm"+" "+val.placement;
        }
    },

    mounted(){
     
        var rego_data = this.design_data;     
      //  console.log("rego_data:",rego_data)  
        this.populateElement(rego_data.powerBoatRego, "Planing Power Boat");
        this.populateElement(rego_data.yachtRego, "Yacht & Displacement");
        this.populateElement(rego_data.PWC, "PWC / Jetski");

        this.keys = [];
        for(var tag in this.regodata) {
            this.keys.push(tag);
        }
        
        this.regodata.powerBoatRego.bt_enable = true
        this.regodata.yachtRego.bt_enable = true
        this.regodata.PWC.bt_enable = true
        if(this.design_displays.RegoNumber.text == null || this.design_displays.RegoNumber.text == "Rego Number"){
            this.regodata.powerBoatRego.bt_enable = false
            this.regodata.yachtRego.bt_enable = false
            this.regodata.PWC.bt_enable = false
        }


        eventBus.on('response_recv',() => {
             for (var each in this.namesdata) {
                 this.regodata[each].bt_enable = true;
             }
         });
    }
}
</script>
<style scoped>
h2{
    color:#069 ;
}

.auto-size-label .v-label {
  white-space: nowrap;
  font-size: calc(12px + 0.3vw); /* Tamaño base + ajuste responsivo */
  transform-origin: left center;
}

.auto-size-link {
  display: inline-block;
  max-width: 100%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: clamp(12px, 3vw, 24px); /* Tamaño mínimo, adaptable, máximo */
}
</style>