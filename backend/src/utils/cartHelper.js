import Cart from "../models/cartModel.js"


export const findCart = async (userId,sessionId) => {
    if(userId) return await Cart.findOne({userId});
    if (sessionId) {
        return await Cart.findOne({sessionId})
    }
    throw new Error("Either userId or sessionId must be provided");
}

export const cartSummary = (cart) =>{
    if (!cart || !cart.items) {
        return "Empty cart"
    }
    const summary = cart.items.map(
        (i) => `(${i.name} x${i.quantity} ₹${i.price})`
    );
    return `Items: ${cart.totalItems}, Total: ₹${cart.totalPrice}, [${summary.join(", ")}]`;
}