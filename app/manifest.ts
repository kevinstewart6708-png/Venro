import type {MetadataRoute} from "next";
export default function manifest():MetadataRoute.Manifest{return {name:"VÉNRO — Beyond the Ordinary",short_name:"VÉNRO",description:"A new uniform for movement.",start_url:"/",display:"standalone",background_color:"#080909",theme_color:"#080909",icons:[{src:"/icons/venro-mark.svg",sizes:"any",type:"image/svg+xml",purpose:"any maskable"}]};}
