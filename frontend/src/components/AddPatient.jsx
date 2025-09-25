import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const AddPatient = () => {
  const [formData, setFormData] = useState({
    name: "",
    disease: "",
    prescription: "",
    nextAppointment: "",
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://localhost:4000/api/v1/inventory/new", formData, {
        withCredentials: true,
      });
      toast.success("Patient added successfully!");
      navigate("/inventory");
    } catch (error) {
      toast.error("Error adding patient.");
      console.error(error);
    }
  };

  return (
    <div style={{ padding: "2rem" }}>
      <h2>Add New Patient</h2>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
        <input type="text" name="name" placeholder="Patient Name" onChange={handleChange} required />
        <input type="text" name="disease" placeholder="Disease" onChange={handleChange} required />
        <input type="text" name="prescription" placeholder="Prescription" onChange={handleChange} required />
        <input type="date" name="nextAppointment" onChange={handleChange} required />
        <button type="submit">Add Patient</button>
      </form>
    </div>
  );
};

export default AddPatient;
