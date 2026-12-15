import orderModel from "../models/orderModel.js"
import userModel from "../models/userModel.js";
import productModel from "../models/productModel.js";
import { buildOrder, DELIVERY_CHARGE } from "../utils/orderItems.js";
import Stripe from 'stripe'

//global variables

const currency = 'pkr'
const deliveryCharge = DELIVERY_CHARGE

// price the order from the database, never from the request
const priceOrder = async (requestedItems) => {
    const ids = Array.isArray(requestedItems) ? requestedItems.map((item) => String(item?._id ?? '')) : []
    const products = await productModel.find({ _id: { $in: ids.filter((id) => /^[a-f0-9]{24}$/i.test(id)) } })
    const productsById = new Map(products.map((product) => [String(product._id), product]))
    return buildOrder(requestedItems, productsById, deliveryCharge)
}

// GATEWAY INItialized
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)

// placing orders usng cod methods

const placeOrder = async (req, res) => {

    try {

        const { userId, address } = req.body;
        const { items, amount } = await priceOrder(req.body.items)

        const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod: "COD",
            payment: false,
            date: Date.now()
        }

        const newOrder = new orderModel(orderData)

        await newOrder.save()
        await userModel.findByIdAndUpdate(userId, { cartData: {} })

        res.json({ success: true, message: "Order placed" })

    }
    catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })

    }

}

//placing order using stripe method
const placeOrderStripe = async (req, res) => {

    try {
         const { userId, address } = req.body;
         const { items, amount } = await priceOrder(req.body.items)
         const {origin} = req.headers
          const orderData = {
            userId,
            items,
            address,
            amount,
            paymentMethod: "Stripe",
            payment: false,
            date: Date.now()
        }
          const newOrder = new orderModel(orderData)
        await newOrder.save()
        
        const line_items = items.map((item)=>({
            price_data:{
                currency:currency,
                product_data:{
                    name:item.name
                },
                unit_amount:item.price*100
            },
            quantity:item.quantity
        }))

        line_items.push({
             price_data:{
                currency:currency,
                product_data:{
                    name:"Delivery Charges"
                },
                unit_amount:deliveryCharge*100
            },
            quantity:1
        })

        const session = await stripe.checkout.sessions.create({
             success_url: `${origin}/verify?success=true&orderId=${newOrder._id}`,
             cancel_url: `${origin}/verify?success=false&orderId=${newOrder._id}`,
             line_items,
             mode:'payment'
        })
        res.json({success:true , session_url:session.url})

    } catch (error) {
         console.log(error)
        res.json({ success: false, message: error.message }) 
    }

}

//verify stripe 
const verifyStripe = async (req,res)=>{

    const {orderId , success , userId} = req.body

    try {
        if(success === "true"){
          await orderModel.findByIdAndUpdate(orderId ,{payment:true})
          await userModel.findByIdAndUpdate(userId , {cartData:{}})
           res.json({success:true})
        }else{
            await orderModel.findByIdAndDelete(orderId)
            res.json({success:false})
        }
        
    } catch (error) {
         console.log(error)
        res.json({ success: false, message: error.message }) 
    }

}


//placing order using razorpay method 
const placeOrderRazorpay = async (req, res) => {

}

//All orders data for admin panel
const allOrders = async (req, res) => {

 try {

    const orders = await orderModel.find({})
    res.json({success:true , orders})
    
 } catch (error) {
     console.log(error)
        res.json({ success: false, message: error.message })
    
 }

}

//user orders data for frontend
const userOrders = async (req, res) => {
    try {

        const { userId } = req.body
        const orders = await orderModel.find({ userId })
        res.json({ success: true, orders })

    } catch (error) {

        console.log(error)
        res.json({ success: false, message: error.message })

    }

}

//update order status from admin panel  
const updateStatus = async (req, res) => {

    try {
        
        const {orderId , status} = req.body

        await orderModel.findByIdAndUpdate(orderId , {status})
        res.json({success:true , message:"Status Updated"})
    } catch (error) {
        console.log(error)
        res.json({ success: false, message: error.message })
    }

}

export {verifyStripe , placeOrder, placeOrderStripe, placeOrderRazorpay, allOrders, updateStatus, userOrders }