db = db.getSiblingDB("bookstore")

db.createCollection("reviews", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["bookId", "schemaVersion", "customer", "rating", "createdAt"],
      properties: {
        bookId: { bsonType: "objectId" },
        schemaVersion: { bsonType: "number" },
        customer: {
          bsonType: "object",
          required: ["_id", "name"],
          properties: {
            _id: { bsonType: "objectId" },
            name: { bsonType: "string" }
          }
        },
        rating: { bsonType: "number", minimum: 1, maximum: 5 },
        text: { bsonType: "string", maxLength: 2000 },
        createdAt: { bsonType: "date" }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
})

db.createCollection("authors", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["schemaVersion", "name"],
      properties: {
        schemaVersion: { bsonType: "number" },
        name: { bsonType: "string", minLength: 1, maxLength: 200 },
        country: { bsonType: "string" },
        bio: { bsonType: "string", maxLength: 1000 },
        birthYear: { bsonType: "number", minimum: 1, maximum: 2020 }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
})

db.createCollection("customers", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["schemaVersion", "name", "email", "phone", "createdAt", "addresses", "cart"],
      properties: {
        schemaVersion: { bsonType: "number" },
        name: { bsonType: "string", minLength: 1, maxLength: 200 },
        email: { bsonType: "string", pattern: "^[^@ ]+@[^@ ]+$" },
        phone: { bsonType: "string", pattern: "^\\+7[0-9]{10}$" },
        createdAt: { bsonType: "date" },
        cart: {
          bsonType: "array",
          maxItems: 30,
          items: {
            bsonType: "object",
            required: ["bookId", "qty"],
            properties: {
              bookId: { bsonType: "objectId" },
              qty: { bsonType: "number", minimum: 1, maximum: 99 }
            }
          }
        },
        addresses: {
          bsonType: "array",
          maxItems: 5,
          items: {
            bsonType: "object",
            required: ["label", "city", "street", "zip"],
            properties: {
              label: { enum: ["home", "work", "other"] },
              city: { bsonType: "string" },
              street: { bsonType: "string" },
              zip: { bsonType: "string" }
            }
          }
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
})

db.createCollection("books", {
  validator: {
    $jsonSchema: {
      bsonType: "object",
      required: ["schemaVersion", "isbn", "title", "authors", "categories", "price", "stock",
        "soldCount", "ratingSum", "ratingCount", "recentReviews"],
      properties: {
        schemaVersion: { bsonType: "number" },
        isbn: { bsonType: "string", pattern: "^[0-9]{13}$" },
        title: { bsonType: "string", minLength: 1, maxLength: 300 },
        // copy of the author name, so the book page needs no $lookup
        authors: {
          bsonType: "array",
          minItems: 1,
          maxItems: 4,
          items: {
            bsonType: "object",
            required: ["_id", "name"],
            properties: {
              _id: { bsonType: "objectId" },
              name: { bsonType: "string" }
            }
          }
        },
        categories: {
          bsonType: "array",
          minItems: 1,
          maxItems: 3,
          items: { enum: ["fantasy", "classics", "humor", "programming", "history", "children", "other"] }
        },
        price: { bsonType: "number", minimum: 1 },
        stock: { bsonType: "number", minimum: 0 },
        soldCount: { bsonType: "number", minimum: 0 },
        ratingSum: { bsonType: "number", minimum: 0 },
        ratingCount: { bsonType: "number", minimum: 0 },
        year: { bsonType: "number", minimum: 1450, maximum: 2100 },
        pages: { bsonType: "number", minimum: 1 },
        language: { enum: ["kk", "ru", "en"] },
        description: { bsonType: "string", maxLength: 2000 },
        // only the last 5 reviews, all of them are in the reviews collection
        recentReviews: {
          bsonType: "array",
          maxItems: 5,
          items: {
            bsonType: "object",
            required: ["_id", "customerName", "rating", "createdAt"],
            properties: {
              _id: { bsonType: "objectId" },
              customerName: { bsonType: "string" },
              rating: { bsonType: "number", minimum: 1, maximum: 5 },
              text: { bsonType: "string", maxLength: 2000 },
              createdAt: { bsonType: "date" }
            }
          }
        }
      }
    }
  },
  validationLevel: "strict",
  validationAction: "error"
})
