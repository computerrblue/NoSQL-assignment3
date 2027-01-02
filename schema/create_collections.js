db.createCollection("reviews", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["bookId","schemaVersion","customer", "rating", "createdAt"],
    properties: {
      bookId: { bsonType: "objectId" },
      schemaVersion : {bsonType :"number"},
      customer :{bsonType: "object",
      required: ["_id", "name"],
      properties:{
        _id: {bsonType: "objectId"},
        name: {bsonType: "string"},
      }},
      rating: { bsonType: "number", minimum: 1, maximum: 5 },
      text : {bsonType:"string", maxLength:2000},
      createdAt: { bsonType: "date" }
    }
  }},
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
        name: {bsonType: "string", minLength:1, maxLength:200},
        country: {bsonType: "string"},
        bio: {bsonType:"string",maxLength:1000},
        birthYear: {bsonType:"number", minimum:1, maximum:2020},
      },
    },
  },
  validationLevel:"strict",
  validationAction:"error"
});


