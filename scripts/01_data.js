// Assignment 3 - Online bookstore, test data
// Compass shell: first run "use bookstore" as a separate line, then paste this file
// can be run again, it clears the old data first

db.authors.deleteMany({})
db.books.deleteMany({})
db.customers.deleteMany({})
db.orders.deleteMany({})
db.reviews.deleteMany({})

// ids are fixed so the queries in 02_queries.js always find them
var A = n => ObjectId("66f1a0b2c3d4e5f6a7b8a1" + String(n).padStart(2, "0"))
var B = n => ObjectId("66f1a0b2c3d4e5f6a7b8b1" + String(n).padStart(2, "0"))
var C = n => ObjectId("66f1a0b2c3d4e5f6a7b8c1" + String(n).padStart(2, "0"))

// ---------- authors ----------
db.authors.insertMany([
  { _id: A(1), schemaVersion: 1, name: "Neil Gaiman", country: "United Kingdom", birthYear: 1960, bio: "English writer of novels, comics and short stories." },
  { _id: A(2), schemaVersion: 1, name: "Terry Pratchett", country: "United Kingdom", birthYear: 1948, bio: "English author, best known for the Discworld series of 41 novels." },
  { _id: A(3), schemaVersion: 1, name: "J. R. R. Tolkien", country: "United Kingdom", birthYear: 1892, bio: "English writer and professor, author of The Hobbit and The Lord of the Rings." },
  { _id: A(4), schemaVersion: 1, name: "George Orwell", country: "United Kingdom", birthYear: 1903, bio: "English novelist and journalist." },
  { _id: A(5), schemaVersion: 1, name: "Fyodor Dostoevsky", country: "Russia", birthYear: 1821, bio: "Russian novelist." },
  { _id: A(6), schemaVersion: 1, name: "Mikhail Bulgakov", country: "Russia", birthYear: 1891, bio: "Russian writer and playwright." },
  { _id: A(7), schemaVersion: 1, name: "Martin Kleppmann", country: "Germany", bio: "Researcher in distributed systems." },
  { _id: A(8), schemaVersion: 1, name: "Andrew Hunt", country: "United States", bio: "Programmer and co-founder of the Pragmatic Bookshelf." },
  { _id: A(9), schemaVersion: 1, name: "David Thomas", country: "United Kingdom", bio: "Programmer and co-founder of the Pragmatic Bookshelf." },
  { _id: A(10), schemaVersion: 1, name: "Jean-Paul Sartre", country: "France", birthYear: 1905, bio: "French philosopher and writer, one of the main figures of existentialism." },
  { _id: A(11), schemaVersion: 1, name: "Albert Camus", country: "France", birthYear: 1913, bio: "French writer and philosopher born in Algeria, Nobel Prize in Literature 1957." },
  { _id: A(12), schemaVersion: 1, name: "Franz Kafka", country: "Czech Republic", birthYear: 1883, bio: "Writer from Prague who wrote in German." }
])

// ---------- books (rating, reviews and soldCount are filled below) ----------
var book = (n, title, isbn, authors, categories, price, stock, year, pages, description) => ({
  _id: B(n), schemaVersion: 1, isbn, title, authors, categories, price, stock,
  soldCount: 0, year, pages, language: "en", description,
  ratingSum: 0, ratingCount: 0, recentReviews: []
})
var a = (n, name) => ({ _id: A(n), name: name })

db.books.insertMany([
  book(1, "Good Omens", "9780060853983", [a(1, "Neil Gaiman"), a(2, "Terry Pratchett")], ["fantasy", "humor"], 5400, 25, 2006, 412, "An angel and a demon team up to stop the end of the world."),
  book(2, "Norse Mythology", "9780393356182", [a(1, "Neil Gaiman")], ["fantasy"], 6200, 14, 2018, 301, "The old northern myths retold as one story."),
  book(3, "The Hobbit", "9780547928227", [a(3, "J. R. R. Tolkien")], ["fantasy", "classics"], 5900, 40, 2012, 300, "Bilbo Baggins leaves his quiet home for a dragon's treasure."),
  book(4, "1984", "9780451524935", [a(4, "George Orwell")], ["classics"], 3200, 60, 1961, 328, "A man rebels against a state that watches everyone."),
  book(5, "Crime and Punishment", "9780143058144", [a(5, "Fyodor Dostoevsky")], ["classics"], 4800, 18, 2002, 671, "A poor student commits a murder and cannot live with it."),
  book(6, "The Master and Margarita", "9780141180144", [a(6, "Mikhail Bulgakov")], ["classics", "fantasy"], 5100, 22, 1997, 412, "The devil visits Moscow in the 1930s."),
  book(7, "Designing Data-Intensive Applications", "9781449373320", [a(7, "Martin Kleppmann")], ["programming"], 24500, 9, 2017, 616, "How modern data systems store and process data."),
  book(8, "The Pragmatic Programmer", "9780135957059", [a(8, "Andrew Hunt"), a(9, "David Thomas")], ["programming"], 21900, 7, 2019, 352, "Practical advice for software developers."),
  book(9, "Nausea", "9780811220309", [a(10, "Jean-Paul Sartre")], ["classics"], 6900, 11, 2013, 192, "A historian in a small French town starts to feel sick of existence itself."),
  book(10, "The Stranger", "9780679720201", [a(11, "Albert Camus")], ["classics"], 5700, 16, 1989, 144, "A man who shows no feelings kills a stranger and is put on trial."),
  book(11, "The Trial", "9780805209990", [a(12, "Franz Kafka")], ["classics"], 6400, 13, 1999, 304, "A bank clerk is arrested and never learns what he is accused of.")
])

// ---------- customers ----------
db.customers.insertMany([
  { _id: C(1), schemaVersion: 1, name: "Aruzhan Bekova", email: "aruzhan.bekova@example.com", phone: "+77015550101", createdAt: ISODate("2026-02-11T09:20:00Z"),
    addresses: [
      { label: "home", city: "Astana", street: "Kabanbay Batyr Ave 42, apt 17", zip: "010000" },
      { label: "work", city: "Astana", street: "Mangilik El Ave 55", zip: "010000" }
    ],
    cart: [ { bookId: B(1), qty: 1 }, { bookId: B(3), qty: 2 } ] },
  { _id: C(2), schemaVersion: 1, name: "Daniyar Omarov", email: "daniyar.omarov@example.com", phone: "+77015550102", createdAt: ISODate("2026-03-02T14:05:00Z"),
    addresses: [ { label: "home", city: "Almaty", street: "Abay Ave 120, apt 8", zip: "050000" } ],
    cart: [] },
  { _id: C(3), schemaVersion: 1, name: "Madina Serikova", email: "madina.serikova@example.com", phone: "+77015550103", createdAt: ISODate("2026-04-19T17:40:00Z"),
    addresses: [ { label: "home", city: "Karaganda", street: "Bukhar Zhyrau Ave 33", zip: "100000" } ],
    cart: [ { bookId: B(7), qty: 1 } ] },
  { _id: C(4), schemaVersion: 1, name: "Timur Akhmetov", email: "timur.akhmetov@example.com", phone: "+77015550104", createdAt: ISODate("2026-05-07T11:15:00Z"),
    addresses: [ { label: "home", city: "Astana", street: "Turan Ave 19, apt 64", zip: "010000" } ],
    cart: [] },
  { _id: C(5), schemaVersion: 1, name: "Dana Iskakova", email: "dana.iskakova@example.com", phone: "+77015550105", createdAt: ISODate("2026-06-23T08:30:00Z"),
    addresses: [ { label: "home", city: "Shymkent", street: "Tauke Khan Ave 5", zip: "160000" } ],
    cart: [] },
  { _id: C(6), schemaVersion: 1, name: "Alikhan Nurlanov", email: "alikhan.nurlanov@example.com", phone: "+77015550106", createdAt: ISODate("2026-08-15T19:55:00Z"),
    addresses: [ { label: "home", city: "Astana", street: "Syganak St 10, apt 91", zip: "010000" } ],
    cart: [] }
])

// ---------- orders ----------
// takes customer, address, title and price from the db and copies them into the order
var steps = ["new", "paid", "packed", "shipped", "delivered"]
var addOrder = (n, customerId, books, status, date) => {
  var c = db.customers.findOne({ _id: customerId })
  var items = books.map(([bookId, qty]) => {
    var b = db.books.findOne({ _id: bookId })
    return { bookId: b._id, title: b.title, price: b.price, qty: qty }
  })
  var path = status === "cancelled" ? ["new", "cancelled"] : steps.slice(0, steps.indexOf(status) + 1)
  var start = new Date(date)
  db.orders.insertOne({
    _id: ObjectId("66f1a0b2c3d4e5f6a7b8d1" + String(n).padStart(2, "0")),
    schemaVersion: 1,
    orderNumber: "KB-2026-" + String(n).padStart(6, "0"),
    customer: { _id: c._id, name: c.name, phone: c.phone },
    items: items,
    total: items.reduce((sum, i) => sum + i.price * i.qty, 0),
    shippingAddress: { city: c.addresses[0].city, street: c.addresses[0].street, zip: c.addresses[0].zip },
    status: status,
    // one step every 12 hours is enough for test data
    statusHistory: path.map((s, i) => ({ status: s, at: new Date(start.getTime() + i * 12 * 3600 * 1000) })),
    createdAt: start
  })
}
addOrder(1, C(1), [[B(1), 1], [B(4), 2]], "delivered", "2026-10-05T10:12:00Z")
addOrder(2, C(2), [[B(1), 1]], "delivered", "2026-10-09T18:30:00Z")
addOrder(3, C(3), [[B(1), 1], [B(6), 1]], "delivered", "2026-10-21T07:45:00Z")
addOrder(4, C(4), [[B(1), 2], [B(3), 1]], "delivered", "2026-11-03T16:20:00Z")
addOrder(5, C(5), [[B(1), 1], [B(2), 1]], "delivered", "2026-11-11T12:00:00Z")
addOrder(6, C(6), [[B(1), 1], [B(7), 1]], "delivered", "2026-11-19T20:05:00Z")
addOrder(7, C(1), [[B(3), 1], [B(5), 1]], "delivered", "2026-12-01T09:10:00Z")
addOrder(8, C(2), [[B(8), 1]], "cancelled", "2026-12-04T13:25:00Z")
addOrder(9, C(4), [[B(4), 3]], "delivered", "2026-12-10T15:00:00Z")
addOrder(10, C(6), [[B(3), 2], [B(6), 1]], "shipped", "2026-12-22T17:35:00Z")
addOrder(11, C(1), [[B(2), 1]], "paid", "2026-12-26T11:50:00Z")

// soldCount from the orders (same code can fix the counter if it drifts)
db.orders.aggregate([
  { $match: { status: { $ne: "cancelled" } } },
  { $unwind: "$items" },
  { $group: { _id: "$items.bookId", sold: { $sum: "$items.qty" } } }
]).forEach(r => db.books.updateOne({ _id: r._id }, { $set: { soldCount: r.sold } }))

// ---------- reviews ----------
// saves the full review, then updates the rating and last 5 reviews in the book
var addReview = (n, bookId, customerId, rating, text, date) => {
  var c = db.customers.findOne({ _id: customerId })
  var r = {
    _id: ObjectId("66f1a0b2c3d4e5f6a7b8e1" + String(n).padStart(2, "0")),
    schemaVersion: 1, bookId: bookId, customer: { _id: c._id, name: c.name },
    rating: rating, text: text, createdAt: new Date(date)
  }
  db.reviews.insertOne(r)
  db.books.updateOne({ _id: bookId }, {
    $inc: { ratingSum: rating, ratingCount: 1 },
    $push: { recentReviews: {
      $each: [{ _id: r._id, customerName: c.name, rating: rating, text: text, createdAt: r.createdAt }],
      $slice: -5
    } }
  })
}
addReview(1, B(1), C(1), 5, "Very funny, read it in two evenings.", "2026-10-12T19:00:00Z")
addReview(2, B(1), C(2), 4, "Great dialogues, slow start.", "2026-10-17T21:10:00Z")
addReview(3, B(6), C(3), 5, "I come back to it every few years.", "2026-10-29T08:15:00Z")
addReview(4, B(1), C(3), 5, "Aziraphale and Crowley are the best duo.", "2026-10-30T10:40:00Z")
addReview(5, B(1), C(4), 3, "Good, but some jokes are hard to get.", "2026-11-10T14:25:00Z")
addReview(6, B(3), C(4), 5, "Perfect first fantasy book for my son.", "2026-11-12T09:05:00Z")
addReview(7, B(1), C(5), 5, "Bought it after the series, the book is better.", "2026-11-20T16:50:00Z")
addReview(8, B(1), C(6), 4, "Nice paper and cover, fun story.", "2026-11-27T18:30:00Z")
addReview(9, B(7), C(6), 5, "Hard to read but explains replication really well.", "2026-12-02T20:20:00Z")
addReview(10, B(4), C(4), 4, "Scary how modern it feels.", "2026-12-16T12:00:00Z")

// check: 12 authors, 11 books, 6 customers, 11 orders, 10 reviews
print("authors " + db.authors.countDocuments() + ", books " + db.books.countDocuments() + ", customers " + db.customers.countDocuments() + ", orders " + db.orders.countDocuments() + ", reviews " + db.reviews.countDocuments())
