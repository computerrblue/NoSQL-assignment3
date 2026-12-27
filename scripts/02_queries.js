// Assignment 3 - Online bookstore, one query per operation from step 1
// Compass shell: "use bookstore" first, then paste the operations one by one
// operations 3, 4, 7, 8, 12 change data, run 01_data.js again to reset

// Operation 1: show a book page
db.books.findOne(
  { _id: ObjectId("66f1a0b2c3d4e5f6a7b8b101") },
  { title: 1, "authors.name": 1, price: 1, stock: 1, description: 1,
    ratingSum: 1, ratingCount: 1, recentReviews: 1 }
)

// Operation 2: books of one category, bestsellers first
db.books.find(
  { categories: "fantasy" },
  { title: 1, "authors.name": 1, price: 1, ratingSum: 1, ratingCount: 1, soldCount: 1 }
).sort({ soldCount: -1 }).limit(20)

// Operation 3: place an order (stock, order and cart change together or not at all)
var session = db.getMongo().startSession()
var shop = session.getDatabase("bookstore")
session.withTransaction(() => {
  var now = new Date()
  var items = [
    { bookId: ObjectId("66f1a0b2c3d4e5f6a7b8b101"), title: "Good Omens", price: 5400, qty: 1 },
    { bookId: ObjectId("66f1a0b2c3d4e5f6a7b8b103"), title: "The Hobbit", price: 5900, qty: 2 }
  ]
  items.forEach(i => {
    var res = shop.books.updateOne(
      { _id: i.bookId, stock: { $gte: i.qty } },
      { $inc: { stock: -i.qty, soldCount: i.qty } }
    )
    if (res.modifiedCount === 0) throw new Error("Not enough stock: " + i.title)
  })
  shop.orders.insertOne({
    schemaVersion: 1, orderNumber: "KB-2026-000012",
    customer: { _id: ObjectId("66f1a0b2c3d4e5f6a7b8c101"),
      name: "Aruzhan Bekova", phone: "+77015550101" },
    items: items, total: 17200,
    shippingAddress: { city: "Astana", street: "Kabanbay Batyr Ave 42, apt 17", zip: "010000" },
    status: "new", statusHistory: [{ status: "new", at: now }], createdAt: now
  })
  shop.customers.updateOne(
    { _id: ObjectId("66f1a0b2c3d4e5f6a7b8c101") }, { $set: { cart: [] } }
  )
}, { writeConcern: { w: "majority" } })
session.endSession()

// Operation 4: add a book to the cart
// if the book is already there only qty grows, otherwise push it (30 books max)
var inc = db.customers.updateOne(
  { _id: ObjectId("66f1a0b2c3d4e5f6a7b8c102"), "cart.bookId": ObjectId("66f1a0b2c3d4e5f6a7b8b105") },
  { $inc: { "cart.$.qty": 1 } }
)
if (inc.matchedCount === 0) db.customers.updateOne(
  { _id: ObjectId("66f1a0b2c3d4e5f6a7b8c102"), "cart.29": { $exists: false } },
  { $push: { cart: { bookId: ObjectId("66f1a0b2c3d4e5f6a7b8b105"), qty: 1 } } }
)

// Operation 5: show the cart with current prices
db.customers.aggregate([
  { $match: { _id: ObjectId("66f1a0b2c3d4e5f6a7b8c103") } },
  { $unwind: "$cart" },
  { $lookup: { from: "books", localField: "cart.bookId", foreignField: "_id", as: "book" } },
  { $unwind: "$book" },
  { $project: { _id: 0, title: "$book.title", price: "$book.price", stock: "$book.stock", qty: "$cart.qty" } }
])

// Operation 6: order history of one customer, newest first
db.orders.find(
  { "customer._id": ObjectId("66f1a0b2c3d4e5f6a7b8c101") },
  { orderNumber: 1, createdAt: 1, status: 1, total: 1, "items.title": 1 }
).sort({ createdAt: -1 }).limit(10)

// Operation 7: move an order to the next status
db.orders.updateOne(
  { orderNumber: "KB-2026-000011", status: "paid" },
  { $set: { status: "packed" }, $push: { statusHistory: { status: "packed", at: new Date() } } }
)

// Operation 8: leave a review (full copy in reviews, short copy in the book)
var reviewId = new ObjectId()
var reviewDate = new Date()
db.reviews.insertOne({
  _id: reviewId, schemaVersion: 1, bookId: ObjectId("66f1a0b2c3d4e5f6a7b8b105"),
  customer: { _id: ObjectId("66f1a0b2c3d4e5f6a7b8c101"), name: "Aruzhan Bekova" },
  rating: 5, text: "Heavy but worth it.", createdAt: reviewDate
})
db.books.updateOne(
  { _id: ObjectId("66f1a0b2c3d4e5f6a7b8b105") },
  { $inc: { ratingSum: 5, ratingCount: 1 },
    $push: { recentReviews: {
      $each: [{ _id: reviewId, customerName: "Aruzhan Bekova", rating: 5, text: "Heavy but worth it.", createdAt: reviewDate }],
      $slice: -5 } } }
)

// Operation 9: all reviews of a book, page 1
db.reviews.find({ bookId: ObjectId("66f1a0b2c3d4e5f6a7b8b101") }).sort({ createdAt: -1 }).limit(20)

// Operation 10: author page = author + his books (two small reads)
db.authors.findOne({ _id: ObjectId("66f1a0b2c3d4e5f6a7b8a101") })
db.books.find({ "authors._id": ObjectId("66f1a0b2c3d4e5f6a7b8a101") }, { title: 1, price: 1 })

// Operation 11: top books of December by revenue
db.orders.aggregate([
  { $match: { createdAt: { $gte: ISODate("2026-12-01"), $lt: ISODate("2027-01-01") }, status: { $ne: "cancelled" } } },
  { $unwind: "$items" },
  { $group: { _id: "$items.bookId", title: { $first: "$items.title" }, sold: { $sum: "$items.qty" },
      revenue: { $sum: { $multiply: ["$items.price", "$items.qty"] } } } },
  { $sort: { revenue: -1 } },
  { $limit: 10 }
])

// Operation 12: change the price and add stock (old orders keep the old price)
db.books.updateOne(
  { _id: ObjectId("66f1a0b2c3d4e5f6a7b8b103") },
  { $set: { price: 6300 }, $inc: { stock: 50 } }
)


// Operation 13: all cancelled orders, newest first
db.orders.find(
  { status: "cancelled" },
  { orderNumber: 1, "customer.name": 1, total: 1, createdAt: 1 }
).sort({ createdAt: -1 })

// Operation 14: customers who have an address in Astana
db.customers.find(
  { "addresses.city": "Astana" },
  { name: 1, email: 1, phone: 1 }
)

// Operation 15: low-rated reviews (rating 3 or lower)
db.reviews.find(
  { rating: { $lte: 3 } },
  { bookId: 1, "customer.name": 1, rating: 1, text: 1, createdAt: 1 }
).sort({ rating: 1, createdAt: -1 })