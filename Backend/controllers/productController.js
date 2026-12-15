import {v2 as cloudinary} from "cloudinary"
import productModel from '../models/productModel.js'


//function for add product
const addProduct = async (req,res)=>{

try {

    
    const {name , description , price , category , subCategory , sizes , bestseller} = req.body;
     
    const image1= req.files?.image1?.[0]
    const image2= req.files?.image2?.[0]
    const image3= req.files?.image3?.[0]
    const image4= req.files?.image4?.[0]

     const images = [image1,image2,image3,image4].filter((item)=>item !== undefined )

     if(!name?.trim() || !description?.trim()){
        return res.json({success:false , message:"Name and description are required"})
     }
     if(!(Number(price) > 0)){
        return res.json({success:false , message:"Enter a price greater than 0"})
     }
     let parsedSizes = []
     try { parsedSizes = JSON.parse(sizes || '[]') } catch { parsedSizes = [] }
     if(!Array.isArray(parsedSizes) || parsedSizes.length === 0){
        return res.json({success:false , message:"Select at least one size"})
     }
     if(images.length === 0){
        return res.json({success:false , message:"Upload at least one image"})
     }
      
     let imagesUrl = await Promise.all(
  images.map(async (item) => {
    try {
      let result = await cloudinary.uploader.upload(item.path, { resource_type: 'image' });
      return result.secure_url;
            
    } catch (cloudinaryError) {
      console.error("Cloudinary Specific Error:", cloudinaryError);
      throw new Error("Cloudinary upload failed"); 
    }
  })
);
 

console.log(imagesUrl)


      const productData={
        name,
        description,
        category,
        price:Number(price),
        subCategory,
        bestseller: bestseller ==="true"?true:false,
        sizes:parsedSizes,
        image: imagesUrl,
        date:Date.now()
      }

      const product = new productModel(productData)

      await product.save()

      res.json({success:true , message: "Product added"})
 } catch (error) {
   console.log(error);
    res.json({success:false , message : error.message})
    
 }
}

//function for list product
const listProducts = async (req,res)=>{
   try {
    
    const products = await productModel.find({});
    res.json({success:true , products})

   } catch (error) {
    
    console.log(error);
    res.json({success:false , message : error.message})
   }

}

//function for remove product
const removeProduct = async (req,res)=>{

 try {
   
  await productModel.findByIdAndDelete(req.body.id)
  res.json({success:true , message:"Product removed"})
  
 } catch (error) {
   console.log(error);
    res.json({success:false , message : error.message})

 }

}

//function for single product info
const singleProduct = async (req,res)=>{

try {
   
  const {productId} = req.body
  const product = await productModel.findById(productId)
  res.json({success : true , product})

} catch (error) {
    console.log(error);
    res.json({success:false , message : error.message})
}

}


export {listProducts,addProduct,removeProduct,singleProduct}