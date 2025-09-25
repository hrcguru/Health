import React, { useEffect, useState } from "react";
import axios from "axios";
import { Bar, Pie, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
} from "chart.js";
import ChartDataLabels from "chartjs-plugin-datalabels";

// Register Chart.js components and plugin
ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  PointElement,
  LineElement,
  ChartDataLabels
);

const AnalyticsDashboard = () => {
  const [patientsPerCondition, setPatientsPerCondition] = useState([]);
  const [mostPrescribed, setMostPrescribed] = useState([]);
  const [avgAgePerDept, setAvgAgePerDept] = useState([]);
  const [visitsPerMonth, setVisitsPerMonth] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [conditionRes, medsRes, ageDeptRes, visitsRes] = await Promise.all([
          axios.get(
            "http://localhost:4000/api/v1/patient/analytics/patients-per-condition"
          ),
          axios.get(
            "http://localhost:4000/api/v1/patient/analytics/most-prescribed-medications"
          ),
          axios.get(
            "http://localhost:4000/api/v1/patient/analytics/average-age-per-department"
          ),
          axios.get(
            "http://localhost:4000/api/v1/patient/analytics/visits-per-month"
          ),
        ]);

        setPatientsPerCondition(conditionRes?.data?.result || []);
        setMostPrescribed(medsRes?.data?.result || []);
        setAvgAgePerDept(ageDeptRes?.data?.result || []);
        setVisitsPerMonth(visitsRes?.data?.result || []);
        setError(null);
      } catch (err) {
        console.error("Failed to fetch analytics data", err);
        setError("Failed to fetch analytics data. Please try again later.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Default options for most charts
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" },
      title: { display: false },
    },
  };

  // Options specifically for the Average Age per Department bar chart (with data labels)
  const avgAgePerDeptOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: "top" },
      datalabels: {
        anchor: "end",
        align: "end",
        color: "#000",
        font: {
          weight: "bold",
        },
        formatter: (value) => value.toFixed(1), // Show 1 decimal place
      },
    },
    scales: {
      y: {
        beginAtZero: true,
      },
    },
  };

  const patientsConditionData = {
    labels: patientsPerCondition.map((item, index) =>
      item._id || `Condition ${index + 1}`
    ),
    datasets: [
      {
        label: "Patients per Condition",
        data: patientsPerCondition.map((item) => item.count ?? 0),
        backgroundColor: "rgba(75,192,192,0.6)",
      },
    ],
  };

  const mostPrescribedData = {
    labels: mostPrescribed.map((item) => item._id),
    datasets: [
      {
        label: "Most Prescribed Medications",
        data: mostPrescribed.map((item) => item.count),
        backgroundColor: [
          "#FF6384",
          "#36A2EB",
          "#FFCE56",
          "#4BC0C0",
          "#9966FF",
          "#FF9F40",
          "#FF6384",
          "#36A2EB",
        ],
      },
    ],
  };

  const avgAgePerDeptData = {
    labels: avgAgePerDept.map((item) => item.department),
    datasets: [
      {
        label: "Average Age",
        data: avgAgePerDept.map((item) => item.averageAge),
        backgroundColor: "rgba(153,102,255,0.6)",
      },
    ],
  };

  const visitsPerMonthData = {
    labels: visitsPerMonth.map((item) => item._id),
    datasets: [
      {
        label: "Visits per Month",
        data: visitsPerMonth.map((item) => item.count),
        fill: false,
        borderColor: "rgba(255,99,132,1)",
        tension: 0.3,
      },
    ],
  };

  if (loading)
    return <p style={{ textAlign: "center" }}>Loading analytics data...</p>;
  if (error)
    return (
      <p style={{ textAlign: "center", color: "red" }}>{error}</p>
    );

  return (
    <section className="page inventory" style={dashboardStyle}>{/* Logo + Heading */}
      <img
        src="/logo.png"
        alt="logo"
        style={{ width: "120px", height: "auto", display: "block", margin: "0 auto" }}
      />

      <h1 style={{ color: "#2d40e5", textAlign: "center", fontSize: "2.5rem", margin: "20px 0" }}>
        Healthcare Analysis Dashboard
      </h1>

      <div style={gridStyle}>
        <div style={chartCardStyle}>
          <h3>Patients Per Condition</h3>
          <div style={chartContainer}>
            {patientsPerCondition.length > 0 ? (
              <Bar data={patientsConditionData} options={options} />
            ) : (
              <p>No data available</p>
            )}
          </div>
        </div>

        <div style={chartCardStyle}>
          <h3>Most Prescribed Medications</h3>
          <div style={chartContainer}>
            {mostPrescribed.length > 0 ? (
              <Pie data={mostPrescribedData} options={options} />
            ) : (
              <p>No data available</p>
            )}
          </div>
        </div>

        <div style={chartCardStyle}>
          <h3>Average Age per Department</h3>
          <div style={chartContainer}>
            {avgAgePerDept.length > 0 ? (
              <Bar data={avgAgePerDeptData} options={avgAgePerDeptOptions} />
            ) : (
              <p>No data available</p>
            )}
          </div>
        </div>

        <div style={chartCardStyle}>
          <h3>Monthly Visit Frequency</h3>
          <div style={chartContainer}>
            {visitsPerMonth.length > 0 ? (
              <Line data={visitsPerMonthData} options={options} />
            ) : (
              <p>No data available</p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};

const dashboardStyle = {
  padding: "20px",
  backgroundColor: "#f9f9f9",
  minHeight: "100vh",
};

const gridStyle = {
  display: "grid",
  gridTemplateColumns: "repeat(auto-fit, minmax(400px, 1fr))",
  gap: "20px",
};

const chartCardStyle = {
  backgroundColor: "#fff",
  padding: "20px",
  borderRadius: "12px",
  boxShadow: "0 2px 10px rgba(0, 0, 0, 0.1)",
  textAlign: "center",
};

const chartContainer = {
  width: "100%",
  height: "300px",
  position: "relative",
};

export default AnalyticsDashboard;
