const express = require("express")
const app = express()
const path = require("path")
const userModel =  require("./models/user")
const postModel = require("./models/post")
const bcrypt = require("bcrypt")
const cookieParser = require("cookie-parser")
const jwt = require("jsonwebtoken")
const post = require("./models/post")
const crypto = require('crypto')
const upload = require("./config/multerconfig");


app.set("view engine","ejs" )

app.use(express.urlencoded({extended:true}))
app.use(express.static(path.join(__dirname,"public")))
app.use(express.json())
app.use(cookieParser())


app.get("/",(req,res)=>{
    res.render("index")
})
app.get("/profile/upload",(re,res)=>{
    res.render("profileupdate")
});
app.post("/upload", isLoggedIn, upload.single("image"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).send("No file uploaded");
        }

        const user = await userModel.findOne({ email: req.user.email });
        if (!user) {
            return res.status(404).send("User not found");
        }

        user.profilepic = req.file.filename;
        await user.save();

        console.log(req.file);
        return res.redirect("/profile");
    } catch (err) {
        console.error(err);
        return res.status(500).send(err.message);
    }
});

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
    res.redirect("/profile")
    })

     })

     }catch(err){
        res.status(500).send(err.message)

     }
    })
    app.get("/profile",isLoggedIn,async (req, res) => {
    let user = await userModel.findOne({ email: req.user.email }).populate("posts");

    res.render("profile", { user });
});
    app.get("/like/:id",isLoggedIn,async (req, res) => {
    let post = await postModel.findOne({_id: req.params.id }).populate("user");
    if(post.likes.indexOf(req.user.userid) === -1){
        post.likes.push(req.user.userid)
    }else{
        post.likes.splice(post.likes.indexOf(req.user.userid)=== 1)
    }
    await post.save();
    res.redirect("/profile")


    res.render("profile", { user });
});
   app.post("/post", isLoggedIn, async (req, res) => {
    try {
        let content = (req.body.content || "").trim();
       if (!content){
        return res.status(400).send("you have to write something")
       }

        let user = await userModel.findOne({ email: req.user.email });
        if(!user){
            return res.status(404).send("user not found")
        }

        let post = await postModel.create({
            user: user._id,
            content
        });

        user.posts.push(post._id);
        await user.save();
        
        res.redirect("/profile");
    } catch (err) {
        res.status(500).send(err.message);
    }
});
 app.get("/edit/:id", isLoggedIn, async (req, res) => {
  try {
    const post = await postModel.findById(req.params.id).populate("user");
    if (!post) {
      return res.status(404).send("Post not found");
    }

    if (post.user._id.toString() !== req.user.userid) {
      return res.status(403).send("Not authorized to edit this post");
    }

    res.render("edit", { post });
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.post("/update/:id", isLoggedIn, async (req, res) => {
  try {
    const post = await postModel.findById(req.params.id);
    if (!post) {
      return res.status(404).send("Post not found");
    }

    if (post.user.toString() !== req.user.userid) {
      return res.status(403).send("Not authorized to edit this post");
    }

    post.content = req.body.content;
    await post.save();
    res.redirect("/profile");
  } catch (err) {
    res.status(500).send(err.message);
  }
});

app.get("/delete/:id" ,isLoggedIn,async(req,res) =>{
    try{
    let post = await postModel.findById(req.params.id);
    if(!post){
        return res.status(401).send("post not found");
    }
    const user = await userModel.findOne({email:req.user.email});
    if(!user){
        return res.status(401).send("user not found")
    }
    if(post.user.toString() !== user._id.toString()){
        return res.status(401).send("not authorized to delete this post")
    }
    await postModel.findByIdAndDelete(post._id);
    await userModel.findByIdAndUpdate(user._id,{$pull: {posts:post._id}});
    res.redirect("/profile")

    }catch(err){
        res.status(500).send(err.message)  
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
            const isMatch = await bcrypt.compare(password , user.password );
            if(!isMatch){
                return res.status(400).send("Invailed email and password")
            }
            const token = jwt.sign({email:user.email,userid: user._id},"ayush",{
                expiresIn:"1d"
            })
            res.cookie("token",token,{httpOnly:true})
            res.status(201).redirect("/profile")

        }catch(err){
            res.status(500).send(err.message)
        }
    })
    app.get("/logout",(req,res) =>{

        res.cookie("token","",
            {httpOnly:true})
            res.redirect("/login")   
    })

    function isLoggedIn(req,res,next){
        if(req.cookies.token === "") res.redirect("/login");

        else{
            let data = jwt.verify(req.cookies.token,"ayush");
            req.user = data
            next()
        }
    }

app.listen(3000,() => {
    console.log("server runnig on port 3000")
})