<template>
	<v-app style="overflow: hidden;">   
  
			<v-card>		
				<v-col align="center" justify="center">
					<Topbar />     
				</v-col>			
			</v-card>   
			<v-sheet
				class="overflow-y-auto "

				width="100%">
				<v-container  height="100%" width="100%"  >  
					<LoadingScreen />
					<DialogManager />            
					<keep-alive >            
						<router-view />
					</keep-alive>
					<HelpController />				
				</v-container>
			</v-sheet>  
			<v-snackbar
				v-model="products_error"
				timeout="-1"
				color="error"
				top>
				Couldn't load prices, please refresh the page.
				<template v-slot:action="{ attrs }">
					<v-btn text v-bind="attrs" @click="reloadPage()">Refresh</v-btn>
				</template>
			</v-snackbar>
		<!--	<Stripe />
		-->
	
	</v-app>
</template>

<script>
//import axios from 'axios';

import jDesignData		from "@/assets/data/designdata.json";
//import jProducts		from "@/assets/data/designproduct_example.json";
import jColors			from "@/assets/data/colorpalette.json";  

import HelpController	from "@/components/helps/helpcontroller.vue";
import DialogManager	from "@/components/dialogs/dialogmanager.vue";
import LoadingScreen	from "@/components/dialogs/loadingscreen.vue";
//import Stripe			from "@/components/cart/add2cartstripe.vue";
import Topbar			from "@/components/topbar/Topbar.vue";

import {mapState, mapActions} from 'vuex'

export default {
	name: 'App',
	components: {Topbar, HelpController,  
	DialogManager, LoadingScreen,},

	data: () => ({
		jDesignData,//jProducts,

		design_data:null,
		products:null,
		products_error:false,
	}),
	
	computed:{
        ...mapState(['ready',]),
		
	},
	methods: {
		...mapActions(['updateReady', 'updateDesignProducts','updateDesignData']),
		reloadPage() {
			window.location.reload();
		},
		processProducts(){
      //console.log("process products")
			this.updateDesignProducts(this.products);

		},

		processDesignData() {
			this.updateDesignData(this.design_data);
		},

    sendMessage:function ( method,  endpoint, callbackFunc) {
      let httpReq = new XMLHttpRequest();
      httpReq.onreadystatechange = function() {
        if( httpReq.readyState === 4 ){
         // console.log("endpoint:"+endpoint+" status:"+httpReq.status)
          callbackFunc(httpReq)
        }
      }.bind(this)

      httpReq.open(method, endpoint, true);
      httpReq.timeout = 30000; // on timeout readyState goes to 4 with status 0 -> handled as a failure
      httpReq.setRequestHeader("Content-Type", "application/json");
      //httpReq.setRequestHeader("Content-Type", "application/x-www-form-urlencoded; UTF-8");
      httpReq.send()
    },

  },

	beforeCreate:function() {
		this.$store.state.pickable_colors = jColors; 
		for (var each in jColors) {
			var c = jColors[each];
			this.$store.state.rgbaDictionary[c.color] = c.name;
		}
	},

/*

  checkUpdateReady(){
    this.updateReady( )
  },*/

	beforeMount:  function()  {
    this.products = new Map()
    this.design_data = jDesignData
    this.$store.state.design_products = 	this.design_data

		this.processDesignData();

    // Products come only from the API. Pages render immediately (components handle
    // missing data and update when it arrives); the loading overlay blocks clicks meanwhile.
    this.$store.state.loading_screen = true


    var endpoint = "/wp-json/boatnames/v1/products?_=" + Date.now(); // cache-buster: SiteGround CDN served stale responses
    this.sendMessage("GET", endpoint,
        function (httpReq){
          this.$store.state.loading_screen = false
          var ok = false
          if (httpReq.readyState === 4 && httpReq.status === 200) {
            try {
              this.products = JSON.parse(httpReq.responseText)
              ok = !!(this.products && this.products.designproducts)
            } catch (e) {
              ok = false
            }
          }
          if (ok) {
           // console.log("2. products:", this.products)
           // console.log({ ...this.products });
            this.processProducts();
            this.updateReady()
          } else {
            console.warn("Products API failed (status " + httpReq.status + ")")
            this.products_error = true
          }
        }.bind(this)
    )
/*
    // Optional: fetch cart total
    this.sendMessage("GET", "/wp-json/boatnames/v1/cart-total?_=" + Date.now(),
        function (httpReq){
          if (httpReq.readyState === 4 && httpReq.status === 200) {
            const data = JSON.parse(httpReq.responseText)
            console.log("Cart total:", data.carttotal)
          }
        }.bind(this)
    )
*/
  },


	updated(){
        switch(this.$route.name){

            case 'startpage':
                this.$store.state.current_display =  "BoatName";
                break;
            case 'rego':
                 this.$store.state.current_display =  "RegoNumber";
                break;
            case 'homeport':
                 this.$store.state.current_display =  "HomePort";
                break;
		}
	},

};
</script>

<style  scoped>

/* width */
::-webkit-scrollbar {
  width: 20px;
}

/* Track */
::-webkit-scrollbar-track {
  box-shadow: inset 0 0 5px grey; 
  border-radius: 10px;
}
 
/* Handle */
::-webkit-scrollbar-thumb {
  background: #2196f3; 
  border-radius: 10px;
}

/* Handle on hover */
::-webkit-scrollbar-thumb:hover {
  background: #0367B4; 
}
</style>
