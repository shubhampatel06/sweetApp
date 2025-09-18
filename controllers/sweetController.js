const express=require("express")
const router=express.Router()
const {Sweet}=require("../models/Sweet")
const {isAdmin,isLoggedIn}=require("./authController")
router.get("/",isLoggedIn,async(req,res)=>{
    const foods=await Sweet.find();
    const flist=[]
    for(food of foods){
        flist.push({name:food.name,category:food.category,price:food.price,quantity:food.quantity,id:food._id})
    }
    res.status(200).json({foods:flist})
})
router.post("/",isLoggedIn,async(req,res)=>{
    try{const{name,category,quantity,price}=req.body;
    if(!name||!category||!quantity||!price)return res.status(400).json({msg:"Requires name, category, quantity and price fields"})
    const sweet= await Sweet.findOne({name:name})
    if(sweet)return res.status(302).json({msg:"This sweet already exists"});
    const newSweet=await Sweet.create({name,category,quantity,price})
    await newSweet.save()
    return res.status(201).json({msg:"New Sweet added successfully",id:newSweet._id})}
    catch(err){
        console.log(err)
        return res.status(400).json({msg:"Failed to add new fruit"})
    }
})

router.put("/:id",isLoggedIn,async(req,res)=>{
    console.log(req.params)
    try{const{id}=req.params;
    if(!id)return res.status(400).json({msg:"Requires ID"})
    const{name,category,quantity,price}=req.body;
    const sweet= await Sweet.findOne({_id:id})
    if(!sweet)return res.status(302).json({msg:"This sweet does not exist"});
    if(name)sweet.name=name;
    if(price)sweet.price=price;
    if(quantity)sweet.quantity=quantity;
    if(category)sweet.category=category;
    await sweet.save()
    return res.status(201).json({msg:"Sweet details updated successfully",id:sweet._id})}
    catch(err){
        console.log(err)
        return res.status(400).json({msg:"Failed to update fruit"})
    }
})

router.put("/:id/purchase",isLoggedIn,async(req,res)=>{
    try{const{id}=req.params;
    if(!id)return res.status(400).json({msg:"Requires ID"})
    const sweet= await Sweet.findOne({_id:id})
    if(!sweet)return res.status(302).json({msg:"This sweet does not exist"});
    sweet.quantity-=1;
    await sweet.save()
    let q=0;
    if((q=sweet.quantity)<=0)await Sweet.deleteOne({_id:id})
    return res.status(201).json({msg:"Sweet redeemed successfully",id:sweet._id,remaining:q})}
    catch(err){
        console.log(err)
        return res.status(400).json({msg:"Failed to redeem fruit"})
    }
})

router.put("/:id/restock",isAdmin,async(req,res)=>{
    try{const{id}=req.params;
    if(!id)return res.status(400).json({msg:"Requires ID"})
    const sweet= await Sweet.findOne({_id:id})
    if(!sweet)return res.status(302).json({msg:"This sweet does not exist"});
    sweet.quantity+=1;
    await sweet.save()
    return res.status(201).json({msg:"Sweet added successfully",id:sweet._id,remaining:sweet.quantity})}
    catch(err){
        console.log(err)
        return res.status(400).json({msg:"Failed to restock fruit"})
    }
})
router.delete("/:id",isAdmin,async(req,res)=>{
    console.log(req.params)
    try{const{id}=req.params;
    if(!id)return res.status(400).json({msg:"Requires ID"})
    const{name,category,quantity,price}=req.body;
    const sweet= await Sweet.findOne({_id:id})
    if(!sweet)return res.status(302).json({msg:"This sweet does not exist"});
    await Sweet.deleteOne({_id:id})
    return res.status(201).json({msg:"Sweet deleted successfully"})}
    catch(err){
        console.log(err)
        return res.status(400).json({msg:"Failed to delete fruit"})
    }
})
router.get("/search",isLoggedIn,async(req,res)=>{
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
        flist.push({name:food.name,category:food.category,price:food.price,quantity:food.quantity,id:food._id})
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