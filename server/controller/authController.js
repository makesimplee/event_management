const User = require("../models/User.js");
const OTP = require("../models/OTP.js");
const bcrypt = require("bcrypt"); 
const { sendOTPEmail } = require("../utils/Email.js");
const jwt = require("jsonwebtoken");

const generateToken = (id, role) =>
    jwt.sign({ id, role }, 
        process.env.JWT_SECRET,
         { expiresIn: "2d", }
        );

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

//Create New OTP
const createAndSendOTP = async (email) => {
    const otp = generateOTP();
    console.log(`OTP for ${email}: ${otp}`);

    await OTP.deleteMany({ email, action: "account_verification" });
    await OTP.create({ email, otp, action: "account_verification" });

    try {
        await sendOTPEmail(email, otp, "account_verification");
    } catch (err) {
        console.error("OTP email failed (check email settings in .env):", err.message);
    }
};

// ---------------- Register ----------------
exports.registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                message: "Please provide name, email and password",
            });
        }

        const userExist = await User.findOne({ email });

        if (userExist) {
            // Registered earlier but never verified: send a new OTP instead of blocking
            if (!userExist.isVerified) {
                await createAndSendOTP(email);
                return res.status(200).json({
                    message: "Account exists but is not verified. A new OTP has been sent.",
                    email,
                });
            }
            return res.status(400).json({ message: "User already exists", error: "User already exists" });
        }

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            role: "user",
            isVerified: false,
        });

        await createAndSendOTP(email);

        res.status(201).json({
            message: "User registered successfully. Please verify the OTP sent to your email.",
            email: user.email,
        });
    } catch (error) {
        res.status(400).json({ message: error.message, error: error.message });
    }
};

// ---------------- Login ----------------
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: "Invalid credentials, please sign up first",
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({
                message: "Invalid user or credentials",
            });
        }

        if (!user.isVerified && user.role === "user") {
            await createAndSendOTP(email); 
            return res.status(400).json({
                message: "User is not verified. A new OTP has been sent to your email.",
                needsVerification: true, 
                email,
            });
        }

        
        res.json({
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.role),
        });
    } catch (error) {
        res.status(500).json({ message: error.message, error: error.message });
    }
};

// ---------------- Verify OTP ----------------
exports.verifyOTP = async (req, res) => {
    try {
        const { email, otp } = req.body;

        const otpRecord = await OTP.findOne({
            email,
            otp,
            action: "account_verification",
        });

        if (!otpRecord) {
            return res.status(400).json({
                message: "Invalid or expired OTP, try again",
                error: "Invalid or expired OTP, try again",
            });
        }

        const user = await User.findOneAndUpdate(
            { email },
            { isVerified: true },
            { new: true }
        );

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        await OTP.deleteMany({ email, action: "account_verification" });

        res.json({
            message: "OTP verified successfully",
            _id: user._id,
            name: user.name,
            email: user.email,
            role: user.role,
            token: generateToken(user._id, user.role),
        });
    } catch (error) {
        res.status(500).json({ message: error.message, error: error.message });
    }
};