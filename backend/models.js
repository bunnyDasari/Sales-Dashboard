const mongoose = require("mongoose");


const CustomerSchema = new mongoose.Schema({
    name: { type: String, required: true },
    region: String,
    type: String,
});


const ProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    category: String,
    price: { type: Number, required: true },
});


const SaleSchema = new mongoose.Schema({
    customerId: { type: mongoose.Schema.Types.ObjectId, ref: "Customer", required: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true },
    totalRevenue: { type: Number, required: true },
    reportDate: { type: Date, required: true },
});

const Customer = mongoose.models.Customer || mongoose.model("Customer", CustomerSchema);
const Product = mongoose.models.Product || mongoose.model("Product", ProductSchema);
const Sale = mongoose.models.Sale || mongoose.model("Sale", SaleSchema);

module.exports = { Customer, Product, Sale };
