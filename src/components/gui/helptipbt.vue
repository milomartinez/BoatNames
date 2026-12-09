<template>
    <v-btn variant="text" icon color="indigo" @click="onclick"   style="background-color: transparent; box-shadow: none; border-color: transparent;">
      <v-icon>mdi-help-circle-outline</v-icon>
    </v-btn>
</template>
<script>
import {mapMutations} from 'vuex'
export default {
    name:"HelpTipBt",
    props:["id"],
    methods:{
        ...mapMutations(['setDialogue']),

        onclick() {
             this.setDialogue(this.id);
        }
    }
}
</script>