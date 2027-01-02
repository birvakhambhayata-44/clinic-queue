import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarCheck,
  Clock3,
  HeartPulse,
  Stethoscope,
  UsersRound,
} from "lucide-react";

const features = [
  {
    icon: CalendarCheck,
    title: "Book with ease",
    description: "Choose a doctor and request an appointment in a few simple steps.",
  },
  {
    icon: Clock3,
    title: "Follow your queue",
    description: "Check your token and keep track of your place before your visit.",
  },
  {
    icon: UsersRound,
    title: "One connected clinic",
    description: "Patients, doctors, and the reception desk stay in sync.",
  },
];

function Home() {
  return (
    <main className="home-page">
      <header className="home-nav">
        <Link className="home-brand" to="/" aria-label="Clinic Queue home">
          <span className="home-brand-icon"><HeartPulse size={22} /></span>
          <span>Clinic Queue</span>
        </Link>
        <nav className="home-nav-actions" aria-label="Main navigation">
          <Link className="home-login-link" to="/login">Log in</Link>
          <Link className="home-nav-cta" to="/register">Patient registration <ArrowRight size={16} /></Link>
        </nav>
      </header>

      <section className="home-hero">
        <div className="home-hero-copy">
          <span className="home-eyebrow"><span /> YOUR CLINIC, MADE SIMPLE</span>
          <h1>Care visits with a <em>clearer place in line.</em></h1>
          <p className="home-hero-description">
            Book an appointment, keep your queue token close, and know what to expect before you arrive.
          </p>
          <div className="home-hero-actions">
            <Link className="home-primary-button" to="/register">Get started <ArrowRight size={18} /></Link>
            <Link className="home-secondary-button" to="/login">Sign in to your account</Link>
          </div>
          <div className="home-trust-note">
            <span className="home-trust-icon"><Stethoscope size={17} /></span>
            <span>Appointment and queue information in one place</span>
          </div>
        </div>

        <div className="home-hero-visual" aria-label="Clinic queue preview">
          <div className="home-orbit home-orbit-one" />
          <div className="home-orbit home-orbit-two" />
          <div className="home-visual-glow" />
          <div className="home-preview-card">
            <div className="home-preview-topline">
              <span className="home-preview-symbol"><HeartPulse size={20} /></span>
              <span className="home-preview-label">TODAY AT YOUR CLINIC</span>
              <span className="home-live-dot" />
            </div>
            <div className="home-preview-doctor">
              <div className="home-doctor-avatar"><Stethoscope size={24} /></div>
              <div><strong>Your care team</strong><span>Appointments & queue</span></div>
            </div>
            <div className="home-preview-divider" />
            <div className="home-token-row">
              <div><span className="home-token-caption">YOUR TOKEN</span><strong>#08</strong></div>
              <div className="home-token-status"><span /> Queue tracking</div>
            </div>
            <div className="home-queue-track"><span /></div>
            <div className="home-preview-foot"><span>Stay updated on your visit</span><Clock3 size={16} /></div>
          </div>
          <div className="home-floating-note"><span className="home-note-check">✓</span><div><strong>Simple to follow</strong><span>From booking to check-in</span></div></div>
          <div className="home-visual-spark home-spark-a">✳</div>
          <div className="home-visual-spark home-spark-b">✦</div>
        </div>
      </section>

      <section className="home-features" aria-labelledby="home-features-title">
        <div className="home-section-heading">
          <span>MADE FOR YOUR VISIT</span>
          <h2 id="home-features-title">A smoother way to manage clinic visits</h2>
        </div>
        <div className="home-feature-grid">
          {features.map(({ icon: Icon, title, description }, index) => (
            <article className="home-feature-card" key={title}>
              <div className={`home-feature-icon home-feature-icon-${index + 1}`}><Icon size={22} /></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <footer className="home-footer">
        <span>© {new Date().getFullYear()} Clinic Queue</span>
        <span>Better visits begin with a little more clarity.</span>
      </footer>
    </main>
  );
}

export default Home;
