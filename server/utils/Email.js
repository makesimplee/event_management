const nodemailer = require("nodemailer");
const dotenv= require("dotenv")
dotenv.config();


// const Email=async(req,res)=>{
const transporter = nodemailer.createTransport({
  service:"gmail",
  auth:{
    user:process.env.EMAIL_USER,
    pass:process.env.EMAIL_PASS
  }
})

exports.sendBookingEmail=async(userEmail,userName,userTitle)=>{


try{
const mailOptions={
  from:process.env.EMAIL_USER,
  to:userEmail,
  subject:"Your OTP for Eventora - Booking Events with Ease",
  text:`Your booking is confirmed for the event ${userTitle}. Thank you for choosing Eventora!`
};

await transporter.sendMail(mailOptions);
console.log("Email sent successfully");

}
catch(error){
    console.log("there is error in sending email",error);
    res.status(500).json({
      message:"There is error in sending emails"
    })
}
}

const sendOTPEmail=async(userEmail,otp,type)=>{
  try{
const title = type === "account_verification" ? "Verify Your Account" : "Your OTP for Eventora";
  const message = type === "account_verification" ? "Hello, thank you for signing in" :" thanku for booking your event ad confirmed event"
const mailOptions={
  from:process.env.EMAIL_USER,
  to:userEmail,
  subject:title,
  html:`<p><strong>THANKUUUUUM/strong> </p>`
}


}catch(error){

  }
}
  

// }
