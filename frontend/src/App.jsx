
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Units from "./pages/Units";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from "recharts";
import api from "./services/api";
import "./App.css";

import Maintenance from "./pages/Maintenance";
import Rent from "./pages/Rent";


function Login() {
  const [selectedRole, setSelectedRole] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email,
        password
      });

      const data = response.data;

      if (data.user.role !== selectedRole) {
        setError(
          `This account is not registered as a ${selectedRole}. Please select the correct login option.`
        );
        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.user.role);
      localStorage.setItem("user", JSON.stringify(data.user));

      window.location.href =
        selectedRole === "manager"
          ? "/dashboard"
          : "/contractor-dashboard";

    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        <div className="brand-icon">🏢</div>
        <h1>Property Manager</h1>
        <p className="subtitle">
          Property Rental & Maintenance System
        </p>

        {!selectedRole ? (
          <>
            <h2 className="login-choice-title">
              Welcome Back
            </h2>
            <p className="login-choice-subtitle">
              Select your account type to continue
            </p>

            <div className="login-role-options">

              <button
                className="login-role-card"
                onClick={() => setSelectedRole("manager")}
              >
                <span className="role-icon">👨‍💼</span>
                <strong>Manager Login</strong>
                <small>
                  Manage properties, tenants, rent and contractors
                </small>
                <span className="role-arrow">Continue →</span>
              </button>

              <button
                className="login-role-card"
                onClick={() => setSelectedRole("contractor")}
              >
                <span className="role-icon">🛠️</span>
                <strong>Contractor Login</strong>
                <small>
                  View assigned maintenance requests and update work
                </small>
                <span className="role-arrow">Continue →</span>
              </button>

            </div>
          </>
        ) : (
          <>
            <button
              className="login-back"
              onClick={() => {
                setSelectedRole("");
                setEmail("");
                setPassword("");
                setError("");
              }}
            >
              ← Change account type
            </button>

            <h2 className="login-choice-title">
              {selectedRole === "manager"
                ? "Manager Login"
                : "Contractor Login"}
            </h2>

            <p className="login-choice-subtitle">
              Sign in to your {selectedRole} account
            </p>

            <form onSubmit={handleLogin}>
              <label>Email address</label>
              <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <label>Password</label>
              <input
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {error && <p className="error">{error}</p>}

              <button type="submit" disabled={loading}>
                {loading ? "Signing in..." : "Sign in"}
              </button>
            </form>
          </>
        )}

        <p className="login-footer">
          Secure access for managers and contractors
        </p>

        <p className="login-company">
          BUSY INFOTECH
        </p>

      </div>
    </div>
  );
}


  return (
    <div className="login-page">
      <div className="login-card">
        <div className="brand-icon">🏢</div>
        <h1>Property Manager</h1>
        <p className="subtitle">Property Rental & Maintenance System</p>

        <form onSubmit={handleLogin}>
          <label>Email address</label>
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          {error && <p className="error">{error}</p>}
          <button type="submit">Sign in</button>
        </form>

        <p className="login-footer">
          Secure access for managers and contractors
        </p>
      </div>
    </div>
  );
}

function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await api.get("/dashboard");
        setData(response.data);
      } catch (err) {
        setError(
          err.response?.data?.message || "Unable to load dashboard"
        );
      }
    };

    fetchDashboard();
  }, []);

  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const formatWeek = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short"
    });

  if (error) return <div className="dashboard"><p className="error">{error}</p></div>;
  if (!data) return <div className="dashboard"><h2>Loading dashboard...</h2></div>;

  const cards = [
    {
      title: "Open Maintenance",
      value: data.summary.openMaintenanceRequests,
      icon: "🔧"
    },
    {
      title: "Overdue Rent Units",
      value: data.summary.overdueRentUnits,
      icon: "⚠️"
    },
    {
      title: "Resolved This Week",
      value: data.summary.resolvedThisWeek,
      icon: "✅"
    },
    {
      title: "Rent Collected This Month",
      value: `₹${Number(data.summary.rentCollectedThisMonth).toLocaleString("en-IN")}`,
      icon: "💰"
    }
  ];

  const weeklyData = data.resolvedPerWeek.map((item) => ({
    week: formatWeek(item.week_start),
    resolved: Number(item.total)
  }));

  const statusData = data.maintenanceByStatus.map((item) => ({
    status: item.status,
    total: Number(item.total)
  }));

  const contractorData = data.maintenanceByContractor.map((item) => ({
    contractor: item.contractor_name,
    total: Number(item.total)
  }));

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back, {user.name || "Manager"}!</p>
        </div>
        <button
  onClick={() => window.location.href = "/units"}
>
  Manage Units
</button>
<button onClick={() => window.location.href = "/maintenance"}>
  Maintenance
</button>
<button onClick={() => (window.location.href = "/rent")}>
  Rent Management
</button>
<button onClick={() => (window.location.href = "/units")}>
  Units Management
</button>
        <button
          className="logout-button"
          onClick={() => {
            localStorage.clear();
            window.location.href = "/";
          }}
        >
          Logout
        </button>
      </header>

      <h2 className="section-heading">Overview</h2>

      <div className="stats-grid">
        {cards.map((card) => (
          <div className="stat-card" key={card.title}>
            <div className="stat-icon">{card.icon}</div>
            <p>{card.title}</p>
            <h2>{card.value}</h2>
          </div>
        ))}
      </div>

      <div className="charts-grid">
        <div className="chart-card">
          <h3>Maintenance by Status</h3>
          {statusData.length === 0 ? (
            <p>No maintenance requests yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="total" fill="#3156b8" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card">
          <h3>Requests by Contractor</h3>
          {contractorData.length === 0 ? (
            <p>No contractors available.</p>
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={contractorData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="contractor" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="total" fill="#159b78" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="chart-card full-chart">
          <h3>Requests Resolved — Last 8 Weeks</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={weeklyData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="resolved" fill="#e59b37" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function ContractorDashboard() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <p className="rent-eyebrow">BUSY INFOTECH</p>
          <h1>Contractor Dashboard</h1>
          <p>Welcome back, {user.name || "Contractor"}!</p>
        </div>

        <button
          className="logout-button"
          onClick={() => {
            localStorage.clear();
            window.location.href = "/";
          }}
        >
          Logout
        </button>
      </header>

      <div className="contractor-welcome">
        <h2>Your Work, All in One Place</h2>
        <p>
          View your assigned maintenance requests, update work status,
          add notes and track completed tasks.
        </p>

        <button
          onClick={() => window.location.href = "/maintenance"}
        >
          View Maintenance Requests →
        </button>
      </div>

      <div className="stats-grid contractor-cards">
        <div className="stat-card">
          <div className="stat-icon">🔧</div>
          <h3>My Maintenance</h3>
          <p>View and manage your assigned requests.</p>
          <button onClick={() => window.location.href = "/maintenance"}>
            Open Requests
          </button>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📝</div>
          <h3>Work Updates</h3>
          <p>Update request descriptions, priorities and progress.</p>
          <button onClick={() => window.location.href = "/maintenance"}>
            Update Work
          </button>
        </div>

        <div className="stat-card">
          <div className="stat-icon">📋</div>
          <h3>Request History</h3>
          <p>View notes and activity history for your requests.</p>
          <button onClick={() => window.location.href = "/maintenance"}>
            View History
          </button>
        </div>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");
  return token ? children : <Navigate to="/" />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
  <Route path="/" element={<Login />} />

  <Route
    path="/dashboard"
    element={
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    }
  />

  <Route
    path="/units"
    element={
      <ProtectedRoute>
        <Units />
      </ProtectedRoute>
    }
  />
  <Route
  path="/maintenance"
  element={
    <ProtectedRoute>
      <Maintenance />
    </ProtectedRoute>
  }
/>

<Route
  path="/rent"
  element={
    <ProtectedRoute>
      <Rent />
    </ProtectedRoute>
  }
/>

<Route
  path="/contractor-dashboard"
  element={
    <ProtectedRoute>
      <ContractorDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/units"
  element={
    <ProtectedRoute>
      <Units />
    </ProtectedRoute>
  }
/>
</Routes>
    </BrowserRouter>
  );
}

export default App;

