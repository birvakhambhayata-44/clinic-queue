
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  Stethoscope,
  GraduationCap,
  Save,
  Lock,
} from "lucide-react";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import {
  validateEmail,
  validateMobile,
  validateName,
} from "../../../utils/validation";
import { useAuth } from "../../../hooks/useAuth";
import { useNotification } from "../../../context/NotificationContext";

function MyProfile() {
  const { user } = useAuth();
  const { showNotification } = useNotification();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    specialization: "",
    qualification: "",
  });

  useEffect(() => {
    fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await api.get("/doctors/my-profile");
      const data = response.data?.data || response.data;

      setFormData({
        name: data.name || data.userid?.name || user?.name || "",
        email: data.userid?.email || user?.email || "",
        mobile: data.userid?.mobile || user?.mobile || "",
        specialization: data.specialization || "",
        qualification: data.qualification || "",
      });
    } catch (error) {
      // Use authenticated user information as a fallback.
      setFormData((prev) => ({
        ...prev,
        name: user?.name || "",
        email: user?.email || "",
        mobile: user?.mobile || "",
      }));
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateName(formData.name)) {
      showNotification("Please enter a valid name.", "error");
      return;
    }

    if (!validateEmail(formData.email)) {
      showNotification("Please enter a valid email.", "error");
      return;
    }

    if (!validateMobile(formData.mobile)) {
      showNotification("Please enter a valid mobile number.", "error");
      return;
    }

    try {
      setSaving(true);

      const response = await api.put(
        "/doctors/my-profile",
        formData
      );

      showNotification(
        response.data?.message ||
          "Doctor profile updated successfully.",
        "success"
      );

      await fetchProfile();
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to update doctor profile.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading doctor profile..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p>View and update your professional information.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-card-header">
          <div className="profile-avatar">
            <Stethoscope size={35} />
          </div>

          <div>
            <h2>Dr. {formData.name || "Doctor"}</h2>
            <p>Doctor Account</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label>
                <UserRound size={16} /> Full Name *
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>
                <Mail size={16} /> Email Address *
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>
                <Phone size={16} /> Mobile Number *
              </label>

              <input
                type="tel"
                name="mobile"
                value={formData.mobile}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>
                <Stethoscope size={16} /> Specialization
              </label>

              <input
                type="text"
                name="specialization"
                value={formData.specialization}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>
                <GraduationCap size={16} /> Qualification
              </label>

              <input
                type="text"
                name="qualification"
                value={formData.qualification}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-actions">
            <Link
              to="/doctor/change-password"
              className="btn-secondary"
            >
              <Lock size={17} />
              Change Password
            </Link>

            <button
              type="submit"
              className="btn-primary"
              disabled={saving}
            >
              <Save size={18} />
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MyProfile;
