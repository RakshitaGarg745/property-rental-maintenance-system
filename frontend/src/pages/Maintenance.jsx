
import { useEffect, useState } from "react";
import api from "../services/api";

function Maintenance() {
  const user = JSON.parse(localStorage.getItem("user") || "{}");
  const role = user.role;

  const [requests, setRequests] = useState([]);
  const [contractors, setContractors] = useState([]);
  const [units, setUnits] = useState([]);
  const [unitSearch, setUnitSearch] = useState("");
  const [showUnitSuggestions, setShowUnitSuggestions] = useState(false);

  const [assignments, setAssignments] = useState({});
  const [showAssignments, setShowAssignments] = useState({});

  const [history, setHistory] = useState({});
  const [showHistory, setShowHistory] = useState({});

  const [notes, setNotes] = useState({});
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [priority, setPriority] = useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!error) return;
  
    const timer = setTimeout(() => {
      setError("");
    }, 4000);
  
    return () => clearTimeout(timer);
  }, [error]);

  const [form, setForm] = useState({
    unit_id: "",
    description: "",
    priority: "medium"
  });

  const nextStatus = {
    Reported: "Triaged",
    Triaged: "Scheduled",
    Scheduled: "Resolved",
    Resolved: "Triaged"
  };

  // Load contractors for manager
  useEffect(() => {
    if (role === "manager") {
      api.get("/maintenance/contractors")
        .then((res) => {
          setContractors(res.data.contractors || []);
        })
        .catch((err) => {
          setError(
            err.response?.data?.message ||
            "Could not load contractors."
          );
        });
    }
  }, [role]);

  // Load active units for managers and contractors
  useEffect(() => {
    const fetchUnits = async () => {
      try {
        const res = await api.get("/units?archived=false");
        setUnits(res.data.units || []);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load units."
        );
      }
    };

    fetchUnits();
  }, []);

  // Load requests with server-side search and filters
  const fetchRequests = async () => {
    try {
      const params = new URLSearchParams();

      if (search) params.append("search", search);
      if (status) params.append("status", status);
      if (priority) params.append("priority", priority);

      const res = await api.get(
        `/maintenance/search?${params.toString()}`
      );

      setRequests(res.data.requests || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load maintenance requests."
      );
    }
  };

  useEffect(() => {
    fetchRequests();
  }, [search, status, priority]);

  // Create maintenance request
  const handleCreate = async (e) => {
    e.preventDefault();
    setMessage("");
    setError("");

    if (!form.unit_id) {
      setError("Please select a unit from the suggestions.");
      return;
    }

    try {
      await api.post("/maintenance", {
        ...form,
        unit_id: Number(form.unit_id)
      });

      setMessage("Maintenance request created successfully!");

      setForm({
        unit_id: "",
        description: "",
        priority: "medium"
      });

      setUnitSearch("");
      setShowUnitSuggestions(false);

      await fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not create request."
      );
    }
  };

  // Edit request
  const editRequest = async (request) => {
    const description = window.prompt(
      "Enter updated description:",
      request.description
    );

    if (description === null || !description.trim()) return;

    const priorityValue = window.prompt(
      "Enter priority: low, medium or high",
      request.priority
    );

    if (!["low", "medium", "high"].includes(priorityValue)) {
      setError("Priority must be low, medium or high.");
      return;
    }

    try {
      await api.put(`/maintenance/${request.id}`, {
        description,
        priority: priorityValue
      });

      setMessage("Request updated successfully!");
      await fetchRequests();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not update request."
      );
    }
  };

  // Load request history
  const fetchHistory = async (requestId) => {
    try {
      const res = await api.get(
        `/maintenance/${requestId}/history`
      );

      setHistory((prev) => ({
        ...prev,
        [requestId]: res.data.history || res.data.events || []
      }));

      return true;
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not load request history."
      );

      return false;
    }
  };

  // Show or hide request history
  const toggleHistory = async (requestId) => {
    if (showHistory[requestId]) {
      setShowHistory((prev) => ({
        ...prev,
        [requestId]: false
      }));
      return;
    }

    const success = await fetchHistory(requestId);

    if (success) {
      setShowHistory((prev) => ({
        ...prev,
        [requestId]: true
      }));
    }
  };

  // Change request status
  const updateStatus = async (requestId, newStatus) => {
    if (!newStatus) return;

    const note =
      window.prompt("Add an optional note about this change:") || "";

    setMessage("");
    setError("");

    try {
      await api.patch(`/maintenance/${requestId}/status`, {
        status: newStatus,
        note
      });

      setMessage(`Request moved to ${newStatus}.`);

      await fetchRequests();

      if (showHistory[requestId]) {
        await fetchHistory(requestId);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Status update failed."
      );
    }
  };

  // Load assigned contractors
  const fetchAssignments = async (requestId) => {
    try {
      const res = await api.get(
        `/maintenance/${requestId}/assignments`
      );

      setAssignments((prev) => ({
        ...prev,
        [requestId]: res.data.contractors || []
      }));

      return true;
    } catch (error) {
      console.error("Fetch assignments error:", error);

      setError(
        error.response?.data?.message ||
        "Could not fetch assigned contractors"
      );

      return false;
    }
  };

  // Show or hide assigned contractors
  const toggleAssignments = async (requestId) => {
    if (showAssignments[requestId]) {
      setShowAssignments((prev) => ({
        ...prev,
        [requestId]: false
      }));
      return;
    }

    const success = await fetchAssignments(requestId);

    if (success) {
      setShowAssignments((prev) => ({
        ...prev,
        [requestId]: true
      }));
    }
  };

  // Assign contractor
  const assignContractor = async (requestId, contractorId) => {
    if (!contractorId) return;

    setMessage("");
    setError("");

    try {
      await api.post(`/maintenance/${requestId}/assignments`, {
        contractor_id: Number(contractorId)
      });

      setMessage("Contractor assigned successfully!");

      await fetchAssignments(requestId);

      setShowAssignments((prev) => ({
        ...prev,
        [requestId]: true
      }));

      if (showHistory[requestId]) {
        await fetchHistory(requestId);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Assignment failed."
      );
    }
  };

  // Remove contractor
  const removeContractor = async (requestId, contractorId) => {
    const confirmRemove = window.confirm(
      "Are you sure you want to remove this contractor?"
    );

    if (!confirmRemove) return;

    try {
      await api.delete(
        `/maintenance/${requestId}/assignments/${contractorId}`
      );

      setMessage("Contractor removed successfully!");

      await fetchAssignments(requestId);

      if (showHistory[requestId]) {
        await fetchHistory(requestId);
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not remove contractor."
      );
    }
  };

  // Add note to request history
  const addNote = async (requestId) => {
    const note = notes[requestId]?.trim();

    if (!note) {
      setError("Please enter a note first.");
      return;
    }

    setMessage("");
    setError("");

    try {
      await api.post(`/maintenance/${requestId}/notes`, {
        note
      });

      setMessage("Note added successfully!");

      setNotes((prev) => ({
        ...prev,
        [requestId]: ""
      }));

      const success = await fetchHistory(requestId);

      if (success) {
        setShowHistory((prev) => ({
          ...prev,
          [requestId]: true
        }));
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Could not add note."
      );
    }
  };

  // Search units by number, address or tenant
  const filteredUnits = units.filter((unit) => {
    const searchText = unitSearch.toLowerCase();

    return (
      String(unit.unit_number || "").toLowerCase().includes(searchText) ||
      String(unit.address || "").toLowerCase().includes(searchText) ||
      String(unit.tenant_name || "").toLowerCase().includes(searchText)
    );
  });


  return (
    <div className="maintenance-page">

      <div className="maintenance-header">
        <div>
          <h1>Maintenance Requests</h1>
          <p>Track and manage property maintenance</p>
        </div>

        <button
          type="button"
          onClick={() => {
            window.location.href =
              role === "manager" ? "/dashboard" : "/contractor-dashboard";
          }}
        >
          Back to Dashboard
        </button>
      </div>

      {message && (
        <p className="success-message">{message}</p>
      )}

{error && (
  <div className="maintenance-toast error-toast" role="alert">
    <span className="toast-icon">⚠</span>
    <span>{error}</span>
    <button
      type="button"
      onClick={() => setError("")}
      aria-label="Close notification"
    >
      ×
    </button>
  </div>
)}

      {/* Create request */}
      <div className="maintenance-form-card">
        <h2>Create Maintenance Request</h2>

        <form onSubmit={handleCreate}>

          {/* Searchable unit selection */}
          <label>Search and Select Unit</label>

          <div className="unit-search-container">
            <input
              type="text"
              placeholder="Search unit number, address or tenant name..."
              value={unitSearch}
              onFocus={() => setShowUnitSuggestions(true)}
              onChange={(e) => {
                setUnitSearch(e.target.value);

                setForm({
                  ...form,
                  unit_id: ""
                });

                setShowUnitSuggestions(true);
              }}
              autoComplete="off"
              required
            />

            {showUnitSuggestions && (
              <div className="unit-suggestions">

                {filteredUnits.length > 0 ? (
                  filteredUnits.map((unit) => (
                    <button
                      type="button"
                      className="unit-suggestion"
                      key={unit.id}
                      onClick={() => {
                        setForm({
                          ...form,
                          unit_id: String(unit.id)
                        });

                        setUnitSearch(
                          `${unit.unit_number} - ${unit.address} - ${unit.tenant_name}`
                        );

                        setShowUnitSuggestions(false);
                      }}
                    >
                      <strong>{unit.unit_number}</strong>

                      <span>{unit.address}</span>

                      <small>
                        Tenant: {unit.tenant_name}
                      </small>
                    </button>
                  ))
                ) : (
                  <p className="no-unit-results">
                    No matching units found.
                  </p>
                )}

              </div>
            )}
          </div>

          {form.unit_id && (
            <p className="selected-unit">
              Unit selected successfully!
            </p>
          )}

          <label>Describe the problem</label>

          <textarea
            placeholder="Describe the maintenance issue"
            value={form.description}
            onChange={(e) =>
              setForm({
                ...form,
                description: e.target.value
              })
            }
            required
          />

          <label>Priority</label>

          <select
            value={form.priority}
            onChange={(e) =>
              setForm({
                ...form,
                priority: e.target.value
              })
            }
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>

          <button type="submit">
            Create Request
          </button>

        </form>
      </div>

      {/* Search and filters */}
      <div className="maintenance-filters">

        <input
          placeholder="Search maintenance descriptions..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="Reported">Reported</option>
          <option value="Triaged">Triaged</option>
          <option value="Scheduled">Scheduled</option>
          <option value="Resolved">Resolved</option>
        </select>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
        </select>

      </div>

      {/* Request list */}
      <div className="maintenance-list">

        <h2>Maintenance Requests</h2>

        {requests.length === 0 ? (
          <p>No maintenance requests found.</p>
        ) : (
          requests.map((request) => (

            <div className="maintenance-card" key={request.id}>

              <h3>Request #{request.id}</h3>

              <p>
                <strong>Description:</strong>{" "}
                {request.description}
              </p>

              <p>
                <strong>Unit ID:</strong> {request.unit_id}
              </p>

              <p>
                <strong>Priority:</strong> {request.priority}
              </p>

              <p>
                <strong>Status:</strong> {request.status}
              </p>

              {/* Main actions */}
              <div className="maintenance-actions">

                <button
                  type="button"
                  onClick={() => editRequest(request)}
                >
                  Edit Request
                </button>

                <button
                  type="button"
                  onClick={() =>
                    updateStatus(
                      request.id,
                      nextStatus[request.status]
                    )
                  }
                >
                  {request.status === "Resolved"
                    ? "Reopen Request"
                    : nextStatus[request.status]
                      ? `Move to ${nextStatus[request.status]}`
                      : "No further action"}
                </button>

              </div>

              {/* Manager-only contractor assignment */}
              {role === "manager" && (
                <div className="assignment-section">

                  <h4>Contractor Assignment</h4>

                  <select
                    value=""
                    onChange={(e) =>
                      assignContractor(
                        request.id,
                        e.target.value
                      )
                    }
                  >
                    <option value="">Select Contractor</option>

                    {contractors.map((contractor) => (
                      <option
                        key={contractor.id}
                        value={contractor.id}
                      >
                        {contractor.name}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() =>
                      toggleAssignments(request.id)
                    }
                  >
                    {showAssignments[request.id]
                      ? "Hide Assigned Contractors"
                      : "View Assigned Contractors"}
                  </button>

                  {showAssignments[request.id] && (
                    <div className="assigned-list">

                      <h4>Assigned Contractors</h4>

                      {(assignments[request.id] || []).length === 0 ? (
                        <p>No contractors assigned yet.</p>
                      ) : (
                        assignments[request.id].map((contractor) => (
                          <div
                            className="assigned-contractor"
                            key={contractor.id}
                          >
                            <span>
                              {contractor.name} ({contractor.email})
                            </span>

                            <button
                              type="button"
                              onClick={() =>
                                removeContractor(
                                  request.id,
                                  contractor.id
                                )
                              }
                            >
                              Remove
                            </button>
                          </div>
                        ))
                      )}

                    </div>
                  )}

                </div>
              )}

              {/* Request history and notes */}
              <div className="history-section">

                <h4>Request History & Notes</h4>

                <button
                  type="button"
                  onClick={() => toggleHistory(request.id)}
                >
                  {showHistory[request.id]
                    ? "Hide Request History"
                    : "View Request History"}
                </button>

                <div className="note-section">

                  <textarea
                    placeholder="Write a note about this maintenance request..."
                    value={notes[request.id] || ""}
                    onChange={(e) =>
                      setNotes((prev) => ({
                        ...prev,
                        [request.id]: e.target.value
                      }))
                    }
                  />

                  <button
                    type="button"
                    onClick={() => addNote(request.id)}
                  >
                    Add Note
                  </button>

                </div>

                {showHistory[request.id] && (
                  <div className="history-list">

                    <h4>Request Timeline</h4>

                    {(history[request.id] || []).length === 0 ? (
                      <p>No history available yet.</p>
                    ) : (
                      history[request.id].map((event) => (

                        <div
                          key={event.id}
                          className="history-item"
                        >

                          <p>
                            <strong>Event:</strong>{" "}
                            {event.event_type}
                          </p>

                          {event.old_status && (
                            <p>
                              <strong>From:</strong>{" "}
                              {event.old_status}
                            </p>
                          )}

                          {event.new_status && (
                            <p>
                              <strong>To:</strong>{" "}
                              {event.new_status}
                            </p>
                          )}
                          

                          {event.contractor_id && (
                            <p>
                              <strong>Contractor ID:</strong>{" "}
                              {event.contractor_id}
                            </p>
                          )}

                          {event.note && (
                            <p>
                              <strong>Note:</strong> {event.note}
                            </p>
                          )}

                          <small>
                            <strong>By:</strong>{" "}
                            {event.actor_name || "User"}
                            {" | "}
                            {event.created_at
                              ? new Date(
                                  event.created_at
                                ).toLocaleString()
                              : ""}
                          </small>

                        </div>

                      ))
                    )}

                  </div>
                )}

              </div>

            </div>

          ))
        )}

      </div>

    </div>
  );
}

export default Maintenance;

