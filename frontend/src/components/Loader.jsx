
import { LoaderCircle } from "lucide-react";

function Loader({ message = "Loading...", fullScreen = false }) {
  return (
    <div
      className={`app-loader ${fullScreen ? "loader-fullscreen" : ""}`}
    >
      <LoaderCircle className="loader-icon" size={40} />

      <p>{message}</p>
    </div>
  );
}

export default Loader;
