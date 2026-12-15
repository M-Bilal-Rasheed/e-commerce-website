import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildOrder } from './orderItems.js'

const shirt = { _id: 'a'.repeat(24), name: 'Shirt', price: 200, image: ['s.png'], category: 'Men', subCategory: 'Topwear', sizes: ['M', 'L'] }
const top = { _id: 'b'.repeat(24), name: 'Top', price: 100, image: ['t.png'], category: 'Women', subCategory: 'Topwear', sizes: ['S'] }
const db = new Map([[shirt._id, shirt], [top._id, top]])

test('total comes from database prices, not from the request', () => {
    const order = buildOrder([
        { _id: shirt._id, size: 'L', quantity: 2, price: 1, name: 'Cheap' },
        { _id: top._id, size: 'S', quantity: 1, price: 0 },
    ], db, 10)
    assert.equal(order.amount, 200 * 2 + 100 + 10)
    assert.equal(order.items[0].price, 200)
    assert.equal(order.items[0].name, 'Shirt')
})

test('an empty cart cannot be ordered', () => {
    assert.throws(() => buildOrder([], db), /cart is empty/)
    assert.throws(() => buildOrder(undefined, db), /cart is empty/)
})

test('unknown products, wrong sizes and bad quantities are refused', () => {
    assert.throws(() => buildOrder([{ _id: 'c'.repeat(24), size: 'M', quantity: 1 }], db), /no longer available/)
    assert.throws(() => buildOrder([{ _id: shirt._id, size: 'XXL', quantity: 1 }], db), /not available/)
    for (const quantity of [0, -1, 1.5, 'abc', 1000]) {
        assert.throws(() => buildOrder([{ _id: shirt._id, size: 'M', quantity }], db), /Invalid quantity/)
    }
})
