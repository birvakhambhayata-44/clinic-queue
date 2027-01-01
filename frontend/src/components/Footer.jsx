
import { APP_NAME } from "../utils/constants";

function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="app-footer">
      <p>
        © {currentYear} {APP_NAME}. All Rights Reserved.
      </p>

      <span>
        Clinic Queue Management System
      </span>
    </footer>
  );
}

export default Footer;
