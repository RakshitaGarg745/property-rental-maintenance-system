
import { useEffect, useState } from "react";
import api from "../services/api";



function Units() {
  const [units, setUnits] = useState([]);
  const [showArchived, setShowArchived] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const emptyForm = {
    unit_number: "",
    address: "",
    monthly_rent: "",
    tenant_name: ""
  };

  const [form, setForm] = useState(emptyForm);

  const fetchUnits = async () => {
    try {
      const response = await api.get(
        `/units?archived=${showArchived}`
      );
      setUnits(response.data.units || []);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load units.");
    }
  };

  useEffect(() => {
    fetchUnits();
  }, [showArchived]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    try {
      const payload = {
        ...form,
        monthly_rent: Number(form.monthly_rent)
      };

      if (editingId) {
        await api.put(`/units/${editingId}`, payload);
        setMessage("Unit updated successfully!");
      } else {
        await api.post("/units", payload);
        setMessage("Unit added successfully!");
      }

      setForm(emptyForm);
      setEditingId(null);
      fetchUnits();
    } catch (err) {
      setError(err.response?.data?.message || "Operation failed.");
    }
  };

  const handleEdit = (unit) => {
    setEditingId(unit.id);
    setForm({
      unit_number: unit.unit_number,
      address: unit.address,
      monthly_rent: unit.monthly_rent,
      tenant_name: unit.tenant_name || ""
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleArchive = async (id) => {
    if (!window.confirm("Are you sure you want to archive this unit?")) return;

    try {
      await api.patch(`/units/${id}/archive`);
      setMessage("Unit archived successfully.");
      fetchUnits();
    } catch (err) {
      setError(err.response?.data?.message || "Could not archive unit.");
    }
  };

  const handleRestore = async (id) => {
    try {
      await api.patch(`/units/${id}/restore`);
      setMessage("Unit restored successfully.");
      fetchUnits();
    } catch (err) {
      setError(err.response?.data?.message || "Could not restore unit.");
    }
  };

  return (
    <div className="units-page">
      <div className="units-header">
        <div>
          <h1>Units Management</h1>
          <p>Manage your rental properties</p>
        </div>

        <button onClick={() => window.location.href = "/dashboard"}>
          Back to Dashboard
        </button>
      </div>

      {message && <p className="success-message">{message}</p>}
      {error && <p className="error-message">{error}</p>}

      {!showArchived && (
        <div className="unit-form-card">
          <h2>{editingId ? "Edit Unit" : "Add New Unit"}</h2>

          <form onSubmit={handleSubmit}>
            <input
              name="unit_number"
              placeholder="Unit Number"
              value={form.unit_number}
              onChange={handleChange}
              required
            />

            <input
              name="address"
              placeholder="Property Address"
              value={form.address}
              onChange={handleChange}
              required
            />

            <input
              name="monthly_rent"
              type="number"
              min="1"
              placeholder="Monthly Rent"
              value={form.monthly_rent}
              onChange={handleChange}
              required
            />

            <input
              name="tenant_name"
              placeholder="Current Tenant Name"
              value={form.tenant_name}
              onChange={handleChange}
            />

            <button type="submit">
              {editingId ? "Update Unit" : "Add Unit"}
            </button>

            {editingId && (
              <button
                type="button"
                className="cancel-button"
                onClick={() => {
                  setEditingId(null);
                  setForm(emptyForm);
                }}
              >
                Cancel
              </button>
            )}
          </form>
        </div>
      )}

      <div className="units-list-header">
        <h2>{showArchived ? "Archived Units" : "All Units"}</h2>

        <button onClick={() => {
          setShowArchived(!showArchived);
          setMessage("");
          setError("");
        }}>
          {showArchived ? "Show Active Units" : "Show Archived Units"}
        </button>
      </div>

      <div className="units-table-card">
        <table>
          <thead>
            <tr>
              <th>Unit</th>
              <th>Address</th>
              <th>Monthly Rent</th>
              <th>Tenant</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {units.length === 0 ? (
              <tr>
                <td colSpan="5">No units found.</td>
              </tr>
            ) : (
              units.map((unit) => (
                <tr key={unit.id}>
                  <td>{unit.unit_number}</td>
                  <td>{unit.address}</td>
                  <td>₹{Number(unit.monthly_rent).toLocaleString("en-IN")}</td>
                  <td>{unit.tenant_name || "Vacant"}</td>
                  <td>
                    {showArchived ? (
                      <button onClick={() => handleRestore(unit.id)}>
                        Restore
                      </button>
                    ) : (
                      <>
                        <button onClick={() => handleEdit(unit)}>
                          Edit
                        </button>
                        <button
                          className="archive-button"
                          onClick={() => handleArchive(unit.id)}
                        >
                          Archive
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Units;
