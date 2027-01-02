// Checks the loaded data, every number should be 0
// Run from the project folder: mongosh "$MONGODB_URI" --file data/check_data.js

const shop = db.getSiblingDB("bookstore")
let problems = 0
function report(name, cursor) {
  const count = cursor.toArray().length
  problems += count
  print((count === 0 ? "ok   " : "FAIL ") + name + ": " + count)
}

// ---------- broken references ----------
// $lookup finds the target document, an empty array means it does not exist
function orphans(from, field, to) {
  const steps = []
  const parts = field.split(".")
  if (["authors", "items", "cart"].includes(parts[0])) steps.push({ $unwind: "$" + parts[0] })
  return shop[from].aggregate([
    ...steps,
    { $lookup: { from: to, localField: field, foreignField: "_id", as: "target" } },
    { $match: { target: { $size: 0 } } },
    { $project: { [field]: 1 } }
  ])
}
report("books with unknown author", orphans("books", "authors._id", "authors"))
report("reviews of unknown book", orphans("reviews", "bookId", "books"))
report("reviews by unknown customer", orphans("reviews", "customer._id", "customers"))
report("orders of unknown customer", orphans("orders", "customer._id", "customers"))
report("order items with unknown book", orphans("orders", "items.bookId", "books"))
report("cart items with unknown book", orphans("customers", "cart.bookId", "books"))

// ---------- copies and counters ----------
report("books with an old author name", shop.books.aggregate([
  { $unwind: "$authors" },
  { $lookup: { from: "authors", localField: "authors._id", foreignField: "_id", as: "author" } },
  { $match: { $expr: { $ne: ["$authors.name", { $first: "$author.name" }] } } }
]))
report("books with wrong rating", shop.books.aggregate([
  { $lookup: { from: "reviews", localField: "_id", foreignField: "bookId", as: "all" } },
  { $match: { $expr: { $or: [
    { $ne: ["$ratingCount", { $size: "$all" }] },
    { $ne: ["$ratingSum", { $sum: "$all.rating" }] },
    { $ne: [{ $size: "$recentReviews" }, { $min: [5, { $size: "$all" }] }] }
  ] } } }
]))
const sold = {}
shop.orders.find({ status: { $ne: "cancelled" } }).forEach(o =>
  o.items.forEach(i => { sold[i.bookId] = (sold[i.bookId] || 0) + i.qty }))
report("books with wrong soldCount", {
  toArray: () => shop.books.find().toArray().filter(b => b.soldCount !== (sold[b._id] || 0))
})
report("orders with wrong total", shop.orders.aggregate([
  { $match: { $expr: { $ne: ["$total", { $sum: { $map: {
    input: "$items", in: { $multiply: ["$$this.price", "$$this.qty"] } } } }] } } }
]))

// ---------- types: dates loaded as plain strings are the usual import mistake ----------
for (const name of ["customers", "orders", "reviews"])
  report(name + " where createdAt is not a date", shop[name].find({ createdAt: { $not: { $type: "date" } } }))

print("")
for (const name of ["authors", "books", "customers", "orders", "reviews"])
  print(name + ": " + shop[name].countDocuments())
print(problems === 0 ? "All checks passed" : "Problems found: " + problems)
