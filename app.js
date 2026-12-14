const express = require("express")
const app = express()
const path = require("path")
const userModel =  require("./models/user")

app.set("view engine","ejs" )

app.use(express.urlencoded({extended:true}))
app.use(express.static(path.join(__dirname,"public")))
app.use(express.json())


app.get('/',async(req,res) => {
    try{
     const users = await userModel.create({
        userName:"Ayush singh",
        email:"ayush@ayush",
        password:"111222333",
        age:21,
     })
     res.send(users)
    }catch(err){
        res.status(500).send("err.message")
    }
})

app.listen(3000,() => {
    console.log("server runnig on port 3000")
})