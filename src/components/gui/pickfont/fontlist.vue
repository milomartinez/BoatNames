<template>
	<v-list color="indigo">
			<v-list-item id="fntitem"
				v-for="i in getList"
				:key="i.name"
				:active="i.name === selectedFont"
				color="indigo"
				@click="onClick(i.name)" 
				>
			
					<v-row class="my-n4">
						<v-col cols="10">
							<span :style = "{'font-family':i.name,'font_size':'135px'}" >
								{{i.name}}
							</span>							
						</v-col>
						<v-col v-if="i.sp == '*'">
							*
						</v-col>
					</v-row>
			</v-list-item>
	</v-list>
</template>
<script>

import {mapState, mapMutations} from 'vuex'
import jFontsList from "@/assets/data/fonts.json";
export default {
	name:"FontsList",
	props: ['display_type',"filter"],
	emits: ['closeDialog'],
	data(){
		return {
			jFontsList,
		}
	},
	computed:{
		// Font currently used by this picker's display (BoatName / RegoNumber / HomePort)
		...mapState(['design_displays']),
		selectedFont() {
			var d = this.design_displays;
			return d && d[this.display_type] ? d[this.display_type].font : null;
		},
		getFontList() {
			return this.fntList
		},
		getList()  {
			var fntList = jFontsList;
			if (this.filter != "All") {
			
				fntList = jFontsList.filter(function(v){return this.filter == v.category}.bind(this))
			}
			return fntList
		}
	},
	methods:  {
		...mapMutations(['setCurrentDisplay', 'updateDisplay']),
		onClick(sname) 		{
			this.$nextTick(() => {
				this.setCurrentDisplay(this.display_type);
				this.updateDisplay({ display: this.display_type, path: 'font', value: sname });
				this.$emit('closeDialog');
			});
		},

		// Centre the highlighted font inside the dialog's scrolling list.
		// Uses offsetTop (not getBoundingClientRect), which the dialog's opening animation doesn't distort.
		scrollToSelected() {
			var container = this.$el.closest('.overflow-y-auto');
			var item = this.$el.querySelector('.v-list-item--active');
			if (!container || !item)
				return;
			var top = function(el) { var y = 0; for (; el; el = el.offsetParent) y += el.offsetTop; return y; };
			container.scrollTop = top(item) - top(container) - (container.clientHeight - item.offsetHeight) / 2;
		},
	},

	// The dialog keeps this list mounted and only hides it, so watch for it
	// becoming visible to scroll to the selected font each time the dialog opens.
	mounted() {
		this.observer = new IntersectionObserver((entries) => {
			if (!entries.some(e => e.isIntersecting))
				return;
			this.$nextTick(() => this.scrollToSelected());
			// row heights change once the web fonts finish loading: scroll again then
			if (document.fonts)
				document.fonts.ready.then(() => this.scrollToSelected());
		});
		this.observer.observe(this.$el);
	},
	beforeUnmount() {
		if (this.observer)
			this.observer.disconnect();
	},
}
</script>
<style  scoped>
/* fonts.css now lives in public/fnts/ and is loaded from main.js */
#fntitem{
  font-size: 2rem;
}
</style>