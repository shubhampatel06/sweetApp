const express=require("express")
const router=express.Router()
const {Sweet}=require("../models/Sweet")
router.get("/",async(req,res)=>{
    const foods=await Sweet.find();
    const flist=[]
    for(food of foods){
        flist.push({name:food.name,category:food.category,price:food.price,quantity:food.quantity})
    }
    res.status(200).json({foods:flist})
})
router.post("/",async(req,res)=>{
    try{const{name,category,quantity,price}=req.body;
    if(!name||!category||!quantity||!price)return res.status(400).json({msg:"Requires name, category, quantity and price fields"})
    const sweet= await Sweet.findOne({name:name})
    if(sweet)return res.status(302).json({msg:"This sweet already exists"});
    const newSweet=await Sweet.create({name,category,quantity,price})
    await newSweet.save()
    return res.status(201).json({msg:"New Sweet added successfully"})}
    catch(err){
        console.log(err)
        return res.status(400).json({msg:"Failed to add new fruit"})
    }
})

router.get("/search",async(req,res)=>{
    try{const{name,category,minp,maxp}=req.query;
    if(!name&&!category&&!(minp&&maxp))return res.status(400).json({msg:"Requires atleast name, category or (minp and maxp) fields"})
    const sweet= await Sweet.find()
    console.log(sweet)
    if(sweet.length==0)return res.status(404).json({msg:"No items found"})
    const mySet=new Set();
    for(sw of sweet){
        console.log(sw.name+" "+name)
        if(sw.name==name||sw.category==category||sw.price>=(minp||-1)&&sw.price<=(maxp||-1)){mySet.add(sw);console.log("fgf"+sw)}
    }
    const tlist=[...mySet]
    const flist=[]
    for(food of tlist){
        flist.push({name:food.name,category:food.category,price:food.price,quantity:food.quantity})
    }
    if(mySet.size==0)return res.status(404).json({msg:"No items found"})
    return res.status(201).json({msg:"Items found",items:flist})}
    catch(err){
        console.log(err)
        return res.status(400).json({msg:"Search Failed"})
    }
}
)
module.exports=[router]