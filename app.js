const express=require('express');
const app=express();
const cors=require('cors');
const bcrypt=require('bcrypt');
const jwt=require('jsonwebtoken');
const nodemailer=require('nodemailer');
app.use(cors());
const dotenv=require('dotenv')
dotenv.config();
const port=process.env.PORT
app.use(express.json());
//s1
const mongoose=require('mongoose');
//s2
async function connection(){
    await mongoose.connect(process.env.DATABASE_URL)}
    // console.log(process.env.DATABASE_URL);
//s3
const productSchema=new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    price:{
        type:Number, 
    },
    image:{
        type:String,
        required:true
    }
})


// schema for user
const userschema=new mongoose.Schema({
    username:{
        type:String,
        required:true,
        unique:true
    },
    password:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true
    }
})

//user model
 let usermodel=mongoose.model('user',userschema);

 // api to get user registration informations



//api to register user
app.post('/userregister',async function(req,res)
{
    try
    {
        const {username,password,email}=req.body;
        let user=await usermodel.findOne({username})
        if(user)
        {
            return res.status(400).json({message:"Username already exists"})
        }
        const hashedpassword=await bcrypt.hash(password,10);
        let finaluser=new usermodel({username,password:hashedpassword,email})
        await finaluser.save()

        let transporter=nodemailer.createTransport({
            service:'gmail',
            auth:{
                user:process.env.APP_EMAIL,
                pass:process.env.APP_PASSWORD
            
            }
            
        });
        
        let mailoptions={
            from: process.env.APP_EMAIL,
            to:email,
            subject:'Registration Successful',
            html:`<h1>Welcome to our platform</h1>
            <p>Dear ${username},</p>
            <p>Thank you for registering with us. We are excited to have you on board!</p>
            <p>Best regards,<br/>The Team</p>`
        };
        await transporter.sendMail(mailoptions);
        res.status(201).json({message:"User registered successfully"})
    }
    catch(err)
    {
        res.status(500).json({message:err.message})
    }   
})


//api to get all users
app.get('/userregister',async function(req,res){
    try
    {
        let userr=await usermodel.find()
        res.status(200).json({userr});
}
catch(err)
{
    res.status(500).json({message:err.message})
}})


//api to login user
app.post('/login',async function(req,res)
{
    try
    {
        const {username,password}=req.body;
        let user=await usermodel.findOne({username})
        if(!user)
        {
            return res.status(400).json({message:"Invalid username or password"})
        }   
        const checkpassword=await bcrypt.compare(password,user.password);
        if(!checkpassword)
        {
            return res.status(400).json({message:"Invalid username or password"})
        }
        let token=jwt.sign({id:user._id},process.env.JWT_SECRET,{expiresIn:'1h'})
        if(!token){
            return res.status(500).json({message:"Token generation failed"})
        }
        res.status(200).json({message:"Login successful",token})
    }   
    catch(err)
    {
        res.status(500).json({message:err.message})
    }   
})


//s4 product model
let Productmodel=mongoose.model('Product',productSchema);
//api to post products data
app.post('/productsare',async function(req,res)
{
    try
    {
       const { name, price, image } = req.body;
        let product = new Productmodel({ name, price, image });
        await product.save()
        res.status(201)
        res.json({message:"Product added successfully"})
    }
    catch(err)
    {
        res.status(500).json({message:err.message})
    }
})

//api to get products data
app.get('/products',async function(req,res){
    try
    {
        let products=await Productmodel.find()
        res.status(200).json({products});
}
catch(err)
{
    res.status(500).json({message:err.message})
}})
 
app.listen(port,async function()
 {
    console.log(`Server is running on port ${port}`)
    await connection();
})




