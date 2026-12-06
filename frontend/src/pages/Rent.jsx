
import { useEffect, useState } from "react";
import api from "../services/api";

function Rent() {
  const [month, setMonth] = useState(
    new Date().toISOString().slice(0, 7)
  );

  const [units, setUnits] = useState([]);
  const [unitSearch, setUnitSearch] = useState("");
  const [selectedUnit, setSelectedUnit] = useState(null);
  const [amount, setAmount] = useState("");
  const [payments, setPayments] = useState([]);

  const [results, setResults] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Load units and rent alerts
  useEffect(() => {
    const loadData = async () => {
      try {
        const [unitRes, alertRes] = await Promise.all([
          api.get("/units?archived=false"),
          api.get("/rent/alerts")
        ]);

        setUnits(unitRes.data.units || []);
        setAlerts(alertRes.data.alerts || []);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Could not load rent information."
        );
      }
    };

    loadData();
  }, []);

  // Search units by unit number, tenant or address
  const filteredUnits = units.filter((unit) => {
    const search = unitSearch.toLowerCase();

    return (
      String(unit.unit_number || "").toLowerCase().includes(search) ||
      String(unit.tenant_name || "").toLowerCase().includes(search) ||
      String(unit.address || "").toLowerCase().includes(search)
    );
  });

  // Add selected unit to payment list
  const addPayment = () => {
    setError("");
    setMessage("");

    if (!selectedUnit) {
      setError("Please select a unit first.");
      return;
    }

    const paymentAmount = Number(amount);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      setError("Please enter a valid received amount.");
      return;
    }

    if (payments.some(
      (payment) => payment.unit_id === selectedUnit.id
    )) {
      setError("This unit has already been added.");
      return;
    }

    setPayments((prev) => [
      ...prev,
      {
        unit_id: selectedUnit.id,
        unit_number: selectedUnit.unit_number,
        tenant_name: selectedUnit.tenant_name,
        expected: Number(selectedUnit.monthly_rent || 0),
        amount: paymentAmount
      }
    ]);

    setSelectedUnit(null);
    setUnitSearch("");
    setAmount("");
  };

  // Process all entered payments
  const handleBulkPayment = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");
    setResults([]);

    if (payments.length === 0) {
      setError("Please add at least one unit payment.");
      return;
    }

    try {
      setLoading(true);

      const paymentData = payments.map((payment) => ({
        unit_id: payment.unit_id,
        amount: payment.amount
      }));

      const res = await api.post("/rent/bulk", {
        month,
        payments: paymentData
      });

      setResults(res.data.results || []);
      setMessage("Rent payments processed successfully!");
      setPayments([]);
      await loadAlertsAgain();
    } catch (err) {
      setError(
        err.response?.data?.message || "Bulk payment failed."
      );
    } finally {
      setLoading(false);
    }
  };

  const loadAlertsAgain = async () => {
    try {
      const res = await api.get("/rent/alerts");
      setAlerts(res.data.alerts || []);
    } catch (err) {
      setError("Could not refresh rent alerts.");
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
      await loadAlertsAgain();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not dismiss alert."
      );
    }
  };

  const getStatus = (payment) => {
    if (payment.amount === payment.expected) return "Matched";
    if (payment.amount < payment.expected) return "Underpaid";
    return "Overpaid";
  };


  return (
    <div className="rent-page">
      <header className="rent-header">
        <div>
          <span className="rent-eyebrow">BUSY INFOTECH • PROPERTY MANAGEMENT</span>
          <h1>Rent Collection</h1>
          <p>Manage monthly payments, track collections and monitor overdue rent.</p>
        </div>

        <button
          className="rent-secondary-btn"
          onClick={() => window.location.href = "/dashboard"}
        >
          ← Dashboard
        </button>
      </header>

      {message && <div className="rent-success">{message}</div>}
      {error && <div className="rent-error">{error}</div>}

      <section className="rent-summary-grid">
        <div className="rent-summary-card">
          <span>Active Units</span>
          <h2>{units.length}</h2>
        </div>
        <div className="rent-summary-card">
          <span>Payments Added</span>
          <h2>{payments.length}</h2>
        </div>
        <div className="rent-summary-card">
          <span>Active Rent Alerts</span>
          <h2>{alerts.length}</h2>
        </div>
      </section>

      <section className="rent-panel">
        <div className="rent-panel-heading">
          <div>
            <h2>Record Rent Payments</h2>
            <p>Select a unit and enter the amount received.</p>
          </div>
          <input
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </div>

        <div className="rent-entry-grid">
          <div className="rent-unit-search">
            <label>Search Unit</label>
            <input
              type="text"
              placeholder="Search unit, tenant or address..."
              value={unitSearch}
              onChange={(e) => {
                setUnitSearch(e.target.value);
                setSelectedUnit(null);
              }}
            />

            {unitSearch && !selectedUnit && (
              <div className="rent-unit-suggestions">
                {filteredUnits.length > 0 ? (
                  filteredUnits.map((unit) => (
                    <button
                      type="button"
                      key={unit.id}
                      onClick={() => {
                        setSelectedUnit(unit);
                        setUnitSearch(
                          `${unit.unit_number} — ${unit.tenant_name || "No tenant"}`
                        );
                      }}
                    >
                      <strong>{unit.unit_number}</strong>
                      <span>{unit.tenant_name || "No tenant"}</span>
                      <small>{unit.address}</small>
                    </button>
                  ))
                ) : (
                  <p>No matching units found.</p>
                )}
              </div>
            )}
          </div>

          <div>
            <label>Amount Received (₹)</label>
            <input
              type="number"
              min="0"
              placeholder="Enter amount"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
            />
          </div>

          <button
            className="rent-primary-btn rent-add-btn"
            type="button"
            onClick={addPayment}
          >
            + Add Payment
          </button>
        </div>

        {selectedUnit && (
          <div className="rent-selected-unit">
            <strong>{selectedUnit.unit_number}</strong>
            <span>{selectedUnit.tenant_name || "No tenant"}</span>
            <span>
              Expected rent: ₹
              {Number(selectedUnit.monthly_rent || 0).toLocaleString("en-IN")}
            </span>
          </div>
        )}

        <form onSubmit={handleBulkPayment}>
          <div className="rent-table-wrapper">
            <table className="rent-table">
              <thead>
                <tr>
                  <th>Unit</th>
                  <th>Tenant</th>
                  <th>Expected Rent</th>
                  <th>Received</th>
                  <th>Matching Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {payments.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="rent-empty">
                      No payments added. Search and select a unit above.
                    </td>
                  </tr>
                ) : (
                  payments.map((payment) => (
                    <tr key={payment.unit_id}>
                      <td>{payment.unit_number}</td>
                      <td>{payment.tenant_name || "N/A"}</td>
                      <td>
                        ₹{payment.expected.toLocaleString("en-IN")}
                      </td>
                      <td>
                        ₹{payment.amount.toLocaleString("en-IN")}
                      </td>
                      <td>
                        <span className={`rent-status ${getStatus(payment).toLowerCase()}`}>
                          {getStatus(payment)}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          className="rent-remove-btn"
                          onClick={() =>
                            setPayments((prev) =>
                              prev.filter(
                                (p) => p.unit_id !== payment.unit_id
                              )
                            )
                          }
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <button
            className="rent-primary-btn"
            type="submit"
            disabled={loading || payments.length === 0}
          >
            {loading ? "Processing..." : "Process All Payments"}
          </button>
        </form>
      </section>

      <section className="rent-panel">
        <h2>Payment Matching Results</h2>
        <p>Results from the latest rent processing.</p>

        {results.length === 0 ? (
          <div className="rent-empty-block">
            No payment results to display yet.
          </div>
        ) : (
          <div className="rent-results-grid">
            {results.map((item, index) => (
              <div className="rent-result-card" key={index}>
                <strong>Unit {item.unit_number || item.unit_id || "N/A"}</strong>
                <span>{item.status || item.result || "Processed"}</span>
                <h3>
                  ₹{Number(item.amount || 0).toLocaleString("en-IN")}
                </h3>
                {item.message && <p>{item.message}</p>}
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rent-panel">
        <div className="rent-panel-heading">
          <div>
            <h2>Rent Alerts</h2>
            <p>Units with outstanding rent after the grace period.</p>
          </div>
          <span className="rent-alert-count">{alerts.length} Active</span>
        </div>

        {alerts.length === 0 ? (
          <div className="rent-empty-block">
            <span>✓</span>
            <p>No active rent alerts.</p>
          </div>
        ) : (
          <div className="rent-alert-list">
            {alerts.map((alert, index) => (
              <div className="rent-alert-row" key={index}>
                <div>
                  <strong>{alert.unit_number || `Unit ${alert.unit_id}`}</strong>
                  <p>{alert.tenant_name || "Tenant not available"}</p>
                  <small>Month: {alert.month || month}</small>
                </div>
                <button
                  className="rent-secondary-btn"
                  onClick={() => dismissAlert(alert.unit_id)}
                >
                  Dismiss
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rent-panel rent-export-panel">
        <div>
          <h2>Monthly Rent Roll</h2>
          <p>Download the rent collection report for the selected month.</p>
        </div>
        <button className="rent-primary-btn" onClick={exportCSV}>
          ↓ Export Rent Roll CSV
        </button>
      </section>
    </div>
  );
}

export default Rent;

