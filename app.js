const express = require("express")
const app = express()
const path = require("path")
const userModel =  require("./models/user")
const bcrypt = require("bcrypt")
const cookieParser = require("cookie-parser")
const jwt = require("jsonwebtoken")

app.set("view engine","ejs" )

app.use(express.urlencoded({extended:true}))
app.use(express.static(path.join(__dirname,"public")))
app.use(express.json())
app.use(cookieParser())

app.get("/",(req,res)=>{
    res.render("index")
})
app.post("/register",async(req,res)=>{
    try{
    let{userName,email,password,age}= req.body

    const existingUser = await userModel.findOne({email})
    if(existingUser){
        return res.status(400).send("User already exists")
    }

    bcrypt.genSalt(10,(err,salt) =>{
       if(!salt){
        return res.status(401).send("something went wrong")
       }
       bcrypt.hash(password,salt,async(err,hash) =>{

         const users = await userModel.create({
        userName,
        email,
        password:hash,
        age,
    })

    const token = jwt.sign({email:users.email},"ayush",{
        expiresIn:"1d"
    })

    res.cookie("token",token,{httpOnly:true})
    res.status(201).send("Registered and  logged In")
    })

     })

     }catch(err){
        res.status(500).send("errr")

     }
    })
    app.get("/login", (req,res) =>{
        res.render("login")
    })
    app.post("/login",async(req,res) =>{
        try{
            let {email,password} = req.body

            const user = await userModel.findOne({email})
            if(!user){
                return res.status(400).send("inviled email and password")
            }
            const isMatch = await bcrypt.compare(password , user.password);
            if(!isMatch){
                return res.status(400).send("Invailed email and password")
            }
            const token = jwt.sign({email:user.email},"ayush",{
                expiresIn:"1d"
            })
            res.cookie("token",token,{httpOnly:true})
            res.status(201).send("you successfully logged in")

        }catch(err){
            res.status(500).send(err.message)
        }
    })
    app.get("/logout",(req,res) =>{
        res.clearCookie("token",{httpOnly:true})
        res.status(200).send("Logged out")
    })

app.listen(3000,() => {
    console.log("server runnig on port 3000")
})