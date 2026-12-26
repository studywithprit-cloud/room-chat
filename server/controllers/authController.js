const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

function handle(register) {
  return async (req,res) => {
    const {name,email,password} = req.body || {};
    if (typeof email !== "string" || !email.includes("@") || typeof password !== "string" ||
        !password || Buffer.byteLength(password)>72 || (register && (
          typeof name !== "string" || !name.trim() || name.length>50 || password.length<8))) {
      return res.status(400).json({msg:"Check account details."});
    }
    try {
      let user = await User.findOne({email});
      if (register) {
        if (user) return res.status(409).json({msg:"Email already registered."});
        user = await User.create({name:name.trim(),email,password:await bcrypt.hash(password,10)});
      } else if (!user || !await bcrypt.compare(password,user.password)) {
        return res.status(401).json({msg:"Invalid credentials."});
      }
      const token = jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:"2h"});
      res.json({token,name:user.name});
    } catch {
      res.status(503).json({msg:"Account service unavailable."});
    }
  };
}

exports.register = handle(true);
exports.login = handle(false);
