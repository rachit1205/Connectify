const User = require("../models/user.model")
const bcrypt = require("bcryptjs");

const generateToken = require("../utils/generateToken")

const setAuthCookie = (res, token) => {
    res.cookie("accessToken", token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 30 * 24 * 60 * 60 * 1000,
        path: "/"
    });
};

const loginUser = async(req,res)=>{
    try{
        const{email, password} = req.body;
        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required"
            })
        }

        const user = await User.findOne({email});

        if (!user) {
            return res.status(401).json({
                success: false,
                message:"Invalid email or password"
            });
        }

        const isPasswordCorrect = await bcrypt.compare(password,user.password)
        
        if (!isPasswordCorrect) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password"
            })
        }

        const token = generateToken(user._id);
        setAuthCookie(res, token);

        res.status(200).json({
            success: true,
            message: "Login Successful",
            user:{
                id: user._id,
                name: user.name,
                username: user.username,
                email: user.email,
                profilePicture: user.profilePicture,
                bio: user.bio
            }
        })
    }catch(error){
        res.status(500).json({
            success: false,
            message: "Login failed",
            error: error.message
        })
    }
}

const logoutUser = (req, res) => {
    try {
        res.clearCookie("accessToken", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
            path: "/"
        });

        return res.status(200).json({
            success: true,
            message: "Logout successful"
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Logout failed",
            error: error.message
        });
    }
};

const registerUser = async(req, res)=>{
    try{
        const{name, username, email, password} = req.body;

        if(!name || !username || !email || !password){
            return res.status(400).json({
                success: false,
                message: "All fields are required"
            })  
        }

        const existingUSer = await User.findOne({
            $or:[
               {email: email},
               {usename: username}
            ]
        });

        if (existingUSer) {
            return res.status(409).json({
                success: false,
                message: "Email or username already exists"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            username, 
            email, 
            password:hashedPassword
        });

        res.status(201).json({
            success: true,
            message: "user registered successfully",
            user:{
                id: user._id,
                name:user.name,
                username:user.username,
                email: user.email
            }
        })

    }catch(error){
        res.status(500).json({
            success: false,
            message: "registration failed",
            error: error.message
        })
  
    }
}

const getCurrentUser = async (req, res)=>{
    try{
        const user = await User.findById(req.user.id).select("-password");
        if(!user){
            return res.status(404).json({
                success: false,
                message: "user not found"
            })
        }

        setAuthCookie(res, generateToken(user._id));

        return res.status(200).json({
            success: true,
            message:"Current user fetched successfully",
            user
        })
    }catch(error){
        res.status(500).json({
            success: false,
            message: "failed to fetch user",
            error: error.message
        })
    }
}





module.exports = {registerUser, loginUser, getCurrentUser, logoutUser};