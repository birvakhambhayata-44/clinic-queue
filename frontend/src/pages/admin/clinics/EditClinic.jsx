
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Building2, Save, ArrowLeft } from "lucide-react";

import {
  getClinicById,
  updateClinic,
} from "../../../services/clinicService";

import Loader from "../../../components/Loader";

function EditClinic() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    description: "",
    isActive: true,
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchClinic = async () => {
      try {
        setLoading(true);

        const response = await getClinicById(id);
        const clinic = response.data?.data || response.data;

        setFormData({
          name: clinic.name || "",
          email: clinic.email || "",
          mobile: clinic.mobile || clinic.phone || "",
          address: clinic.address || "",
          city: clinic.city || "",
          state: clinic.state || "",
          pincode: clinic.pincode || "",
          description: clinic.description || "",
          isActive: clinic.isActive ?? true,
        });
      } catch (err) {
        setError(err?.message || "Unable to load clinic details.");
      } finally {
        setLoading(false);
      }
    };

    fetchClinic();
  }, [id]);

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

    if (!formData.name.trim()) {
      newErrors.name = "Clinic name is required.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!/^[6-9]\d{9}$/.test(formData.mobile)) {
      newErrors.mobile = "Enter a valid 10-digit mobile number.";
    }

    if (!formData.address.trim()) {
      newErrors.address = "Address is required.";
    }

    if (!formData.city.trim()) {
      newErrors.city = "City is required.";
    }

    if (!formData.state.trim()) {
      newErrors.state = "State is required.";
    }

    if (!/^\d{6}$/.test(formData.pincode)) {
      newErrors.pincode = "Enter a valid 6-digit pincode.";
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

      await updateClinic(id, {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile.trim(),
      });

      navigate("/admin/clinics");
    } catch (err) {
      setError(err?.message || "Unable to update clinic.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading clinic details..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Edit Clinic</h1>
          <p>Update clinic information.</p>
        </div>

        <button
          type="button"
          className="btn btn-secondary"
          onClick={() => navigate("/admin/clinics")}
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
          <Building2 size={20} />
          <h3>Clinic Information</h3>
        </div>

        <div className="form-grid">

          <div className="form-group">
            <label>Clinic Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
            />
            {errors.name && <small className="error-text">{errors.name}</small>}
          </div>

          <div className="form-group">
            <label>Email Address *</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
            />
            {errors.email && <small className="error-text">{errors.email}</small>}
          </div>

          <div className="form-group">
            <label>Mobile Number *</label>
            <input
              type="tel"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              maxLength="10"
            />
            {errors.mobile && <small className="error-text">{errors.mobile}</small>}
          </div>

          <div className="form-group">
            <label>City *</label>
            <input
              type="text"
              name="city"
              value={formData.city}
              onChange={handleChange}
            />
            {errors.city && <small className="error-text">{errors.city}</small>}
          </div>

          <div className="form-group">
            <label>State *</label>
            <input
              type="text"
              name="state"
              value={formData.state}
              onChange={handleChange}
            />
            {errors.state && <small className="error-text">{errors.state}</small>}
          </div>

          <div className="form-group">
            <label>Pincode *</label>
            <input
              type="text"
              name="pincode"
              value={formData.pincode}
              onChange={handleChange}
              maxLength="6"
            />
            {errors.pincode && <small className="error-text">{errors.pincode}</small>}
          </div>

          <div className="form-group form-full-width">
            <label>Full Address *</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows="3"
            />
            {errors.address && <small className="error-text">{errors.address}</small>}
          </div>

          <div className="form-group form-full-width">
            <label>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="3"
            />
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
            Active Clinic
          </label>
        </div>

        <div className="form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => navigate("/admin/clinics")}
          >
            Cancel
          </button>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={saving}
          >
            <Save size={18} />
            {saving ? "Updating..." : "Update Clinic"}
          </button>
        </div>

      </form>
    </div>
  );
}

export default EditClinic;
