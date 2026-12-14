const express = require("express")
const app = express()
const path = require("path")
const userModel =  require("./models/user")

app.set("view engine","ejs" )

app.use(express.urlencoded({extended:true}))
app.use(express.static(path.join(__dirname,"public")))
app.use(express.json())

app.get("/",(req,res)=>{
    res.render("index")
})
app.post("/register",async(req,res)=>{
    let{userName,email,password,age}= req.body

    const users = await userModel.create({
        userName,email,password,age
    })
    res.send(users)
})

app.listen(3000,() => {
    console.log("server runnig on port 3000")
})