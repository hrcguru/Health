import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const PAGE_SIZE = 10;

const Inventory = () => {
  const [patients, setPatients] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchCategory, setSearchCategory] = useState("all"); // "all" | "patientId" | "name" | "prescriptions" | "contact"
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState("name");
  const [sortOrder, setSortOrder] = useState("asc");

  const navigate = useNavigate();

  useEffect(() => {
    // Fetch all patients when component mounts
    const fetchPatients = async () => {
      try {
        const res = await axios.get("http://localhost:4000/api/v1/inventory", {
          withCredentials: true,
        });
        const allPts = res.data.patients || [];
        setPatients(allPts);
        // Initially, filtered = all, sorted by default sortKey/order:
        const initiallySorted = sortPatients(allPts, sortKey, sortOrder);
        setFiltered(initiallySorted);
      } catch (err) {
        console.error("Error fetching patient inventory:", err);
        setPatients([]);
        setFiltered([]);
      }
    };

    fetchPatients();
  }, []); // [] ensures one‐time fetch on mount

  // Utility: Sort a list of patients by key+order (string or number fields)
  const sortPatients = (list, key, order) => {
    return [...list].sort((a, b) => {
      let valA = a[key] ?? "";
      let valB = b[key] ?? "";
      if (typeof valA === "string") valA = valA.toLowerCase();
      if (typeof valB === "string") valB = valB.toLowerCase();

      if (valA < valB) return order === "asc" ? -1 : 1;
      if (valA > valB) return order === "asc" ? 1 : -1;
      return 0;
    });
  };

  // Helper: Given the full `patients` array, a lowercase search term, and a selected category,
  // return only the matching patients (case‐insensitive).
  const filterPatients = (allPatients, term, category) => {
    const lowerTerm = term.toLowerCase().trim();

    // If there's no search text, return the full list
    if (!lowerTerm) return [...allPatients];

    return allPatients.filter((patient) => {
      switch (category) {
        case "patientId": {
          const pid = (patient.patientId || "").toLowerCase();
          return pid.includes(lowerTerm);
        }
        case "name": {
          const nm = (patient.name || "").toLowerCase();
          return nm.includes(lowerTerm);
        }
        case "prescriptions": {
          // Prescriptions may be array or string
          let prescStr = "";
          if (Array.isArray(patient.prescriptions)) {
            prescStr = patient.prescriptions.join(" ").toLowerCase();
          } else {
            prescStr = (patient.prescriptions || "").toLowerCase();
          }
          return prescStr.includes(lowerTerm);
        }
        case "contact": {
          // Combine phone/email/address
          const contactInfo = patient.contactInfo || {};
          const phone = (contactInfo.phone || "").toLowerCase();
          const email = (contactInfo.email || "").toLowerCase();
          const address = (contactInfo.address || "").toLowerCase();
          const combined = [phone, email, address].filter(Boolean).join(" ");
          return combined.includes(lowerTerm);
        }
        case "all":
        default: {
          // Check patientId, name, prescriptions, contact all at once
          const pid = (patient.patientId || "").toLowerCase();
          const nm = (patient.name || "").toLowerCase();
          let prescStr = "";
          if (Array.isArray(patient.prescriptions)) {
            prescStr = patient.prescriptions.join(" ").toLowerCase();
          } else {
            prescStr = (patient.prescriptions || "").toLowerCase();
          }
          const contactInfo = patient.contactInfo || {};
          const phone = (contactInfo.phone || "").toLowerCase();
          const email = (contactInfo.email || "").toLowerCase();
          const address = (contactInfo.address || "").toLowerCase();
          const combinedContact = [phone, email, address].filter(Boolean).join(" ");

          // If any of these include the term, keep it:
          return (
            pid.includes(lowerTerm) ||
            nm.includes(lowerTerm) ||
            prescStr.includes(lowerTerm) ||
            combinedContact.includes(lowerTerm)
          );
        }
      }
    });
  };

  // Called whenever the user types in the search input
  const handleSearchChange = (e) => {
    const rawTerm = e.target.value;
    const lowerTerm = rawTerm.toLowerCase();
    setSearchTerm(rawTerm);

    // Filter based on new term & current category
    const filteredList = filterPatients(patients, lowerTerm, searchCategory);
    // Then sort the filtered list by current sortKey/sortOrder:
    const sortedFiltered = sortPatients(filteredList, sortKey, sortOrder);

    setFiltered(sortedFiltered);
    setCurrentPage(1);
  };

  // Called whenever the user changes the dropdown (category)
  const handleCategoryChange = (e) => {
    const newCategory = e.target.value;
    setSearchCategory(newCategory);

    // Re‐filter using the existing searchTerm & the new category
    const filteredList = filterPatients(patients, searchTerm, newCategory);
    const sortedFiltered = sortPatients(filteredList, sortKey, sortOrder);

    setFiltered(sortedFiltered);
    setCurrentPage(1);
  };

  // Called when a column header is clicked to re‐sort
  const handleSort = (key) => {
    let newOrder = "asc";
    if (key === sortKey && sortOrder === "asc") newOrder = "desc";

    setSortKey(key);
    setSortOrder(newOrder);

    // Re‐sort the current filtered array
    const sortedList = sortPatients(filtered, key, newOrder);
    setFiltered(sortedList);
  };

  // Delete patient by _id, then update both `patients` and `filtered`
  const handleDelete = async (_id) => {
    if (!window.confirm("Are you sure you want to delete this patient?")) return;
    try {
      await axios.delete(`http://localhost:4000/api/v1/inventory/${_id}`, {
        withCredentials: true,
      });

      // Remove from full list
      const updatedPatients = patients.filter((p) => p._id !== _id);
      setPatients(updatedPatients);

      // Also remove from filtered
      const updatedFiltered = filtered.filter((p) => p._id !== _id);
      setFiltered(updatedFiltered);
    } catch (error) {
      console.error("Error deleting patient:", error);
      alert("Failed to delete patient.");
    }
  };

  const handleEdit = (_id) => {
    navigate(`/edit/${_id}`);
  };

  // Pagination calculations
  const totalPages = Math.ceil(filtered.length / PAGE_SIZE);
  const paginatedPatients = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  return (
    <section className="page inventory">
      {/* Logo + Heading */}
      <img
        src="/logo.png"
        alt="logo"
        style={{ width: "120px", height: "auto", display: "block", margin: "0 auto" }}
      />
      <h1 style={{ color: "#2d40e5", textAlign: "center", fontSize: "2.5rem", margin: "20px 0" }}>
        Patient Inventory
      </h1>

      {/* Controls: Add button, Dropdown + Search Input */}
      <div
        className="inventory-controls"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          marginBottom: "20px",
        }}
      >
        <button
          onClick={() => navigate("/add-patient")}
          style={{
            alignSelf: "flex-start",
            padding: "8px 16px",
            backgroundColor: "#dc3545",
            color: "white",
            border: "none",
            borderRadius: "4px",
            cursor: "pointer",
          }}
        >
          Add Patient
        </button>

        <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
          {/* Dropdown for search category */}
          <select
            value={searchCategory}
            onChange={handleCategoryChange}
            style={{
              padding: "10px",
              borderRadius: "4px",
              border: "1px solid #ccc",
              minWidth: "150px",
              cursor: "pointer",
            }}
          >
            <option value="all">All Fields</option>
            <option value="patientId">Patient ID</option>
            <option value="name">Name</option>
            <option value="prescriptions">Prescriptions</option>
            <option value="contact">Contact Info</option>
          </select>

          {/* Text input for search term */}
          <input
            type="text"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search..."
            style={{
              flexGrow: 1,
              padding: "10px",
              borderRadius: "4px",
              border: "1px solid #ccc",
            }}
          />
        </div>
      </div>

      {/* Table or "No patients found" */}
      {filtered.length > 0 ? (
        <>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ backgroundColor: "#f8f8f8", textAlign: "left" }}>
                <th style={thStyle} onClick={() => handleSort("patientId")}>
                  Patient ID {sortKey === "patientId" ? (sortOrder === "asc" ? "▲" : "▼") : ""}
                </th>
                <th style={thStyle} onClick={() => handleSort("name")}>
                  Name {sortKey === "name" ? (sortOrder === "asc" ? "▲" : "▼") : ""}
                </th>
                <th style={thStyle} onClick={() => handleSort("age")}>
                  Age {sortKey === "age" ? (sortOrder === "asc" ? "▲" : "▼") : ""}
                </th>
                <th style={thStyle}>Gender</th>
                <th style={thStyle}>Contact Info</th>
                <th style={thStyle}>Allergies</th>
                <th style={thStyle}>Medical History</th>
                <th style={thStyle}>Prescriptions</th>
                <th style={thStyle}>Doctor Notes</th>
                <th style={thStyle}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedPatients.map((patient) => {
                const contact = patient.contactInfo
                  ? [
                      patient.contactInfo.phone,
                      patient.contactInfo.email,
                      patient.contactInfo.address,
                    ]
                      .filter(Boolean)
                      .join(", ")
                  : "N/A";

                return (
                  <tr key={patient._id} style={{ borderBottom: "1px solid #eee" }}>
                    <td style={tdStyle}>{patient.patientId || patient._id}</td>
                    <td style={tdStyle}>{patient.name}</td>
                    <td style={tdStyle}>{patient.age}</td>
                    <td style={tdStyle}>{patient.gender}</td>
                    <td style={tdStyle}>{contact}</td>
                    <td style={tdStyle}>
                      {Array.isArray(patient.allergies)
                        ? patient.allergies.join(", ")
                        : patient.allergies || "N/A"}
                    </td>
                    <td style={tdStyle}>
                      {Array.isArray(patient.medicalHistory)
                        ? patient.medicalHistory.join(", ")
                        : patient.medicalHistory || "N/A"}
                    </td>
                    <td style={tdStyle}>
                      {Array.isArray(patient.prescriptions)
                        ? patient.prescriptions.join(", ")
                        : patient.prescriptions || "N/A"}
                    </td>
                    <td style={tdStyle}>{patient.doctorNotes || "N/A"}</td>
                    <td style={tdStyle}>
                      <button
                        onClick={() => handleDelete(patient._id)}
                        style={deleteBtnStyle}
                      >
                        Delete
                      </button>
                      <button
                        onClick={() => handleEdit(patient._id)}
                        style={editBtnStyle}
                      >
                        Edit
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          {/* Pagination controls */}
          <div style={{ marginTop: "20px", textAlign: "center" }}>
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              style={paginationBtnStyle}
            >
              Prev
            </button>
            <span style={{ margin: "0 10px" }}>
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              style={paginationBtnStyle}
            >
              Next
            </button>
          </div>
        </>
      ) : (
        <h2 style={{ textAlign: "center", marginTop: "40px" }}>No patients found.</h2>
      )}
    </section>
  );
};

// Styles for table headers, cells, and buttons
const thStyle = {
  padding: "12px",
  borderBottom: "1px solid #ddd",
  cursor: "pointer",
};

const tdStyle = {
  padding: "10px",
};

const deleteBtnStyle = {
  padding: "6px 12px",
  backgroundColor: "#dc3545",
  color: "white",
  border: "none",
  borderRadius: "4px",
  marginRight: "8px",
  cursor: "pointer",
};

const editBtnStyle = {
  padding: "6px 12px",
  backgroundColor: "#007bff",
  color: "white",
  border: "none",
  borderRadius: "4px",
  cursor: "pointer",
};

const paginationBtnStyle = {
  padding: "6px 12px",
  backgroundColor: "#007bff",
  color: "white",
  border: "none",
  borderRadius: "4px",
  margin: "0 5px",
  cursor: "pointer",
  minWidth: "70px",
};

export default Inventory;
