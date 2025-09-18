const express=require("express")
const User=require("../models/User")
const bcrypt=require("bcryptjs")
const jwt=require("jsonwebtoken")
const authRouter=express.Router()
const isLoggedIn=(req,res,next)=>{
     const token=req.headers?.authorization?.split(" ")[1]
    if(!token) return res.status(404).json({success:false,message:"Error. Token missing"})
    try{
        const dec=jwt.verify(token,JWT_SECRET)
        req.user=dec
        next()
    }
    catch(error){console.log(error);return res.status(500).json({success: false,message: "access denied"})}
}
const isAdmin=async(req,res,next)=>{
    const token=req.headers?.authorization?.split(" ")[1]
    if(!token) return res.status(404).json({success:false,message:"Error. Token missing"})
    try{
        const dec=jwt.verify(token,JWT_SECRET)
        req.user=dec
        console.log(dec)
        const user=await User.findOne({username:req.user.username})
        console.log(user)
        if(!user||!user.isAdmin)throw new Error("invalid token")
        next()
    }
    catch(error){console.log(error);return res.status(500).json({success: false,message: "access denied"})}
}
const JWT_SECRET =process.env.JWT_SECRET;

authRouter.post('/register',async(req,res)=>{
    try{
    const {username,password}=req.body
    if(!username||!password)return res.status(400).json({msg:"missing credentials"})
    let exuser=await User.findOne({username: username})
    if(exuser) return res.status(400).json({msg: `User ${username} already exists in the database. Please Login`})
    const hashedPass = await bcrypt.hash(password,10)
    exuser= new User({
        username: username,password:hashedPass,isAdmin:false
    })
    await exuser.save()
    const token = jwt.sign({username},JWT_SECRET,{expiresIn:"4h"})
    return res.status(200).json({
        success: true,
        message: `User ${username} was added successfully`,token
    })
    }
    catch(error){
        res.status(500).json({message:"Error Occured: ",err:error.stack})
    }
})
authRouter.post('/login',async(req,res)=>{
    try{
    const {username,password}=req.body
    const user=await User.findOne({username: username})
    if(!user) return res.status(400).json({success:false,message: `User ${username} doesn't exist in the database. Please Register`})
    const cpass= await bcrypt.compare(password,user.password)
    if(!cpass) return res.status(500).json({success:false, message:"Invalid credentials"})
        const token = jwt.sign({username},JWT_SECRET,{expiresIn:"4h"})
    return res.status(200).json({
        success: true,
        message: `User ${username} has logged in`,token
    })
    }
    catch(error){
        //todo
    }
})

module.exports={isAdmin,isLoggedIn,authRouter}