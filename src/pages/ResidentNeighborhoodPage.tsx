import { Link, useNavigate } from "react-router-dom";
import { NeighborhoodPicker } from "../components/NeighborhoodPicker";
import { ArrowLeftIcon } from "../components/icons";
import { useAppStore } from "../store/useAppStore";

export function ResidentNeighborhoodPage() {
  const navigate = useNavigate();
  const selectedNeighborhoodId = useAppStore((s) => s.selectedNeighborhoodId);
  const setSelectedNeighborhood = useAppStore((s) => s.setSelectedNeighborhood);

  return (
    <div className="home-page home-page--picker">
      <div className="home-page__card home-page__card--left">
        <Link to="/" className="merchant-dashboard__switch">
          <ArrowLeftIcon /> Back
        </Link>

        <h1>Where to today?</h1>
        <p>Pick a neighborhood on the map or search. You can switch anytime from Explore.</p>
        <NeighborhoodPicker
          currentId={selectedNeighborhoodId}
          showProgress
          onSelect={(id) => {
            setSelectedNeighborhood(id);
            navigate("/app");
          }}
        />
      </div>
    </div>
  );
}
