<template>
    <v-card
        :class="getColor"
        
        :disabled="getDisabled"
        width="100%"
        :height="getHeight" >
        <v-container class="fill-height">
            <v-row class="text-white text-h6 justify-center"   > 
                Total Cart Amount : {{carttotal.toLocaleString('us-US', { style: 'currency', currency: 'AUD' })   }} 
            </v-row>      
        </v-container>
      </v-card>
</template>
<script>
import {mapState, mapMutations} from 'vuex'

export default {
    
    name:"cart-btn",
	data: () => ({
        carttotal:0,
        products_map:{
            startpage:"BoatName",
            rego:"RegoNumber",
            homeport:"HomePort"

        }
	
    }),

    watch:{
        prices(){

          this.getCartTotal()
        },
    },
    
    computed:{
        ...mapState(['addable','getNamePrice','design_products','prices']),
        
        getTotal(){
            var total = 0;

            var types = this.prices[this.products_map[this.$route.name]]

            for(var each in types){

                total += types[each]
            }

            return total
        },

        getHeight(){
            return this.$vuetify.display.xs ? '95%' : '100%';
        },

        getDisabled(){

            return !this.displayButton()
        },

        getColor(){

            return this.carttotal > 0?'bg-primary':"bg-grey" 
        },      
    },
    
    methods:{
      ...mapMutations(['setAddableFlag']),
      sendMessage:function ( method,  endpoint, callbackFunc) {
        let httpReq = new XMLHttpRequest();
        httpReq.onreadystatechange = function() {
          if( httpReq.readyState === 4 ){
            //console.log("endpoint:"+endpoint+" status:"+httpReq.status)
            callbackFunc(httpReq)
          }
        }.bind(this)

        httpReq.open(method, endpoint, true);
        httpReq.setRequestHeader("Content-Type", "application/json");
        //httpReq.setRequestHeader("Content-Type", "application/x-www-form-urlencoded; UTF-8");
        httpReq.send()
      },
        onClick(){

            switch(this.$route.name){

                case 'startpage':
                case 'addeffects':
                   this.setAddableFlag({ product: 'names', key: 'popup', value: true });
                    break;
                case 'rego':
                      this.setAddableFlag({ product: 'regonumbers', key: 'popup', value: true });
                    break;
                case 'homeport':
                    this.setAddableFlag({ product: 'homeport', key: 'popup', value: true });
                    break;
            }
        },

        displayButton(){
            var bdisplay = false;
 
            switch(this.$route.name){

                case 'startpage':
                case 'addeffects':
                    bdisplay = this.addable.names.bt_visible ;
                    break;
                case 'homeport':
                      bdisplay = this.addable.homeport.bt_visible ;
                    break;
                case 'rego':
                     bdisplay = this.addable.regonumbers.bt_visible ;
                    break;
            }
        
            return bdisplay;

        },

        getCartTotal(){

          this.sendMessage("GET", "/wp-json/boatnames/v1/cart-total?_=" + Date.now(),
              function (httpReq){
                if (httpReq.readyState === 4 && httpReq.status === 200) {
                  const data = JSON.parse(httpReq.responseText)
                  this.carttotal = data.carttotal
                 // console.log("Cart total:", data.carttotal)
                }
              }.bind(this)
          )

        }
    },

    mounted(){

        this.getCartTotal()
    }
}
</script>