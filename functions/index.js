const functions = require("firebase-functions/v1");
const cors = require("cors")({ origin: true });
const { initializeApp } = require("firebase-admin/app");
const { getDatabase } = require("firebase-admin/database");

initializeApp();

const database = getDatabase().ref("/items");

exports.helloWorld = functions.https.onRequest((request, response) => {
  response.send("Hello from a Severless Database!");
});

const getItemsFromDatabase = res => {
  return database
    .once("value")
    .then(snapshot => {
      const items = [];
      snapshot.forEach(item => {
        items.push({
          id: item.key,
          item: item.val().item
        });
      });
      res.status(200).json(items);
    })
    .catch(error => {
      res.status(500).json({
        message: `Something went wrong. ${error}`
      });
    });
};

exports.addItem = functions.https.onRequest((req, res) => {
  return cors(req, res, () => {
    if (req.method !== "POST") {
      return res.status(500).json({
        message: "Not allowed"
      });
    }
    const item = req.body.item;
    return database
      .push({ item })
      .then(() => getItemsFromDatabase(res));
  });
});

exports.getItems = functions.https.onRequest((req, res) => {
  return cors(req, res, () => {
    if (req.method !== "GET") {
      return res.status(500).json({
        message: "Not allowed"
      });
    }
    getItemsFromDatabase(res);
  });
});

exports.deleteItem = functions.https.onRequest((req, res) => {
  return cors(req, res, () => {
    if (req.method !== "DELETE") {
      return res.status(500).json({
        message: "Not allowed"
      });
    }
    const id = req.query.id;
    return database
      .child(id)
      .remove()
      .then(() => getItemsFromDatabase(res));
  });
});
