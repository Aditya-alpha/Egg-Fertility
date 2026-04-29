import { useEffect, useState } from "react";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
  Legend
);

export default function Home() {

  const [today, setToday] = useState({ fertile: 0, infertile: 0, total: 0 });

  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );

  const [dateData, setDateData] = useState({ fertile: 0, infertile: 0, total: 0 });

  const [fromDate, setFromDate] = useState("");
  const [chartData, setChartData] = useState({});

  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: "top",
        labels: {
          color: "#000", // legend text visible
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: "#000",
        },
      },
      y: {
        ticks: {
          color: "#000",
        },
      },
    },
  };

  // ✅ Fetch TODAY
  const fetchToday = async () => {
    const res = await fetch("https://egg-fertility.onrender.com/today");
    const data = await res.json();
    setToday(data);
  };

  // ✅ Fetch specific date
  const fetchByDate = async () => {
    const res = await fetch(
      `https://egg-fertility.onrender.com/bydate?date=${selectedDate}`
    );
    const data = await res.json();
    setDateData(data);
  };

  // ✅ Fetch range graph
  const fetchRange = async () => {
    if (!fromDate) return;

    const res = await fetch(
      `https://egg-fertility.onrender.com/range?from=${fromDate}`
    );
    const data = await res.json();

    setChartData({
      labels: data.labels,
      datasets: [
        {
          label: "Fertile",
          data: data.fertileArr,
          borderColor: "green",
          backgroundColor: "green",
          borderWidth: 2,
          tension: 0.3,
        },
        {
          label: "Infertile",
          data: data.infertileArr,
          borderColor: "red",
          backgroundColor: "red",
          borderWidth: 2,
          tension: 0.3,
        },
        {
          label: "Total",
          data: data.totalArr,
          borderColor: "blue",
          backgroundColor: "blue",
          borderWidth: 2,
          tension: 0.3,
        },
      ],
    });
  };

  useEffect(() => {
    fetchToday();
    fetchByDate();

    const interval = setInterval(fetchToday, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    fetchByDate();
  }, [selectedDate]);

  useEffect(() => {
    fetchRange();
  }, [fromDate]);

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      <h1 className="text-3xl font-bold text-center mb-6">
        Egg Monitoring Dashboard
      </h1>

      {/* 🔹 TODAY */}
      <div className="bg-white p-6 rounded-2xl shadow mb-6 text-center">
        <h2 className="text-xl font-semibold mb-4">Today's Data</h2>

        <p>Fertile: {today.fertile}</p>
        <p>Infertile: {today.infertile}</p>
        <p className="font-bold text-lg">Total: {today.total}</p>
      </div>

      {/* 🔹 SPECIFIC DATE */}
      <div className="bg-white p-6 rounded-2xl shadow mb-6">
        <h2 className="text-xl font-semibold mb-4">Select Date</h2>

        <input
          type="date"
          value={selectedDate}
          className="border p-2 rounded mb-4"
          onChange={(e) => setSelectedDate(e.target.value)}
        />

        <p>Fertile: {dateData.fertile}</p>
        <p>Infertile: {dateData.infertile}</p>
        <p className="font-bold">Total: {dateData.total}</p>
      </div>

      {/* 🔹 RANGE GRAPH */}
      <div className="bg-white p-6 rounded-2xl shadow">
        <h2 className="text-xl font-semibold mb-4">
          From Date → Today (Graph)
        </h2>

        <input
          type="date"
          className="border p-2 rounded mb-4"
          onChange={(e) => setFromDate(e.target.value)}
        />

        {chartData?.datasets && <Line data={chartData} options={options} />}
      </div>
    </div>
  );
}