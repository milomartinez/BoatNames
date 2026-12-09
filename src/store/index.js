import { createStore } from 'vuex'
import $ from 'jquery'

export default createStore({
	state: {
		prices:{
			BoatName:{
				sidenames:null,
				transomname:null
			},
			RegoNumber:{
				powerBoatRego:null,
				yachtRego:null,
				PWC:null
			},
			HomePort:{
				homeport:null,
				lifering:null,
				tender:null,
			}
		},
		ready:0,
		lifering:null,
		lifering_uptxt:null,
		lifering_bottomtxt:null,
		tender:null,
		tender_txt:null,
		color_tags:['1 Color','2 Colors','3 Colors'],
		design_displays:null,
		design_data:null,
		design_products:null,
		current_display:'BoatName',
		pickable_colors:null,
		dialogue:null,
		cart:[],
		rgbaDictionary:{},
		loading_screen:false,
		addable:{
			names:{popup:false, bt_visible:false},
			homeport:{popup:false, bt_visible:false},
			regonumbers:{popup:false, bt_visible:false},
		},
		
		msg_popups:{type:null, data:null,extra:null},
		xtrainfo_boatname:null,
		xtrainfo_regonumbers:null,
		xtrainfo_homeport:null,
		info:null,		// last add-to-cart response
	},

	getters: {
		// Design of the display being edited (BoatName / RegoNumber / HomePort)
		currentDesign: state => state.design_displays ? state.design_displays[state.current_display] : null,
	},

	// All state changes go through these (strict mode is on in development and throws otherwise)
	mutations: {
		setCurrentDisplay(state, display) {
			state.current_display = display;
		},
		setDesignDisplays(state, displays) {
			state.design_displays = displays;
		},
		// Set one field of a display; path can be nested: {display:'BoatName', path:'shadow.enable', value:true}
		updateDisplay(state, { display, path, value }) {
			var keys = path.split('.');
			var target = state.design_displays[display];
			for (var i = 0; i < keys.length - 1; i++)
				target = target[keys[i]];
			target[keys[keys.length - 1]] = value;
		},
		setDesignProducts(state, products) {
			state.design_products = products;
		},
		setDesignData(state, data) {
			state.design_data = data;
		},
		// Colour list + the colour -> name lookup used in the cart URLs
		setPickableColors(state, colors) {
			state.pickable_colors = colors;
			var dict = {};
			for (var each in colors)
				dict[colors[each].color] = colors[each].name;
			state.rgbaDictionary = dict;
		},
		setDialogue(state, id) {
			state.dialogue = id;
		},
		setLoadingScreen(state, on) {
			state.loading_screen = on;
		},
		incrementReady(state) {
			state.ready++;
		},
		setAddable(state, addable) {
			state.addable = addable;
		},
		// {product:'names'|'regonumbers'|'homeport', key:'popup'|'bt_visible', value}
		setAddableFlag(state, { product, key, value }) {
			state.addable[product][key] = value;
		},
		// {group:'BoatName'|'RegoNumber'|'HomePort', name, value}
		setPrice(state, { group, name, value }) {
			state.prices[group][name] = value;
		},
		// {tag, item:{id, variation_id}}
		setCartItem(state, { tag, item }) {
			state.cart[tag] = item;
		},
		removeCartItem(state, tag) {
			delete state.cart[tag];
		},
		setMsgPopup(state, popup) {
			state.msg_popups = popup;
		},
		clearMsgPopup(state) {
			state.msg_popups.type = null;
		},
		// Add-to-cart answered OK: show the confirmation dialog
		cartResponse(state, { data, response }) {
			state.info = response;
			state.msg_popups = { type: "RESPONSE_OK", data: data, extra: response };
			state.loading_screen = false;
		},
		// {product:'boatname'|'regonumbers'|'homeport', text}
		setXtraInfo(state, { product, text }) {
			state['xtrainfo_' + product] = text;
		},
		setLifering(state, variation) {
			state.lifering = variation;
		},
		setLiferingText(state, { position, text }) {	// position: 'up' | 'bottom'
			state['lifering_' + position + 'txt'] = text;
		},
		setTender(state, variation) {
			state.tender = variation;
		},
		setTenderText(state, text) {
			state.tender_txt = text;
		},
	},

	actions: {
		updateDesignProducts(ctx, _products){

			// Build first, then commit once: watchers see the complete object
			var products = {};
			for (var each in _products.designproducts ) {
				var prod = _products.designproducts[each];
				products[prod.product] = prod;
			}
			ctx.commit('setDesignProducts', products);
		
		},

		updateDesignData(ctx, _designData){

			var data = {};
			for(var each in _designData.regonumbers) {
				var p = _designData.regonumbers[each];
				data[p.type] = p;
			}
			ctx.commit('setDesignData', data);
		},

		updateReady(ctx ){
			ctx.commit('incrementReady');
		},

		addNamesToCart:function(ctx, obj) {			
			
			//console.log(obj)
			var sproduct = obj.name
			var cdata = obj.class
			var product	 = ctx.state.cart[sproduct]; 
			var display_names = ctx.state.design_displays.BoatName;
			
			var smsg = '/product/side-names/'+
			'?add-to-cart={id}&variation_id={variation_id}&wccpf_boatname={boatname}'

			smsg = smsg.replace("{id}",product.id);
			smsg = smsg.replace("{variation_id}",product.variation_id);
			smsg = smsg.replace("{boatname}",display_names.text);

			smsg += "&wccpf_namecolor=" + ctx.state.rgbaDictionary[ display_names.font_color.color]
			smsg += "&wccpf_boatcolor=" + ctx.state.rgbaDictionary[ display_names.back_color.color]
			smsg += "&wccpf_font="+ display_names.font;
			if(ctx.state.xtrainfo_boatname != null)
				smsg += "&wccpf_more_info="+ctx.state.xtrainfo_boatname

			if(cdata.maxlength != null)
				smsg += "&wccpf_maxlength=" +cdata.maxlength;
			
			//smsg += "&wccpf_quantity="+cdata.qty
			smsg += "&quantity="+cdata.qty

			//	smsg += "&slanted=" +
			
			if(display_names.stroke.enable) {
				smsg += '&wccpf_outlinetype='+display_names.stroke.type;
				smsg += '&wccpf_outlinecolor='+ ctx.state.rgbaDictionary[ display_names.stroke.color.color];
			}

			if(display_names.shadow.enable) {
				smsg += '&wccpf_shadowcolor='+ ctx.state.rgbaDictionary[ display_names.shadow.color.color];
			}

			if(display_names.effect){
				smsg += '&wccpf_effect='+display_names.effect
			}
			ctx.commit('setLoadingScreen', true);

			var xhttp = new XMLHttpRequest();
			xhttp.onreadystatechange = function() {
				if (xhttp.readyState == 4 && xhttp.status == 200) {
					var response =  xhttp.responseText
					ctx.commit('cartResponse', {data:"BoatName", response});
					$(document.body).trigger('added_to_cart', [response.fragments, response.cart_hash]);
				}
			}
			
			xhttp.open("POST", smsg, true);
			xhttp.setRequestHeader("Content-Type", "application/x-www-form-urlencoded; UTF-8");
			console.log( "send:"+smsg)
			xhttp.send();	
		},

		addPortToCart:function(ctx, maxlength){

			var product	 = ctx.state.cart['homeport'];
			var display_names = ctx.state.design_displays.HomePort;
			var smsg = '/product/home-port/'+
			'?add-to-cart={id}&variation_id={variation_id}&wccpf_homeport={boatname}'

			smsg = smsg.replace("{id}",product.id);
			smsg = smsg.replace("{variation_id}",product.variation_id);
			smsg = smsg.replace("{boatname}",display_names.text);
			if(ctx.state.xtrainfo_homeport != null)
				smsg += "&more_info="+ctx.state.xtrainfo_homeport

			if(maxlength != null)
				smsg += "&wccpf_maxlength=" +maxlength;

			smsg += "&wccpf_boatcolour=" + ctx.state.rgbaDictionary[ display_names.back_color.color]
			smsg += "&wccpf_homeportfont="+ display_names.font;
			smsg += "&wccpf_homeportcolour="+ ctx.state.rgbaDictionary[ display_names.font_color.color]


			var xhttp = new XMLHttpRequest();
			xhttp.onreadystatechange = function() {
				if (xhttp.readyState == 4 && xhttp.status == 200) {
					var response =  xhttp.responseText
					ctx.commit('cartResponse', {data:"HomePort", response});
					$(document.body).trigger('added_to_cart', [response.fragments, response.cart_hash]);
				}
			}
			xhttp.open("POST", smsg, true);
			xhttp.setRequestHeader("Content-Type", "application/x-www-form-urlencoded; UTF-8");
			xhttp.send();	

		},
		
		addRegoToCart:function(ctx, regodata){

			var product	 = ctx.state.cart['regonumbers'];
			var display_names = ctx.state.design_displays.RegoNumber;
			var smsg = '/product/rego-numbers/'+
			'?add-to-cart={id}&variation_id={variation_id}&wccpf_registration={boatname}'

			if(regodata.maxlength != null)
				smsg += "&wccpf_regomaxlength=" +regodata.maxlength 
				
		
			if(display_names.stroke.enable){
				smsg += "&wccpf_outlinecolour=" + ctx.state.rgbaDictionary[ display_names.stroke.color.color]
				smsg += "&wccpf_regotype=" +display_names.stroke.type 
			}
			if(display_names.shadow.enable){
				smsg += "&wccpf_shadowcolour=" + ctx.state.rgbaDictionary[ display_names.shadow.color.color]
			}

			smsg += "&wccpf_regostate="+regodata.selected
			//
		
			smsg += "&wccpf_slantedrego="+display_names.slanted
			//
			smsg = smsg.replace("{id}",product.id);
			smsg = smsg.replace("{variation_id}",product.variation_id);
			smsg = smsg.replace("{boatname}",display_names.text);

			smsg += "&wccpf_boatcolour=" + ctx.state.rgbaDictionary[ display_names.back_color.color]
			smsg += "&wccpf_regofont="+ display_names.font;
			smsg += "&wccpf_regocolour="+ ctx.state.rgbaDictionary[ display_names.font_color.color]
			if(ctx.state.xtrainfo_regonumbers != null)
				smsg += "&wccpf_more_info="+ctx.state.xtrainfo_regonumbers


			console.log("yacth:",smsg);
			var xhttp = new XMLHttpRequest();
			xhttp.onreadystatechange = function() {
				if (xhttp.readyState == 4 && xhttp.status == 200) {
					var response =  xhttp.responseText
					ctx.commit('cartResponse', {data:"RegoNumber", response});
					$(document.body).trigger('added_to_cart', [response.fragments, response.cart_hash]);
				}
			}
			xhttp.open("POST", smsg, true);
			xhttp.setRequestHeader("Content-Type", "application/x-www-form-urlencoded; UTF-8");
			xhttp.send();	
		},

	
		addLiferingToCart:function(ctx){

			var product	 = ctx.state.design_products.liferingname;
			var smsg = '/product/lifering-lettering/'+
			'?add-to-cart={id}&variation_id={variation_id}&wccpf_liferingtop={liferingtop}&wccpf_liferingbottom={liferingbottom}'
			
			var variation_id = ctx.state.lifering.id
			smsg = smsg.replace("{id}",product.id);
			smsg = smsg.replace("{variation_id}",variation_id);
			smsg = smsg.replace("{liferingtop}",ctx.state.lifering_uptxt);
			smsg = smsg.replace("{liferingbottom}",ctx.state.lifering_bottomtxt);
		
			console.log(variation_id);
			console.log(product);
			var att_amount;
			for(var i= 0; i <product.variations.length; i++ ){
				if(product.variations[i].id == variation_id){
					att_amount = product.variations[i].attribute_amount.substring(0, 1);
					break;
				}
			}
			console.log(att_amount);
			//smsg += "&quantity="+att_amount
			var xhttp = new XMLHttpRequest();
			xhttp.onreadystatechange = function() {
				if (xhttp.readyState == 4 && xhttp.status == 200) {
					var response =  xhttp.responseText
					ctx.commit('cartResponse', {data:"RegoNumber", response});
					$(document.body).trigger('added_to_cart', [response.fragments, response.cart_hash]);
				}
			}
			xhttp.open("POST", smsg, true);
			xhttp.setRequestHeader("Content-Type", "application/x-www-form-urlencoded; UTF-8");
			xhttp.send();
		},

		addTenderToCart:function(ctx){

			var product	 = ctx.state.design_products.tenderto;
			var smsg = '/product/tender-to/'+
			'?add-to-cart={id}&variation_id={variation_id}&wccpf_tendertolettering={tendertolettering}'
			
			var variation_id = ctx.state.tender.id

			smsg = smsg.replace("{id}",product.id);
			smsg = smsg.replace("{variation_id}",variation_id);
			smsg = smsg.replace("{tendertolettering}",ctx.state.tender_txt);
		
			var xhttp = new XMLHttpRequest();
			xhttp.onreadystatechange = function() {
				if (xhttp.readyState == 4 && xhttp.status == 200) {
					var response =  xhttp.responseText
					ctx.commit('cartResponse', {data:"RegoNumber", response});
					$(document.body).trigger('added_to_cart', [response.fragments, response.cart_hash]);
				}
			}
			xhttp.open("POST", smsg, true);
			xhttp.setRequestHeader("Content-Type", "application/x-www-form-urlencoded; UTF-8");
			xhttp.send();	

		},

		// Plain per-sticker products (Club, Sail Number): no font/colour data, quantity = number of stickers
		addStickerToCart:function(ctx, obj){

			// Product page if the API gives a slug, else the site root (WC handles add-to-cart on any URL)
			var smsg = (obj.slug ? '/product/' + obj.slug + '/' : '/') +
				'?add-to-cart=' + obj.id +
				'&variation_id=' + obj.variation_id +
				'&quantity=' + obj.qty +
				'&wccpf_' + obj.field + '=' + encodeURIComponent(obj.text);

			ctx.commit('setLoadingScreen', true);

			var xhttp = new XMLHttpRequest();
			xhttp.onreadystatechange = function() {
				if (xhttp.readyState != 4)
					return;
				ctx.commit('setLoadingScreen', false);
				if (xhttp.status == 200) {
					var response =  xhttp.responseText
					ctx.commit('cartResponse', {data: obj.label, response});
					$(document.body).trigger('added_to_cart', [response.fragments, response.cart_hash]);
				} else {
					console.warn("Add to cart failed for " + obj.label + " (status " + xhttp.status + ")")
				}
			}
			xhttp.open("POST", smsg, true);
			xhttp.setRequestHeader("Content-Type", "application/x-www-form-urlencoded; UTF-8");
			xhttp.send();
		},

		removeFromCart:function(ctx, tag) {
			if (typeof ctx.state.cart[tag] == 'undefined')
				return;
			ctx.commit('removeCartItem', tag);
		},	
	},
	modules: {
	},

	// Throw on any state change made outside a mutation (development only: it deep-watches the whole state)
	strict: process.env.NODE_ENV !== 'production',

})
