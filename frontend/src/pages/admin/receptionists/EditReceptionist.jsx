
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { UserRound, Save, ArrowLeft } from "lucide-react";

import api from "../../../services/api";
import { getAllClinics } from "../../../services/clinicService";
import Loader from "../../../components/Loader";
import {
  validateEmail,
  validateMobile,
  validateName,
} from "../../../utils/validation";

function EditReceptionist() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [errors, setErrors] = useState({});

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    clinicId: "",
    isActive: true,
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [receptionistResponse, clinicResponse] = await Promise.all([
          api.get(`/receptionists/${id}`),
          getAllClinics(),
        ]);

        const receptionistData =
          receptionistResponse.data?.data || receptionistResponse.data;

        const receptionist =
          receptionistData.receptionist || receptionistData;

        const clinicData =
          clinicResponse.data?.data || clinicResponse.data || [];

        setClinics(
          Array.isArray(clinicData)
            ? clinicData
            : clinicData.clinics || []
        );

        setFormData({
          name: receptionist.name || "",
          email: receptionist.email || "",
          mobile: receptionist.mobile || "",
          clinicId:
            receptionist.clinicId?._id ||
            receptionist.clinicId ||
            receptionist.clinic?._id ||
            "",
          isActive: receptionist.isActive ?? true,
        });
      } catch (err) {
        setError(err?.message || "Unable to load receptionist details.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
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

    if (!validateName(formData.name)) {
      newErrors.name = "Enter a valid receptionist name.";
    }

    if (!validateEmail(formData.email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (!validateMobile(formData.mobile)) {
      newErrors.mobile = "Enter a valid 10-digit mobile number.";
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

      await api.put(`/receptionists/${id}`, {
        ...formData,
        name: formData.name.trim(),
        email: formData.email.trim(),
        mobile: formData.mobile.trim(),
      });

      navigate("/admin/receptionists");
    } catch (err) {
      setError(err?.message || "Unable to update receptionist.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading receptionist details..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Edit Receptionist</h1>
          <p>Update receptionist account information.</p>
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
          <UserRound size={20} />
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
              placeholder="Enter email address"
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
              placeholder="Enter mobile number"
            />
            {errors.mobile && (
              <small className="error-text">{errors.mobile}</small>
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
            {saving ? "Updating..." : "Update Receptionist"}
          </button>

        </div>

      </form>
    </div>
  );
}

export default EditReceptionist;
