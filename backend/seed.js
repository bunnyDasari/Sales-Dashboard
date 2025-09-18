require('dotenv').config()
const mongoose = require("mongoose");
const { faker } = require("@faker-js/faker");
const { Customer, Product, Sale } = require("./models");

mongoose.connect(process.env.MOGO_URL).then(() => console.log("MongoDB connected"))
    .catch(err => console.error(err));

const seed = async () => {
    try {
        await Customer.deleteMany({});
        await Product.deleteMany({});
        await Sale.deleteMany({});
        console.log("Cleared old data");

        const customers = [];
        for (let i = 0; i < 20; i++) {
            customers.push({
                name: faker.person.fullName(),
                region: faker.location.country(),
                type: faker.helpers.arrayElement(["Individual", "Business"]),
            });
        }
        const savedCustomers = await Customer.insertMany(customers);
        console.log("Inserted customers");

        const products = [];
        for (let i = 0; i < 10; i++) {
            products.push({
                name: faker.commerce.productName(),
                category: faker.commerce.department(),
                price: faker.number.float({ min: 50, max: 1000, precision: 0.01 }),
            });
        }
        const savedProducts = await Product.insertMany(products);
        console.log("Inserted products");

        const sales = [];
        for (let i = 0; i < 100; i++) {
            const product = faker.helpers.arrayElement(savedProducts);
            const customer = faker.helpers.arrayElement(savedCustomers);
            const quantity = faker.number.int({ min: 1, max: 5 });
            const totalRevenue = quantity * product.price;

            sales.push({
                customerId: customer._id,
                productId: product._id,
                quantity,
                totalRevenue,
                reportDate: faker.date.between({ from: "2022-01-01", to: "2025-12-31" }),
            });
        }
        await Sale.insertMany(sales);
        console.log("Inserted sales");

        console.log("sent seeded data to Database");
        mongoose.connection.close();
    } catch (err) {
        console.error(err);
        mongoose.connection.close();
    }
};

seed();
