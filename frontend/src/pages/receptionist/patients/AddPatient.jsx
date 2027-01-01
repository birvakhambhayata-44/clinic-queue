
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Save, ArrowLeft } from "lucide-react";

import { registerPatient } from "../../../services/patientService";
import Loader from "../../../components/Loader";
import { useNotification } from "../../../context/NotificationContext";
import {
  validateEmail,
  validateMobile,
  validateName,
  validateAge,
} from "../../../utils/validation";
import {
  GENDER_OPTIONS,
  BLOOD_GROUPS,
} from "../../../utils/constants";

function AddPatient() {
  const navigate = useNavigate();
  const { showNotification } = useNotification();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    gender: "",
    age: "",
    bloodGroup: "",
    address: "",
    dateOfBirth: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateName(formData.name)) {
      setError("Please enter a valid patient name.");
      return;
    }

    if (!validateEmail(formData.email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!validateMobile(formData.mobile)) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!formData.bloodGroup) {
      setError("Please select a blood group.");
      return;
    }

    if (!formData.address.trim()) {
      setError("Please enter the patient address.");
      return;
    }

    if (!formData.gender) {
      setError("Please select gender.");
      return;
    }

    if (!validateAge(Number(formData.age))) {
      setError("Please enter a valid age.");
      return;
    }

    try {
      setLoading(true);

      await registerPatient({
        ...formData,
        age: Number(formData.age),
      });

      showNotification("Patient registered successfully.", "success");
      navigate("/receptionist/patients");
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Failed to register patient."
      );
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <Loader message="Registering patient..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Add Patient</h1>
          <p>Register a new patient in the clinic.</p>
        </div>

        <button
          type="button"
          className="btn-secondary"
          onClick={() => navigate("/receptionist/patients")}
        >
          <ArrowLeft size={18} />
          Back
        </button>
      </div>

      <div className="form-card">
        {error && <div className="alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <h3 className="form-section-title">
            Personal Information
          </h3>

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="name">Full Name *</label>
              <input
                id="name"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter patient name"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address *</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter email address"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="mobile">Mobile Number *</label>
              <input
                id="mobile"
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                placeholder="10-digit mobile number"
                maxLength="10"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Password *</label>
              <input
                id="password"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Minimum 8 characters"
                minLength="8"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="gender">Gender *</label>
              <select
                id="gender"
                name="gender"
                value={formData.gender}
                onChange={handleChange}
                required
              >
                <option value="">Select Gender</option>
                {GENDER_OPTIONS.map((gender) => (
                  <option key={gender} value={gender}>
                    {gender}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="age">Age *</label>
              <input
                id="age"
                type="number"
                name="age"
                value={formData.age}
                onChange={handleChange}
                min="0"
                max="120"
                placeholder="Enter age"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="bloodGroup">Blood Group *</label>
              <select
                id="bloodGroup"
                name="bloodGroup"
                value={formData.bloodGroup}
                required
                onChange={handleChange}
              >
                <option value="">Select Blood Group</option>
                {BLOOD_GROUPS.map((group) => (
                  <option key={group} value={group}>
                    {group}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="dateOfBirth">Date of Birth</label>
              <input
                id="dateOfBirth"
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
              />
            </div>

            <div className="form-group form-full-width">
              <label htmlFor="address">Address *</label>
              <textarea
                id="address"
                name="address"
                value={formData.address}
                required
                onChange={handleChange}
                rows="3"
                placeholder="Enter patient address"
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => navigate("/receptionist/patients")}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="btn-primary register-patient-submit"
              disabled={loading}
            >
              <Save size={18} />
              Register Patient
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddPatient;
