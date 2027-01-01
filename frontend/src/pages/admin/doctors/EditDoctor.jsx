
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  getDoctorById,
  updateDoctor,
} from "../../../services/doctorService";

import { getAllClinics } from "../../../services/clinicService";
import Loader from "../../../components/Loader";

function EditDoctor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    clinicId: "",
    specialization: "",
    qualification: "",
    fees: "",
    isAvailable: true,
  });

  const [clinics, setClinics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [doctorResponse, clinicResponse] = await Promise.all([
          getDoctorById(id),
          getAllClinics(),
        ]);

        const doctor =
          doctorResponse.data?.data || doctorResponse.data;

        const clinicData =
          clinicResponse.data?.data || clinicResponse.data || [];

        setClinics(
          Array.isArray(clinicData)
            ? clinicData
            : clinicData.clinics || []
        );

        setFormData({
          name: doctor.name || "",
          clinicId: doctor.clinicId?._id || doctor.clinicId || "",
          specialization: doctor.specialization || "",
          qualification: doctor.qualification || "",
          fees: doctor.fees ?? "",
          isAvailable: doctor.isAvailable ?? doctor.isavalible ?? true,
        });
      } catch (err) {
        setError(err?.message || "Unable to load doctor details.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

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

    if (
      !formData.name.trim() ||
      !formData.clinicId ||
      !formData.specialization.trim() ||
      !formData.qualification.trim() ||
      formData.fees === ""
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    if (Number(formData.fees) < 0) {
      setError("Consultation fees cannot be negative.");
      return;
    }

    try {
      setSaving(true);

      await updateDoctor(id, {
        ...formData,
        fees: Number(formData.fees),
      });

      alert("Doctor updated successfully.");
      navigate("/admin/doctors");
    } catch (err) {
      setError(err?.message || "Unable to update doctor.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading doctor details..." />;
  }

  return (
    <div className="page-container">

      <div className="page-header">
        <div>
          <h1>Edit Doctor</h1>
          <p>Update doctor information.</p>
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
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="clinicId">Clinic *</label>
              <select
                id="clinicId"
                name="clinicId"
                value={formData.clinicId}
                onChange={handleChange}
                required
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
            </div>

            <div className="form-group">
              <label htmlFor="specialization">Specialization *</label>
              <input
                id="specialization"
                name="specialization"
                type="text"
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
              disabled={saving}
            >
              {saving ? "Updating..." : "Update Doctor"}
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

export default EditDoctor;
