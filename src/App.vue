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
					<router-view v-slot="{ Component }">
						<keep-alive>
							<component :is="Component" />
						</keep-alive>
					</router-view>
					<HelpController />				
				</v-container>
			</v-sheet>  
			<v-snackbar
				v-model="products_error"
				timeout="-1"
				color="error"
				location="top">
				Couldn't load prices, please refresh the page.
				<template v-slot:actions>
					<v-btn variant="text" @click="reloadPage()">Refresh</v-btn>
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
import { img }		from "@/imagePath";

import HelpController	from "@/components/helps/helpcontroller.vue";
import DialogManager	from "@/components/dialogs/dialogmanager.vue";
import LoadingScreen	from "@/components/dialogs/loadingscreen.vue";
//import Stripe			from "@/components/cart/add2cartstripe.vue";
import Topbar			from "@/components/topbar/Topbar.vue";

import {mapState, mapActions, mapMutations} from 'vuex'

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
		...mapMutations(['setCurrentDisplay', 'setDesignProducts', 'setLoadingScreen']),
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
		// Copy the colour list and resolve the metallic swatch images (public/images/) once here
		var colors = JSON.parse(JSON.stringify(jColors));
		for (var each in colors) {
			if (colors[each].image)
				colors[each].image = img(colors[each].image);
		}
		this.$store.commit('setPickableColors', colors);
	},

/*

  checkUpdateReady(){
    this.updateReady( )
  },*/

	beforeMount:  function()  {
    this.products = new Map()
    this.design_data = jDesignData
    this.setDesignProducts(this.design_data)

		this.processDesignData();

    // Products come only from the API. Pages render immediately (components handle
    // missing data and update when it arrives); the loading overlay blocks clicks meanwhile.
    this.setLoadingScreen(true)


    var endpoint = "/wp-json/boatnames/v1/products?_=" + Date.now(); // cache-buster: SiteGround CDN served stale responses
    this.sendMessage("GET", endpoint,
        function (httpReq){
          this.setLoadingScreen(false)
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


	watch: {
		// Vue 3: App no longer re-renders on route changes (the old updated() hook relied on that),
		// so watch the route to keep current_display in step with the page.
		'$route.name': {
			immediate: true,
			handler(name){
				switch(name){
					case 'startpage':
						this.setCurrentDisplay("BoatName");
						break;
					case 'rego':
						this.setCurrentDisplay("RegoNumber");
						break;
					case 'homeport':
						this.setCurrentDisplay("HomePort");
						break;
				}
			}
		},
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
