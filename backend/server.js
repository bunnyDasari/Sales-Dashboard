require('dotenv').config()
const express = require("express");
const mongoose = require("mongoose");
const cors = require('cors')
const { Sale } = require("./models");

const app = express();
app.use(express.json());
app.use(cors("*"))

mongoose
    .connect(process.env.MOGO_URL)
    .then(() => console.log("DB is connected....."))
    .catch(err => console.error(err));

app.get("/", async (req, res) => {
    res.json({ msg: "hi there" });
});


app.get("/api/revenue", async (req, res) => {
    try {
        const { start, end } = req.query;
        const filter = {};
        if (start && end) {
            filter.reportDate = {
                $gte: new Date(start),
                $lte: new Date(end),
            };
        }

        const result = await Sale.aggregate([
            { $match: filter },
            { $group: { _id: null, total: { $sum: "$totalRevenue" } } },
        ]);

        res.json({ totalRevenue: result[0]?.total || 0 });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get("/api/top-products", async (req, res) => {
    try {
        const { start, end } = req.query;
        const filter = {};
        if (start && end) {
            filter.reportDate = {
                $gte: new Date(start),
                $lte: new Date(end),
            };
        }

        const result = await Sale.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: "$productId",
                    totalRevenue: { $sum: "$totalRevenue" },
                    totalQuantity: { $sum: "$quantity" },
                },
            },
            { $sort: { totalRevenue: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: "products",
                    localField: "_id",
                    foreignField: "_id",
                    as: "product",
                },
            },
            { $unwind: "$product" },
        ]);

        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get("/api/top-customers", async (req, res) => {
    try {
        const { start, end } = req.query;
        const filter = {};
        if (start && end) {
            filter.reportDate = {
                $gte: new Date(start),
                $lte: new Date(end),
            };
        }

        const result = await Sale.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: "$customerId",
                    totalRevenue: { $sum: "$totalRevenue" },
                },
            },
            { $sort: { totalRevenue: -1 } },
            { $limit: 5 },
            {
                $lookup: {
                    from: "customers",
                    localField: "_id",
                    foreignField: "_id",
                    as: "customer",
                },
            },
            { $unwind: "$customer" },
        ]);

        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});


app.listen(3001, () => {
    console.log("Server started at port 3001");
});
