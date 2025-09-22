import User from '../models/user.model.js';
import Nurse from '../models/nurse.model.js'; // 1. Import the Nurse model
import bcrypt from "bcryptjs";
import { generateToken } from "../lib/utils.js";

// signup
const handleSignup = async (req, res) => {
    console.log(req.body)
    const { name, email, password, role } = req.body;
    try {
        if (!name || !email || !password || !role) {
            return res.status(400).json({ message: "All fields are required" });
        }
        if (password.length < 6) {
            return res.status(400).json({ message: "Password must be at least 6 characters" });
        }
        const user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: "Email already exists" });
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);
        const newUser = new User({
            name,
            email,
            password: hashedPassword,
            role
        });

        if (newUser) {
            generateToken(newUser._id, res);
            await newUser.save();

            // 2. Check the user's role and create a nurse profile if applicable
            if (newUser.role === 'nurse') {
                const newNurse = new Nurse({
                    user: newUser._id, // Link to the newly created user
                });
                await newNurse.save();
            }

            res.status(201).json(newUser);
        } else {
            res.status(400).json({ message: "Invalid user data" });
        }
    } catch (error) {
        console.log("Error in signup controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

const handleLogin = async (req, res) => {
    console.log(req.body)
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email }).lean();
        if (!user) {
            console.log("HJ");
            return res.status(400).json({ message: "Invalid credentials" });
        }
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(400).json({ message: "Invalid credentials" });
        }
        generateToken(user._id, res);
        const { password : userPassword, ...userWithoutPassword } = user;
        res.status(200).send(userWithoutPassword);
    } catch (error) {
        console.log("Error in login controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

const handleLogout = (req, res) => {
    try {
        res.cookie("jwt", "", { maxAge: 0 });
        res.status(200).json({ message: "Logged out successfully" });
    } catch (error) {
        console.log("Error in logout controller", error.message);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

const checkAuth = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const user = await User.findById(userId);
    res.status(200).json(user);
  } catch (error) {
    console.log("Error in checkAuth controller", error.message);
    res.status(500).json({ message: "Internal Server Error" });
  }
};

export {
    handleSignup,
    handleLogin,
    handleLogout,
    checkAuth
};