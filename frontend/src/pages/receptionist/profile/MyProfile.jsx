
import { useEffect, useState } from "react";
import { UserRound, Mail, Phone, Save, Lock } from "lucide-react";
import { Link } from "react-router-dom";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import { validateEmail, validateMobile, validateName } from "../../../utils/validation";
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
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        email: user.email || "",
        mobile: user.mobile || "",
      });
      setLoading(false);
    }
  }, [user]);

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

      const response = await api.put("/auth/profile", formData);

      showNotification(
        response.data?.message || "Profile updated successfully.",
        "success"
      );
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to update profile.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loader message="Loading profile..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p>View and update your personal information.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-card-header">
          <div className="profile-avatar">
            <UserRound size={35} />
          </div>

          <div>
            <h2>{formData.name || "Receptionist"}</h2>
            <p>Receptionist Account</p>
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
                placeholder="Enter your name"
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
                placeholder="Enter your email"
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
                placeholder="Enter your mobile number"
                required
              />
            </div>
          </div>

          <div className="form-actions">
            <Link
              to="/receptionist/change-password"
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
