import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { toast } from "react-toastify";

const EditPatient = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    patientId: "",
    name: "",
    age: "",
    gender: "",
    contactInfo: "",
    allergies: "",
    medicalHistory: "",
    prescriptions: "",
    doctorNotes: ""
  });

  useEffect(() => {
    axios
      .get(`http://localhost:4000/api/v1/patient/${id}`)
      .then((res) => {
        // Assuming the API returns patient object in res.data.patient
        setFormData(res.data.patient);
      })
      .catch(() => {
        toast.error("Failed to load patient.");
      });
  }, [id]);

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.put(
        `http://localhost:4000/api/v1/patient/${id}`,
        formData,
        { withCredentials: true }
      );
      toast.success("Patient updated!");
      navigate("/inventory");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed.");
    }
  };

  return (
    <section className="page">
      <section className="container form-component add-admin-form">
        <img src="/logo.png" alt="logo" className="logo" />
        <h1 className="form-title">EDIT PATIENT</h1>
        <form onSubmit={handleSubmit}>
          <div>
            <input
              type="text"
              name="patientId"
              placeholder="Patient ID"
              value={formData.patientId}
              onChange={handleChange}
              required
              disabled // assuming patientId is not editable
            />
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <input
              type="number"
              name="age"
              placeholder="Age"
              value={formData.age}
              onChange={handleChange}
              required
            />
            <select
              name="gender"
              value={formData.gender}
              onChange={handleChange}
              required
            >
              <option value="">Select Gender</option>
              <option value="Male">Male</option>
              <option value="Female">Female</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <input
              type="text"
              name="contactInfo"
              placeholder="Contact Info"
              value={formData.contactInfo}
              onChange={handleChange}
              required
            />
            <input
              type="text"
              name="allergies"
              placeholder="Allergies"
              value={formData.allergies}
              onChange={handleChange}
            />
          </div>
          <div>
            <input
              type="text"
              name="medicalHistory"
              placeholder="Medical History"
              value={formData.medicalHistory}
              onChange={handleChange}
            />
            <input
              type="text"
              name="prescriptions"
              placeholder="Prescriptions"
              value={formData.prescriptions}
              onChange={handleChange}
            />
          </div>
          <div>
            <input
              type="text"
              name="doctorNotes"
              placeholder="Doctor Notes"
              value={formData.doctorNotes}
              onChange={handleChange}
            />
          </div>
          <div style={{ justifyContent: "center", alignItems: "center" }}>
            <button type="submit">UPDATE PATIENT</button>
          </div>
        </form>
      </section>
    </section>
  );
};

export default EditPatient;
