<template>
    <v-card
    class="pa-4"   
    variant="outlined">
        <v-card
            style="overflow:hidden"
            variant="outlined">

            <v-row align="center" justify="center" class="my-6 mb-10">
                <h2 >{{titles[msg_popups.data]}} added to the cart</h2>
            </v-row>
            <v-row align="center" justify="center" class="my-6 mt-10">
                <v-col cols="12" md="6" class="d-flex justify-center">
                    <v-btn color="primary" 
                        @click="return2Design()"
                        class="ma-2">
                        Return to Design
                    </v-btn> 
                </v-col>
                <v-col  cols="12" md="6"  class="d-flex justify-center">
                    <v-btn color="primary" 
                        @click="go2Cart()"
                        class="ma-2">
                        Go to Cart
                    </v-btn> 
                </v-col>
            </v-row>
        </v-card>
    </v-card>
</template>

<script>
import {mapState, mapMutations} from 'vuex' 

export default {
    name:"add-to-cart-response",
    data:()=>({
        titles:{
            BoatName:"Boat Name",
            HomePort:"Home Port",
            RegoNumber:"Rego Numbers"
        }
    }),
    computed:{
        ...mapState(['msg_popups'   ,'addable']),        
    },
    methods:{
        ...mapMutations(['clearMsgPopup']),
        go2Cart(){
            window.location.href = '/cart/'
        },
        return2Design(){
            this.clearMsgPopup();
            window.location.reload()
           // for(var e in this.addable)
           //         this.addable[e].popup = false;

       }
    }
}
</script>