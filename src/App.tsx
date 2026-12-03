import type { ComponentType } from "react";
import { Outlet, Route, Routes, useParams } from "react-router-dom";
import { AppShell } from "./components/AppShell";
import { MerchantShell } from "./components/MerchantShell";
import { DeviceFrame } from "./components/DeviceFrame";
import { HomePage } from "./pages/HomePage";
import { ResidentNeighborhoodPage } from "./pages/ResidentNeighborhoodPage";
import { ExplorePage } from "./pages/ExplorePage";
import { BusinessDetailPage } from "./pages/BusinessDetailPage";
import { CollectionPage } from "./pages/CollectionPage";
import { EventsPage } from "./pages/EventsPage";
import { ProfilePage } from "./pages/ProfilePage";
import { MerchantBusinessLayout } from "./components/MerchantBusinessLayout";
import { MerchantLandingPage } from "./pages/MerchantLandingPage";
import { MerchantRegisterPage } from "./pages/MerchantRegisterPage";
import { MerchantClaimPage } from "./pages/MerchantClaimPage";
import { MerchantClaimConfirmPage } from "./pages/MerchantClaimConfirmPage";
import { MerchantDashboardsPage } from "./pages/MerchantDashboardsPage";
import { MerchantOverviewPage } from "./pages/MerchantOverviewPage";
import { MerchantProfilePage } from "./pages/MerchantProfilePage";
import { MerchantMenuPage } from "./pages/MerchantMenuPage";
import { MerchantOffersPage } from "./pages/MerchantOffersPage";
import { MerchantRedemptionsPage } from "./pages/MerchantRedemptionsPage";
import { MerchantReportsPage } from "./pages/MerchantReportsPage";

/** Remounts a business-scoped merchant page (and resets its local state) whenever :businessId changes. */
function keyedByBusinessId(Page: ComponentType) {
  return function KeyedPage() {
    const { businessId } = useParams();
    return <Page key={businessId} />;
  };
}

const MerchantOverviewRoute = keyedByBusinessId(MerchantOverviewPage);
const MerchantProfileRoute = keyedByBusinessId(MerchantProfilePage);
const MerchantMenuRoute = keyedByBusinessId(MerchantMenuPage);
const MerchantOffersRoute = keyedByBusinessId(MerchantOffersPage);
const MerchantRedemptionsRoute = keyedByBusinessId(MerchantRedemptionsPage);
const MerchantReportsRoute = keyedByBusinessId(MerchantReportsPage);

function App() {
  return (
    <DeviceFrame>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/resident" element={<ResidentNeighborhoodPage />} />

        <Route
          element={
            <AppShell>
              <Outlet />
            </AppShell>
          }
        >
          <Route path="/app" element={<ExplorePage />} />
          <Route path="/app/business/:businessId" element={<BusinessDetailPage />} />
          <Route path="/app/collection" element={<CollectionPage />} />
          <Route path="/app/events" element={<EventsPage />} />
          <Route path="/app/profile" element={<ProfilePage />} />
        </Route>

        <Route
          element={
            <MerchantShell>
              <Outlet />
            </MerchantShell>
          }
        >
          <Route path="/merchant" element={<MerchantLandingPage />} />
          <Route path="/merchant/register" element={<MerchantRegisterPage />} />
          <Route path="/merchant/claim" element={<MerchantClaimPage />} />
          <Route path="/merchant/claim/:businessId" element={<MerchantClaimConfirmPage />} />
          <Route path="/merchant/dashboard" element={<MerchantDashboardsPage />} />
          <Route path="/merchant/:businessId" element={<MerchantBusinessLayout />}>
            <Route index element={<MerchantOverviewRoute />} />
            <Route path="profile" element={<MerchantProfileRoute />} />
            <Route path="menu" element={<MerchantMenuRoute />} />
            <Route path="offers" element={<MerchantOffersRoute />} />
            <Route path="redemptions" element={<MerchantRedemptionsRoute />} />
            <Route path="reports" element={<MerchantReportsRoute />} />
          </Route>
        </Route>
      </Routes>
    </DeviceFrame>
  );
}

export default App;
