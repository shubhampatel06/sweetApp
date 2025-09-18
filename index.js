const express=require("express")
const cors=require('cors')
require('dotenv').config()
const sweetController=require("./controllers/sweetController")
const {connectDB}=require("./helpers/dbInit")
const {authRouter} = require("./controllers/authController.js")
const app=express()
app.use(express.json())
app.use(cors({origin:"*"}))
connectDB()
const PORT=process.env.PORT||8080
app.get("/",(req,res)=>{
    res.send("Sweet API is online");
})

app.use("/api/sweets/",sweetController);
app.use("/api/auth/",authRouter);

app.listen(PORT,()=>{
    console.log(`SweetAPI running on port ${PORT}`)
})