import { useEffect, useState } from "react";
import axios from "axios";
import "./index.css";
import { Bar, Line } from "react-chartjs-2";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    Title,
    Tooltip,
    Legend
} from "chart.js";

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    Title,
    Tooltip,
    Legend
);

function Dashboard() {
    const [revenue, setRevenue] = useState(0);
    const [topProducts, setTopProducts] = useState([]);
    const [topCustomers, setTopCustomers] = useState([]);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [server, setServer] = useState(true)
    const fetchData = async () => {
        try {
            let query = "";
            if (startDate && endDate) query = `?start=${startDate}&end=${endDate}`;

            const { data: revData } = await axios.get(`https://sales-dashboard-qf1q.onrender.com/api/revenue${query}`);
            if (revData) {
                setServer(!server)
            }
            setRevenue(revData.totalRevenue || 0);

            const { data: prodData } = await axios.get(`https://sales-dashboard-qf1q.onrender.com/api/top-products${query}`);
            setTopProducts(prodData);

            const { data: custData } = await axios.get(`https://sales-dashboard-qf1q.onrender.com/api/top-customers${query}`);
            setTopCustomers(custData);
        } catch (err) {
            console.error("Error fetching data", err);
            alert("Failed to load data. Please try again later.");
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const productLabels = topProducts.map(p => p.product?.name || "N/A");
    const productRevenue = topProducts.map(p => p.totalRevenue);

    const topProductsData = {
        labels: productLabels,
        datasets: [
            {
                label: "Revenue",
                data: productRevenue,
                backgroundColor: "rgba(54, 162, 235, 0.6)"
            }
        ]
    };

    const topProductsOptions = {
        plugins: { legend: { display: false } },
        responsive: true
    };


    const revenueTrendData = {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        datasets: [
            {
                label: "Revenue Trend",
                data: [12000, 15000, 14000, 17000, 16000, revenue],
                borderColor: "rgba(75, 192, 192, 1)",
                backgroundColor: "rgba(75, 192, 192, 0.2)",
                fill: true,
                tension: 0.4
            }
        ]
    };

    return (
        <div className="dashboard">
            <h1>Sales Dashboard</h1>

            <div className="filters">
                <label>
                    Start Date:
                    <input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
                </label>
                <label>
                    End Date:
                    <input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
                </label>
                <button onClick={fetchData}>Apply Filter</button>
            </div>

            {server && <p className="paraCa">Server is deployed on Render it takes 60 sec time to spin up please Wait</p>}
            <div className="card">
                <h2>Total Revenue</h2>
                <p>₹ {Math.round(revenue).toLocaleString()}</p>
            </div>


            <div className="card">
                <h2>Revenue Trend</h2>
                <Line data={revenueTrendData} options={{ responsive: true }} />
            </div>


            <div className="card">
                <h2>Top Products</h2>
                <Bar data={topProductsData} options={topProductsOptions} />
            </div>


            <div className="card">
                <h2>Top Customers</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Customer</th>
                            <th>Total Revenue</th>
                        </tr>
                    </thead>
                    <tbody>
                        {topCustomers.map((c, i) => (
                            <tr key={i}>
                                <td>{c.customer?.name || "N/A"}</td>
                                <td>₹ {Math.round(c.totalRevenue).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default Dashboard;
