
const jwt = require("jsonwebtoken");
const User = require("../models/User.js");

//User Authecation Middleware
const protect = async(req,res,next)=>{
let token  = req.headers.authorization && req.headers.authorization.startsWith("Bearer") ? req.headers.authorization.split(" ")[1] : null;


if(token){
    try{
        const decoded = jwt.verify(token , process.env.JWT_SECRET);
        req.user = await User.findById(decoded.id).select('-password');
        if(!req.user){
            return res.status(401).json({message:"Not Autherized user not present"})
        }
        next(); 
    }catch(error){
       return res.status(401).json({message:"Not Autherized, token failed"});
    }
}else{
    return res.status(401).json({message:"Not autherized , No token"})
}
};

const admin = (req,res,next)=>{
    if(req.user && req.user.role === "admin"){
        next();
    }
    else{
    return res.status(401).json({
        message:"not autherized,not admin"
    })
}
}

module.exports ={protect,admin};