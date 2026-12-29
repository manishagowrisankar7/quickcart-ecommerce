require("dotenv").config();
const mongoose = require("mongoose");
const Product = require("./src/models/Product");
const items = [
 {name:"Everyday Ceramic Mug",category:"Home",price:349,stock:24,description:"A quiet little upgrade to your coffee ritual.",image:"https://images.unsplash.com/photo-1514228742587-6b1558fdda67?w=800"},
 {name:"Sculptural Desk Lamp",category:"Living",price:1899,stock:12,description:"Warm light for late-night ideas.",image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800"},
 {name:"Canvas Weekend Tote",category:"Accessories",price:799,stock:18,description:"Room for plans, books and everything else.",image:"https://images.unsplash.com/photo-1544816155-12df9643f363?w=800"},
 {name:"Minimal Watch",category:"Accessories",price:2499,stock:8,description:"An understated everyday essential.",image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800"},
 {name:"Soft Knit Throw",category:"Living",price:1299,stock:15,description:"A cosy layer for slow Sundays.",image:"https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800"},
 {name:"Wireless Headphones",category:"Tech",price:3299,stock:10,description:"Your soundtrack, without the noise.",image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800"},
 {name:"Daily Journal",category:"Stationery",price:299,stock:40,description:"A fresh page for every new thought.",image:"https://images.unsplash.com/photo-1517842645767-c639042777db?w=800"},
 {name:"Glass Water Bottle",category:"Home",price:499,stock:30,description:"A simple nudge to stay hydrated.",image:"https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800"}
];
(async()=>{try{await mongoose.connect(process.env.MONGODB_URI||"mongodb://127.0.0.1:27017/quickcart");for(const p of items){await Product.updateOne({name:p.name},{$setOnInsert:p},{upsert:true})}console.log("Demo products inserted.");process.exit(0)}catch(e){console.error(e.message);process.exit(1)}})();
