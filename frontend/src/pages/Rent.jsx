import { useEffect, useState } from "react";
import api from "../services/api";

function Rent() {
  const [month, setMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  const [paymentsText, setPaymentsText] = useState("");
  const [results, setResults] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const loadAlerts = async () => {
    try {
      const res = await api.get("/rent/alerts");
      setAlerts(res.data.alerts || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not load rent alerts."
      );
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const handleBulkPayment = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setResults([]);

    const payments = paymentsText
      .trim()
      .split("\n")
      .filter((line) => line.trim())
      .map((line) => {
        const [unit_id, amount] = line.split(",").map((v) => v.trim());

        return {
          unit_id: Number(unit_id),
          amount: Number(amount)
        };
      });

    if (
      payments.length === 0 ||
      payments.some(
        (p) =>
          !Number.isInteger(p.unit_id) ||
          p.unit_id <= 0 ||
          !Number.isFinite(p.amount) ||
          p.amount <= 0
      )
    ) {
      setError("Enter valid data in unit_id,amount format.");
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/rent/bulk", {
        month,
        payments
      });

      setResults(res.data.results || []);
      setMessage("Bulk rent payment processed successfully!");
      setPaymentsText("");
      await loadAlerts();
    } catch (err) {
      setError(
        err.response?.data?.message || "Bulk payment failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const exportCSV = async () => {
    try {
      const res = await api.get(`/rent/export?month=${month}`, {
        responseType: "blob"
      });

      const url = window.URL.createObjectURL(
        new Blob([res.data], { type: "text/csv" })
      );

      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `rent-roll-${month}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError("Could not export rent report.");
    }
  };

  const dismissAlert = async (unitId) => {
    try {
      await api.post(`/rent/alerts/${unitId}/dismiss`, {
        month
      });

      setMessage("Rent alert dismissed.");
      await loadAlerts();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not dismiss alert."
      );
    }
  };

  return (
    <div className="rent-page">
      <div className="rent-header">
        <div>
          <h1>Rent Management</h1>
          <p>Manage rent payments, alerts and monthly reports.</p>
        </div>

        <button onClick={() => (window.location.href = "/dashboard")}>
          Back to Dashboard
        </button>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      <div className="rent-card">
        <h2>Monthly Rent Payments</h2>

        <label>Select Month</label>
        <input
          type="month"
          value={month}
          onChange={(e) => setMonth(e.target.value)}
        />

        <form onSubmit={handleBulkPayment}>
          <label>Bulk Payment Data</label>

          <p>
            Enter one payment per line using the format:
            <strong> unit_id,amount</strong>
          </p>

          <textarea
            rows="6"
            placeholder={"1,16000\n2,12000\n3,15000"}
            value={paymentsText}
            onChange={(e) => setPaymentsText(e.target.value)}
          />

          <button type="submit" disabled={loading}>
            {loading ? "Processing..." : "Process Bulk Payments"}
          </button>
        </form>
      </div>

      <div className="rent-card">
        <h2>Payment Matching Results</h2>

        {results.length === 0 ? (
          <p>No payment results to display yet.</p>
        ) : (
          <div className="rent-results">
            {results.map((item, index) => (
              <div key={index} className="rent-result-row">
                <p>
                  <strong>Unit:</strong> {item.unit_id ?? "N/A"}
                </p>
                <p>
                  <strong>Status:</strong>{" "}
                  {item.status || item.result || "Processed"}
                </p>
                <p>
                  <strong>Amount:</strong> ₹{item.amount ?? "N/A"}
                </p>
                {item.message && <p>{item.message}</p>}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="rent-card">
        <h2>Rent Alerts</h2>

        {alerts.length === 0 ? (
          <p>No active rent alerts.</p>
        ) : (
          alerts.map((alert, index) => (
            <div className="rent-alert" key={index}>
              <p>
                <strong>Unit:</strong>{" "}
                {alert.unit_number || alert.unit_id}
              </p>

              <p>
                <strong>Tenant:</strong>{" "}
                {alert.tenant_name || "N/A"}
              </p>

              <p>
                <strong>Month:</strong> {alert.month || month}
              </p>

              <button
                onClick={() => dismissAlert(alert.unit_id)}
              >
                Dismiss Alert
              </button>
            </div>
          ))
        )}
      </div>

      <div className="rent-card">
        <h2>Rent Roll Report</h2>
        <p>Download the monthly rent report as a CSV file.</p>

        <button onClick={exportCSV}>
          Export Rent Roll CSV
        </button>
      </div>
    </div>
  );
}

export default Rent;