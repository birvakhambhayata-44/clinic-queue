
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  UserRound,
  Mail,
  Phone,
  MapPin,
  CalendarDays,
  Droplet,
  Save,
  LockKeyhole,
} from "lucide-react";

import api from "../../../services/api";
import Loader from "../../../components/Loader";
import { useAuth } from "../../../hooks/useAuth";
import { useNotification } from "../../../context/NotificationContext";
import {
  validateEmail,
  validateMobile,
  validateName,
} from "../../../utils/validation";
import { GENDER_OPTIONS, BLOOD_GROUPS } from "../../../utils/constants";

function MyProfile() {
  const { user } = useAuth();
  const { showNotification } = useNotification();

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    mobile: "",
    gender: "",
    age: "",
    bloodGroup: "",
    dateOfBirth: "",
    address: "",
  });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const response = await api.get("/patients/profile/me");

      const data =
        response.data?.data?.patient ||
        response.data?.data ||
        response.data;

      setFormData({
        name: data.name || user?.name || "",
        email: data.email || user?.email || "",
        mobile: data.mobile || data.phone || "",
        gender: data.gender || "",
        age: data.age ?? "",
        bloodGroup: data.bloodGroup || "",
        dateOfBirth: data.dateOfBirth
          ? String(data.dateOfBirth).split("T")[0]
          : "",
        address: data.address || "",
      });
    } catch (error) {
      showNotification(
        error.response?.data?.message ||
          "Failed to load profile information.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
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

    if (
      formData.age !== "" &&
      (Number(formData.age) < 0 ||
        Number(formData.age) > 120)
    ) {
      showNotification("Please enter a valid age.", "error");
      return;
    }

    try {
      setSaving(true);

      await api.put("/patients/profile/me", {
        ...formData,
        age: formData.age === "" ? null : Number(formData.age),
      });

      showNotification(
        "Profile updated successfully.",
        "success"
      );

      await fetchProfile();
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
    return <Loader message="Loading your profile..." />;
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>My Profile</h1>
          <p>View and update your personal information.</p>
        </div>

        <Link
          to="/patient/change-password"
          className="btn-secondary"
        >
          <LockKeyhole size={17} />
          Change Password
        </Link>
      </div>

      <div className="profile-card">
        <div className="profile-card-header">
          <div className="profile-avatar">
            <UserRound size={35} />
          </div>

          <div>
            <h2>{formData.name || "Patient"}</h2>
            <p>Patient Account</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <h3 className="form-section-title">
            Personal Information
          </h3>

          <div className="form-grid">
            <div className="form-group">
              <label>
                <UserRound size={15} /> Full Name *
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
                <Mail size={15} /> Email Address *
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
                <Phone size={15} /> Mobile Number *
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
              <label>Gender</label>
              <select
                name="gender"
                value={formData.gender}
                onChange={handleChange}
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
              <label>Age</label>
              <input
                type="number"
                name="age"
                min="0"
                max="120"
                value={formData.age}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>
                <Droplet size={15} /> Blood Group
              </label>
              <select
                name="bloodGroup"
                value={formData.bloodGroup}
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
              <label>
                <CalendarDays size={15} /> Date of Birth
              </label>
              <input
                type="date"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
              />
            </div>

            <div className="form-group form-full-width">
              <label>
                <MapPin size={15} /> Address
              </label>
              <textarea
                name="address"
                rows="3"
                value={formData.address}
                onChange={handleChange}
                placeholder="Enter your address..."
              />
            </div>
          </div>

          <div className="form-actions">
            <button
              type="submit"
              className="btn-primary"
              disabled={saving}
            >
              <Save size={17} />
              {saving ? "Saving..." : "Update Profile"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default MyProfile;
