// Makes test data for the bookstore: node data/generate.js
// Writes authors, books, customers, orders and reviews as Extended JSON into data/
// The random numbers start from a fixed seed, so every run gives the same files

const fs = require("fs")
const path = require("path")

const AUTHORS = 80
const BOOKS = 180
const CUSTOMERS = 250
const ORDERS = 800
const START = Date.parse("2026-01-10T00:00:00Z")
const END = Date.parse("2026-12-30T00:00:00Z")
const HOUR = 3600 * 1000
const DAY = 24 * HOUR

// ---------- random helpers ----------
let seed = 2536
function random() { // mulberry32, Math.random() can't take a seed
  seed = (seed + 0x6D2B79F5) | 0
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}
const int = (min, max) => min + Math.floor(random() * (max - min + 1))
const chance = p => random() < p
const pick = list => list[int(0, list.length - 1)]

// weights [5, 3, 1] mean the first index comes up 5 times out of 9
function pickWeighted(weights) {
  let r = random() * weights.reduce((a, b) => a + b, 0)
  for (let i = 0; i < weights.length; i++) {
    r -= weights[i]
    if (r < 0) return i
  }
  return weights.length - 1
}

// place number k gets weight 1/k^power: a few leaders and a long tail
// bigger power = the leaders are further ahead
function popularity(count, power) {
  const places = Array.from({ length: count }, (_, i) => i + 1)
  for (let i = count - 1; i > 0; i--) {
    const j = int(0, i)
    ;[places[i], places[j]] = [places[j], places[i]]
  }
  return places.map(place => 1 / Math.pow(place, power))
}

// same ids as in Assignment 3: a = author, b = book, c = customer, d = order, e = review
const id = (letter, n) => ({ $oid: "66f1a0b2c3d4e5f6a7b8" + letter + (100 + n) })
const date = ms => ({ $date: new Date(ms).toISOString() })
const ms = d => Date.parse(d.$date)

// ---------- authors ----------
const A3_AUTHORS = [
  ["Neil Gaiman", "United Kingdom", 1960, "English writer of novels, comics and short stories."],
  ["Terry Pratchett", "United Kingdom", 1948, "English author, best known for the Discworld series of 41 novels."],
  ["J. R. R. Tolkien", "United Kingdom", 1892, "English writer and professor, author of The Hobbit and The Lord of the Rings."],
  ["George Orwell", "United Kingdom", 1903, "English novelist and journalist."],
  ["Fyodor Dostoevsky", "Russia", 1821, "Russian novelist."],
  ["Mikhail Bulgakov", "Russia", 1891, "Russian writer and playwright."],
  ["Martin Kleppmann", "Germany", null, "Researcher in distributed systems."],
  ["Andrew Hunt", "United States", null, "Programmer and co-founder of the Pragmatic Bookshelf."],
  ["David Thomas", "United Kingdom", null, "Programmer and co-founder of the Pragmatic Bookshelf."],
  ["Jean-Paul Sartre", "France", 1905, "French philosopher and writer, one of the main figures of existentialism."],
  ["Albert Camus", "France", 1913, "French writer and philosopher born in Algeria, Nobel Prize in Literature 1957."],
  ["Franz Kafka", "Czech Republic", 1883, "Writer from Prague who wrote in German."]
]
// the rest are made up
const AUTHOR_FIRST = ["Nora", "Elias", "Marta", "Oskar", "Helen", "Victor", "Saule", "Askar", "Irina", "Pavel", "Clara", "Hugo", "Zhanna", "Marat", "Edith", "Simon", "Lena", "Felix", "Gulnara", "Peter"]
const AUTHOR_LAST = ["Wexford", "Lindqvist", "Sarbasov", "Harlow", "Morozova", "Petrenko", "Castellan", "Ospanova", "Whitlock", "Brandt", "Duval", "Kenzhebaev", "Ashdown", "Novak", "Tulegenov", "Merrick", "Solberg", "Zhaksybekova", "Calloway", "Reyes"]
const COUNTRIES = ["Kazakhstan", "Russia", "United Kingdom", "United States", "Germany", "France", "Poland", "Sweden"]
const TOPICS = ["fantasy", "classics", "humor", "programming", "history", "children", "other"]
const TOPIC_WEIGHTS = [24, 20, 9, 14, 13, 14, 6]

const authors = A3_AUTHORS.map(([name, country, birthYear, bio], i) => {
  const author = { _id: id("a", i + 1), schemaVersion: 1, name, country }
  if (birthYear) author.birthYear = birthYear
  author.bio = bio
  return author
})
const topicOf = {} // what a made-up author writes about
const authorNames = new Set(authors.map(a => a.name))
while (authors.length < AUTHORS) {
  const name = pick(AUTHOR_FIRST) + " " + pick(AUTHOR_LAST)
  if (authorNames.has(name)) continue
  authorNames.add(name)
  const author = { _id: id("a", authors.length + 1), schemaVersion: 1, name }
  const topic = TOPICS[pickWeighted(TOPIC_WEIGHTS)]
  topicOf[name] = topic
  // country, birthYear and bio are optional in the model
  if (chance(0.9)) author.country = pick(COUNTRIES)
  if (chance(0.75)) author.birthYear = int(1925, 1995)
  if (chance(0.7)) author.bio = "Writes " + (topic === "other" ? "non-fiction" : topic + " books") + ", " + int(2, 15) + " titles published."
  authors.push(author)
}

// ---------- books ----------
const A3_BOOKS = [
  ["Good Omens", "9780060853983", [1, 2], ["fantasy", "humor"], 5400, 2006, 412, "An angel and a demon team up to stop the end of the world."],
  ["Norse Mythology", "9780393356182", [1], ["fantasy"], 6200, 2018, 301, "The old northern myths retold as one story."],
  ["The Hobbit", "9780547928227", [3], ["fantasy", "classics"], 5900, 2012, 300, "Bilbo Baggins leaves his quiet home for a dragon's treasure."],
  ["1984", "9780451524935", [4], ["classics"], 3200, 1961, 328, "A man rebels against a state that watches everyone."],
  ["Crime and Punishment", "9780143058144", [5], ["classics"], 4800, 2002, 671, "A poor student commits a murder and cannot live with it."],
  ["The Master and Margarita", "9780141180144", [6], ["classics", "fantasy"], 5100, 1997, 412, "The devil visits Moscow in the 1930s."],
  ["Designing Data-Intensive Applications", "9781449373320", [7], ["programming"], 24500, 2017, 616, "How modern data systems store and process data."],
  ["The Pragmatic Programmer", "9780135957059", [8, 9], ["programming"], 21900, 2019, 352, "Practical advice for software developers."],
  ["Nausea", "9780811220309", [10], ["classics"], 6900, 2013, 192, "A historian in a small French town starts to feel sick of existence itself."],
  ["The Stranger", "9780679720201", [11], ["classics"], 5700, 1989, 144, "A man who shows no feelings kills a stranger and is put on trial."],
  ["The Trial", "9780805209990", [12], ["classics"], 6400, 1999, 304, "A bank clerk is arrested and never learns what he is accused of."]
]
// title = first part + second part, price range in tenge, one line about the book
const SHELF = {
  fantasy: [["The Last", "Shadow of the", "Daughters of the", "Song of the", "The Hidden"], ["Ember Throne", "Iron Steppe", "Moon Gate", "Glass River", "Storm Keeper", "Silver Wolf"], 4500, 9500, "A young hero has to save a world that is falling apart."],
  classics: [["A House in", "Letters from", "The Winter of", "An Evening in"], ["Old Verny", "Saint Anne", "the Grey Province", "Three Poplars", "Marlow Street"], 2800, 6500, "A family story about pride, money and love."],
  humor: [["How Not to", "My Uncle Tried to", "A Short Guide to", "Why I Stopped Trying to"], ["Buy a Horse", "Fix the Roof", "Cook for Guests", "Talk to Neighbours", "Win an Argument"], 3000, 6000, "Funny short stories from everyday life."],
  programming: [["Practical", "Learning", "Inside", "Clean"], ["Document Databases", "Graph Algorithms", "JavaScript Services", "Network Security", "Test Automation", "Python Pipelines"], 12000, 28000, "A hands-on book with examples and exercises."],
  history: [["A History of", "The Rise of", "Everyday Life in", "The Forgotten Roads of"], ["the Silk Road", "the Golden Horde", "Medieval Cities", "the Great Steppe", "the Ottoman Court"], 5000, 13000, "Based on archives, letters and maps."],
  children: [["The Brave Little", "Goodnight,", "Where Is the", "The Adventures of the"], ["Camel", "Snow Leopard", "Hedgehog", "Red Tractor", "Sleepy Bear", "Paper Boat"], 2000, 5500, "A picture book for bedtime reading."],
  other: [["The Art of", "Notes on", "Simple"], ["Home Cooking", "Slow Travel", "Better Sleep", "Indoor Plants"], 3500, 9000, "Advice that is easy to try at home."]
}

const authorCopy = a => ({ _id: a._id, name: a.name })
const books = A3_BOOKS.map(([title, isbn, authorNumbers, categories, price, year, pages, description], i) => ({
  _id: id("b", i + 1), schemaVersion: 1, isbn, title,
  authors: authorNumbers.map(n => authorCopy(authors[n - 1])),
  categories, price, stock: int(5, 60), soldCount: 0, year, pages, language: "en", description,
  ratingSum: 0, ratingCount: 0, recentReviews: []
}))

const newAuthors = authors.slice(A3_AUTHORS.length)
const authorWeights = popularity(newAuthors.length, 0.8)
const titles = new Set(books.map(b => b.title))
while (books.length < BOOKS) {
  const main = newAuthors[pickWeighted(authorWeights)]
  const topic = topicOf[main.name]
  const [starts, ends, minPrice, maxPrice, about] = SHELF[topic]
  let title = pick(starts) + " " + pick(ends)
  if (titles.has(title)) title += ", Volume " + int(2, 4)
  if (titles.has(title)) continue
  titles.add(title)

  const bookAuthors = [main]
  if (chance(0.15)) {
    const second = pick(newAuthors)
    if (second !== main) bookAuthors.push(second)
  }
  const categories = [topic]
  if (chance(0.2)) {
    const extra = pick(["humor", "children", "history", "classics"])
    if (extra !== topic) categories.push(extra)
  }

  const book = {
    _id: id("b", books.length + 1), schemaVersion: 1,
    isbn: "97999" + String(10000000 + books.length * 37), // not a real ISBN range
    title, authors: bookAuthors.map(authorCopy), categories,
    price: Math.round(int(minPrice, maxPrice) / 100) * 100,
    stock: chance(0.06) ? 0 : int(1, 80), soldCount: 0
  }
  // optional fields, some books don't have them
  if (chance(0.95)) book.year = int(1995, 2026)
  if (chance(0.9)) book.pages = topic === "children" ? int(16, 64) : int(120, 720)
  if (chance(0.95)) book.language = ["en", "ru", "kk"][pickWeighted([60, 28, 12])]
  if (chance(0.85)) book.description = about
  Object.assign(book, { ratingSum: 0, ratingCount: 0, recentReviews: [] })
  books.push(book)
}

// ---------- customers ----------
const A3_CUSTOMERS = [
  ["Aruzhan Bekova", "2026-02-11T09:20:00Z", [["home", "Astana", "Kabanbay Batyr Ave 42, apt 17", "010000"], ["work", "Astana", "Mangilik El Ave 55", "010000"]]],
  ["Daniyar Omarov", "2026-03-02T14:05:00Z", [["home", "Almaty", "Abay Ave 120, apt 8", "050000"]]],
  ["Madina Serikova", "2026-04-19T17:40:00Z", [["home", "Karaganda", "Bukhar Zhyrau Ave 33", "100000"]]],
  ["Timur Akhmetov", "2026-05-07T11:15:00Z", [["home", "Astana", "Turan Ave 19, apt 64", "010000"]]],
  ["Dana Iskakova", "2026-06-23T08:30:00Z", [["home", "Shymkent", "Tauke Khan Ave 5", "160000"]]],
  ["Alikhan Nurlanov", "2026-08-15T19:55:00Z", [["home", "Astana", "Syganak St 10, apt 91", "010000"]]]
]
const FEMALE = ["Aigerim", "Dana", "Madina", "Kamila", "Aliya", "Zarina", "Asel", "Tomiris", "Amina", "Inkar", "Anna", "Diana"]
const MALE = ["Nursultan", "Arman", "Yerlan", "Ruslan", "Sanzhar", "Dias", "Adil", "Miras", "Bekzat", "Ivan", "Maksat", "Olzhas"]
const SURNAMES = ["Akhmetov", "Omarov", "Serikov", "Iskakov", "Nurlanov", "Zhumabekov", "Kaliyev", "Sadykov", "Abenov", "Mukhanov", "Tleubayev", "Kim", "Ivanov", "Baimukhanov", "Ermekov", "Suleimenov"]
const CITIES = [["Almaty", "050000"], ["Astana", "010000"], ["Shymkent", "160000"], ["Karaganda", "100000"], ["Aktobe", "030000"], ["Pavlodar", "140000"], ["Atyrau", "060000"]]
const CITY_WEIGHTS = [38, 30, 11, 9, 5, 4, 3]
const STREETS = ["Abay Ave", "Satpayev St", "Dostyk Ave", "Kenesary St", "Respublika Ave", "Auezov St", "Zhibek Zholy Ave", "Tole Bi St", "Gagarin St"]

const addressOf = ([label, city, street, zip]) => ({ label, city, street, zip })
const customers = A3_CUSTOMERS.map(([name, createdAt, addresses], i) => ({
  _id: id("c", i + 1), schemaVersion: 1, name,
  email: name.toLowerCase().replace(" ", ".") + "@example.com",
  phone: "+7701555" + String(101 + i).padStart(4, "0"),
  createdAt: date(Date.parse(createdAt)), addresses: addresses.map(addressOf), cart: []
}))
while (customers.length < CUSTOMERS) {
  const n = customers.length + 1
  const female = chance(0.55)
  let surname = pick(SURNAMES)
  if (female && surname !== "Kim") surname += "a"
  const name = pick(female ? FEMALE : MALE) + " " + surname
  const [city, zip] = CITIES[pickWeighted(CITY_WEIGHTS)]
  const labels = [["home"], ["home", "work"], ["home", "work", "other"], []][pickWeighted([70, 20, 6, 4])]
  customers.push({
    _id: id("c", n), schemaVersion: 1, name,
    email: name.toLowerCase().replace(" ", ".") + n + "@example.com", // n keeps emails unique
    phone: "+7701555" + String(1000 + n),
    createdAt: date(START - 60 * DAY + Math.floor(random() * (END - START + 40 * DAY))),
    addresses: labels.map(label => addressOf([label, city, pick(STREETS) + " " + int(1, 150) + (label === "home" ? ", apt " + int(1, 120) : ""), zip])),
    cart: []
  })
}

// ---------- orders ----------
const bookWeights = popularity(BOOKS, 0.9)
const customerWeights = popularity(CUSTOMERS, 0.5) // softer than for books, nobody makes 100 orders a year
const STEPS = ["new", "paid", "packed", "shipped", "delivered"]

// every fourth book was cheaper before some day of the year, old orders keep the old price
const oldPrices = books.map(b => chance(0.25)
  ? { until: START + int(60, 300) * DAY, price: Math.round(b.price * 0.88 / 100) * 100 }
  : null)

// more orders towards the end of the year, most of them in the evening (UTC+5)
const HOURS = [1, 1, 1, 1, 1, 1, 2, 3, 4, 5, 6, 6, 7, 7, 7, 7, 8, 10, 13, 15, 16, 13, 8, 3]
function orderDate() {
  const share = Math.pow(random(), 0.7)
  const day = Math.floor((START + share * (END - START)) / DAY) * DAY
  return day + pickWeighted(HOURS) * HOUR - 5 * HOUR + int(0, 3599) * 1000
}

const dates = []
while (dates.length < ORDERS) {
  const d = orderDate()
  if (d >= START && d < END) dates.push(d)
}
dates.sort((a, b) => a - b)

const orders = []
for (const createdAt of dates) {
  // only people who are already registered and have an address
  const weights = customerWeights.map((w, i) =>
    ms(customers[i].createdAt) < createdAt && customers[i].addresses.length > 0 ? w : 0)
  const customer = customers[pickWeighted(weights)]

  const size = 1 + pickWeighted([42, 27, 16, 8, 4, 2, 1])
  const chosen = new Set()
  while (chosen.size < size) chosen.add(pickWeighted(bookWeights))
  const items = [...chosen].map(i => {
    const old = oldPrices[i]
    const price = old && createdAt < old.until ? old.price : books[i].price
    return { bookId: books[i]._id, title: books[i].title, price, qty: 1 + pickWeighted([85, 11, 3, 1]) }
  })

  // the whole way takes 2-6 days, so only the newest orders are still moving
  let steps = STEPS
  if (chance(0.07)) steps = chance(0.5) ? ["new", "cancelled"] : ["new", "paid", "cancelled"]
  const statusHistory = []
  let at = createdAt
  for (const status of steps) {
    if (at >= END) break
    statusHistory.push({ status, at: date(at) })
    at += int(6, 36) * HOUR
  }

  const { city, street, zip } = pick(customer.addresses)
  orders.push({
    _id: id("d", orders.length + 1), schemaVersion: 1,
    orderNumber: "KB-2026-" + String(orders.length + 1).padStart(6, "0"),
    customer: { _id: customer._id, name: customer.name, phone: customer.phone },
    items, total: items.reduce((sum, i) => sum + i.price * i.qty, 0),
    shippingAddress: { city, street, zip },
    status: statusHistory[statusHistory.length - 1].status, statusHistory,
    createdAt: date(createdAt)
  })
}

// ---------- reviews ----------
const TEXTS = {
  5: ["Could not put it down.", "One of the best books I read this year.", "Bought a second copy as a gift.", "Exactly what I was looking for."],
  4: ["Good book, the ending is a bit rushed.", "Liked it, will read more from this author.", "Nice paper and cover, good story.", "Solid, but the first chapters are slow."],
  3: ["It was fine, nothing special.", "Expected more after all the recommendations.", "Good idea, average writing."],
  2: ["Too long for what it says.", "Stopped halfway."],
  1: ["Not for me at all.", "Pages were badly printed."]
}
const bookById = new Map(books.map(b => [b._id.$oid, b]))

// only people who received the book can review it, once per book
const reviews = []
const reviewed = new Set()
for (const order of orders) {
  if (order.status !== "delivered") continue
  const deliveredAt = ms(order.statusHistory[4].at)
  for (const item of order.items) {
    const key = order.customer._id.$oid + item.bookId.$oid
    const createdAt = deliveredAt + int(1, 30) * DAY + int(0, 12 * 60) * 60 * 1000
    if (reviewed.has(key) || createdAt >= END || !chance(0.22)) continue
    reviewed.add(key)
    const rating = 1 + pickWeighted([4, 6, 15, 33, 42])
    const review = { bookId: item.bookId, customer: { _id: order.customer._id, name: order.customer.name }, rating }
    if (chance(0.85)) review.text = pick(TEXTS[rating]) // text is optional
    review.createdAt = date(createdAt)
    reviews.push(review)
  }
}
reviews.sort((a, b) => ms(a.createdAt) - ms(b.createdAt))
reviews.forEach((r, i) => { reviews[i] = { _id: id("e", i + 1), schemaVersion: 1, ...r } })

// ---------- computed fields in books ----------
for (const order of orders) {
  if (order.status === "cancelled") continue
  for (const item of order.items) bookById.get(item.bookId.$oid).soldCount += item.qty
}
for (const r of reviews) {
  const book = bookById.get(r.bookId.$oid)
  book.ratingSum += r.rating
  book.ratingCount += 1
  const copy = { _id: r._id, customerName: r.customer.name, rating: r.rating }
  if (r.text) copy.text = r.text
  copy.createdAt = r.createdAt
  book.recentReviews = [...book.recentReviews, copy].slice(-5)
}

// ---------- carts: 1 customer out of 10 has something in it ----------
for (const customer of customers) {
  if (!chance(0.1)) continue
  const chosen = new Set()
  const size = int(1, 4)
  while (chosen.size < size) chosen.add(pickWeighted(bookWeights))
  customer.cart = [...chosen].map(i => ({ bookId: books[i]._id, qty: int(1, 2) }))
}

// ---------- files ----------
for (const [name, docs] of Object.entries({ authors, books, customers, orders, reviews })) {
  const text = "[\n" + docs.map(d => JSON.stringify(d)).join(",\n") + "\n]\n"
  fs.writeFileSync(path.join(__dirname, name + ".json"), text)
  console.log(name + ": " + docs.length)
}
