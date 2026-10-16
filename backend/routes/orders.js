const express = require("express");
const crypto = require("crypto");
const ShopOrder = require("../models/ShopOrder");
const requireAuth = require("../middleware/auth");
const router = express.Router();
router.use(requireAuth);
const CATALOG = {
 "whey-protein": {name:"Whey Protein",price:1899},
 "peanut-butter": {name:"Peanut Butter",price:349},
 "creatine": {name:"Creatine Monohydrate",price:699},
 "mass-gainer": {name:"Mass Gainer",price:1499},
 "rolled-oats": {name:"Rolled Oats",price:199},
 "mixed-seeds": {name:"Mixed Seeds",price:249}
};
const cleanString=(v,max)=>typeof v==="string"?v.trim().slice(0,max):"";
router.post("/",async(req,res)=>{try{
 const b=req.body||{};const customerName=cleanString(b.customerName,90),phone=cleanString(b.phone,15).replace(/[\s()+-]/g,""),address=cleanString(b.address,500),city=cleanString(b.city,80),pincode=cleanString(b.pincode,6),paymentMethod=b.paymentMethod,upiReference=cleanString(b.upiReference,100);
 if(!customerName||!/^\d{10,15}$/.test(phone)||address.length<8||!city||!/^\d{6}$/.test(pincode))return res.status(400).json({message:"Please enter valid name, phone, delivery address, city and PIN code."});
 if(!["cod","upi"].includes(paymentMethod))return res.status(400).json({message:"Choose a valid payment method."});
 if(paymentMethod==="upi"&&upiReference.length<6)return res.status(400).json({message:"Enter the UPI transaction reference. It will require manual verification."});
 if(!Array.isArray(b.items)||b.items.length<1||b.items.length>20)return res.status(400).json({message:"Your cart must contain at least one item."});
 const seen=new Set();let total=0;const items=[];
 for(const raw of b.items){const id=cleanString(raw?.productId,80);const product=CATALOG[id];const qty=Number(raw?.quantity);if(!product||!Number.isInteger(qty)||qty<1||qty>20||seen.has(id))return res.status(400).json({message:"One or more cart items are invalid. Please refresh the shop and try again."});seen.add(id);const lineTotal=product.price*qty;total+=lineTotal;items.push({productId:id,name:product.name,unitPrice:product.price,quantity:qty,lineTotal});}
 if(total<1||total>500000)return res.status(400).json({message:"Order total is outside the allowed range."});
 const order=await ShopOrder.create({orderNumber:`FM-${Date.now().toString(36).toUpperCase()}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,user:req.user.id,items,total,customerName,phone,address,city,pincode,paymentMethod,paymentStatus:paymentMethod==="cod"?"cod_due":"pending_manual_verification",upiReference:paymentMethod==="upi"?upiReference:"",orderStatus:"placed"});
 return res.status(201).json({message:"Order saved successfully.",order:{orderNumber:order.orderNumber,total:order.total,paymentMethod:order.paymentMethod,paymentStatus:order.paymentStatus,orderStatus:order.orderStatus,createdAt:order.createdAt}});
 }catch(error){console.error("Shop order create error:",error.message);return res.status(500).json({message:"Unable to save your order right now."});}});
router.get("/mine",async(req,res)=>{try{const orders=await ShopOrder.find({user:req.user.id}).sort({createdAt:-1}).limit(50).select("-upiReference").lean();return res.json({orders});}catch(error){console.error("Shop order fetch error:",error.message);return res.status(500).json({message:"Unable to load your orders."});}});
module.exports=router;
