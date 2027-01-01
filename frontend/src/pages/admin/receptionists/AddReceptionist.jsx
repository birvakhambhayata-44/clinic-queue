
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { UserPlus, Save, ArrowLeft } from "lucide-react";

import api from "../../../services/api";
import { getAllClinics } from "../../../services/clinicService";
import {
  validateEmail,
  validateMobile,
  validatePassword,
  validateName,
} from "../../../utils/validation";
import Loader from "../../../components/Loader";

function AddReceptionist() {
  const navigate = useNavigate();

  const [clinics, setClinics] = useState([]);
  const [loadingClinics, setLoadingClinics] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    clinicId: "",
    isActive: true,
  });

  useEffect(() => {
    const fetchClinics = async () => {
      try {
        const response = await getAllClinics();
        const data = response.data?.data || response.data || [];

        setClinics(
          Array.isArray(data) ? data : data.clinics || []
        );
      } catch (err) {
        setError(err?.message || "Unable to load clinics.");
      } finally {
        setLoadingClinics(false);
      }
    };

    fetchClinics();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!validateName(formData.name)) {
      newErrors.name = "Enter a valid receptionist name.";
    }

    if (!validateEmail(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!validateMobile(formData.mobile)) {
      newErrors.mobile = "Enter a valid 10-digit mobile number.";
    }

    if (!validatePassword(formData.password)) {
      newErrors.password = "Password must contain at least 8 characters.";
    }

    if (!formData.clinicId) {
      newErrors.clinicId = "Please select a clinic.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!validateForm()) return;

    try {
      setSaving(true);

      await api.post("/receptionists", {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile.trim(),
        role: "receptionist",
      });

      navigate("/admin/receptionists");
    } catch (err) {
      setError(err?.message || "Unable to add receptionist.");
    } finally {
      setSaving(false);
    }
  };

  if (loadingClinics) {
    return <Loader message="Loading clinics..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Add Receptionist</h1>
          <p>Create a receptionist account for your clinic.</p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate("/admin/receptionists")}
        >
          <ArrowLeft size={18} />
          Back
        </button>
      </div>

      {error && (
        <div className="alert alert-danger">
          {error}
        </div>
      )}

      <form className="form-card" onSubmit={handleSubmit}>

        <div className="form-section-title">
          <UserPlus size={20} />
          <h3>Receptionist Information</h3>
        </div>

        <div className="form-grid">

          <div className="form-group">
            <label>Full Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter receptionist name"
            />
            {errors.name && (
              <small className="error-text">{errors.name}</small>
            )}
          </div>

          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="receptionist@example.com"
            />
            {errors.email && (
              <small className="error-text">{errors.email}</small>
            )}
          </div>

          <div className="form-group">
            <label>Mobile Number *</label>
            <input
              type="tel"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              maxLength="10"
              placeholder="Enter 10-digit mobile number"
            />
            {errors.mobile && (
              <small className="error-text">{errors.mobile}</small>
            )}
          </div>

          <div className="form-group">
            <label>Password *</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Enter password"
            />
            {errors.password && (
              <small className="error-text">{errors.password}</small>
            )}
          </div>

          <div className="form-group">
            <label>Assign Clinic *</label>
            <select
              name="clinicId"
              value={formData.clinicId}
              onChange={handleChange}
            >
              <option value="">Select Clinic</option>

              {clinics.map((clinic) => (
                <option
                  key={clinic._id || clinic.id}
                  value={clinic._id || clinic.id}
                >
                  {clinic.name}
                </option>
              ))}
            </select>

            {errors.clinicId && (
              <small className="error-text">{errors.clinicId}</small>
            )}
          </div>

        </div>

        <div className="form-group">
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="isActive"
              checked={formData.isActive}
              onChange={handleChange}
            />
            Active Receptionist
          </label>
        </div>

        <div className="form-actions">

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/admin/receptionists")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            <Save size={18} />
            {saving ? "Saving..." : "Save Receptionist"}
          </button>

        </div>

      </form>
    </div>
  );
}

export default AddReceptionist;
    