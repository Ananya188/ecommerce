import Cart from "../models/cartModel.js";
import Product from "../models/productModel.js";


export const getPriceRespose = async (req,res) => {
    try {
        const {min,max} = req.query;
        if(!min||!max){
            return res.status(400).json({message:"Product min and max values is missing"})
        }
        const products = await Product.find({
            price: {$gte:Number(min),$lte:Number(max)}
        })
        const productId = products.map((p)=>p._id);
        const cart = await Cart.find({"items.product": {$in:productId}}).populate("user","name");
        const productRespose = products.map((product)=>{
            let userName = [];
            let cartIds = []

            cart.forEach((cart)=>{
                cart.items.forEach((item)=>{
                    if(item.product.toString() === product._id.toString()){
                        userName.push(cart.user?.name || "Unknow")
                        cartIds.push(cart._id);
                    }
                })
            })
            return {
                productId: product._id,
                productName: product.name,
                user:userName,
                cartIds:cartIds,
                price: product.price
            }
        })
        const finalRespose = [
            ...productRespose,
            {
                range:{
                    min:Number(min),
                    max:Number(max)
                }
            }
        ]
        return res.status(200).json(finalRespose)
    } catch (error) {
        console.log(error);
        
    }
}