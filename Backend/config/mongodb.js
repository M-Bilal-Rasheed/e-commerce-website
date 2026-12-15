import mongoose from 'mongoose'

const connectDB = async()=>{
    mongoose.connection.on('connected',()=>{
        console.log("DB connected");   
    })
    // dbName option instead of appending "/e-commerce" to the URI, so a URI
    // with a trailing "/" or "?appName=..." still uses the right database
    await mongoose.connect(process.env.MONGODB_URI.trim(), { dbName: process.env.MONGODB_DB || 'e-commerce' })

}

export default connectDB