// Builds the order lines and total on the server from the product data in the
// database. The client only says which product, size and quantity it wants;
// name, price, image and the total are never taken from the request.

export const DELIVERY_CHARGE = 10

export function buildOrder(requestedItems, productsById, deliveryCharge = DELIVERY_CHARGE) {
    if (!Array.isArray(requestedItems) || requestedItems.length === 0) {
        throw new Error('Your cart is empty')
    }

    const items = requestedItems.map((req) => {
        const id = String(req?._id ?? '')
        const product = productsById.get(id)
        if (!product) throw new Error('A product in your cart is no longer available')

        const size = String(req?.size ?? '')
        if (!product.sizes.includes(size)) throw new Error(`Size ${size} is not available for ${product.name}`)

        const quantity = Number(req?.quantity)
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
            throw new Error(`Invalid quantity for ${product.name}`)
        }

        return {
            _id: id,
            name: product.name,
            price: product.price,
            image: product.image,
            category: product.category,
            subCategory: product.subCategory,
            size,
            quantity,
        }
    })

    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    return { items, amount: subtotal + deliveryCharge }
}
