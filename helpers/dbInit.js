const mongoose=require("mongoose")
const MONGO_URI=process.env.MONGO_URI
// console.log(process.env.MONGO_URI)
const connectDB=async()=>{
    try{
        await mongoose.connect(MONGO_URI);
        console.log("Connected to MongoCluster")
    }
    catch(err){
        console.log("Couldn't connect to DB"+err)
    }
}
module.exports={connectDB}