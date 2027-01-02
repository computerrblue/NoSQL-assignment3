// Loads authors with insertMany, the other four collections go through mongoimport
// Run from the project folder: mongosh "$MONGODB_URI" --file data/load_authors.js

const fs = require("fs")
const shop = db.getSiblingDB("bookstore")

// EJSON turns {"$oid": ...} into a real ObjectId, JSON.parse would leave it as an object
const authors = EJSON.parse(fs.readFileSync("data/authors.json", "utf8"))
const result = shop.authors.insertMany(authors)
print("authors inserted: " + Object.keys(result.insertedIds).length)
