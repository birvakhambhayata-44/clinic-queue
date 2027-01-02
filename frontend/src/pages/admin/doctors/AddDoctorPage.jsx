
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

import { addDoctor } from "../../../services/doctorService";

function AddDoctor() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    specialization: "",
    qualification: "",
    fees: "",
    isAvailable: true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const missingFields = [
      ["Doctor name", formData.name],
      ["Email address", formData.email],
      ["Mobile number", formData.mobile],
      ["Temporary password", formData.password],
      ["Specialization", formData.specialization],
      ["Qualification", formData.qualification],
      ["Consultation fees", formData.fees],
    ]
      .filter(([, value]) => value === "" || !String(value).trim())
      .map(([label]) => label);

    if (missingFields.length > 0) {
      setError(`Please fill in: ${missingFields.join(", ")}.`);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (Number(formData.fees) < 0) {
      setError("Consultation fees cannot be negative.");
      return;
    }

    try {
      setLoading(true);

      await addDoctor({
        name: formData.name,
        email: formData.email,
        mobile: formData.mobile,
        password: formData.password,
        specialization: formData.specialization,
        qualification: formData.qualification,
        fees: Number(formData.fees),
        isavailable: formData.isAvailable,
      });

      alert("Doctor added successfully.");
      navigate("/admin/doctors");
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Unable to add doctor.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Add Doctor</h1>
          <p>Register a new doctor in your clinic.</p>
        </div>

        <Link to="/admin/doctors" className="btn btn-secondary">
          Back to Doctors
        </Link>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <div className="form-card">
        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            <div className="form-group">
              <label htmlFor="name">Doctor Name *</label>
              <input
                id="name"
                name="name"
                type="text"
                placeholder="Enter doctor name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter email address"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="mobile">Mobile Number *</label>
              <input
                id="mobile"
                name="mobile"
                type="tel"
                maxLength={10}
                placeholder="Enter mobile number"
                value={formData.mobile}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Temporary Password *</label>
              <input
                id="password"
                name="password"
                type="password"
                minLength={6}
                placeholder="Create a password for the doctor"
                value={formData.password}
                onChange={handleChange}
                required
              />
            </div>


            <div className="form-group">
              <label htmlFor="specialization">Specialization *</label>
              <input
                id="specialization"
                name="specialization"
                type="text"
                placeholder="e.g. Cardiologist"
                value={formData.specialization}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="qualification">Qualification *</label>
              <input
                id="qualification"
                name="qualification"
                type="text"
                placeholder="e.g. MBBS, MD"
                value={formData.qualification}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="fees">Consultation Fees (₹) *</label>
              <input
                id="fees"
                name="fees"
                type="number"
                min="0"
                placeholder="Enter consultation fees"
                value={formData.fees}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Doctor Availability</label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="isAvailable"
                  checked={formData.isAvailable}
                  onChange={handleChange}
                />
                Doctor is available
              </label>
            </div>

          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? "Saving..." : "Add Doctor"}
            </button>

            <Link to="/admin/doctors" className="btn btn-secondary">
              Cancel
            </Link>
          </div>

        </form>
      </div>

    </div>
  );
}

export default AddDoctor;
