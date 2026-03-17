
import DashboardMelleurFournisseurs from "./DashboardMelleurFournisseurs";
import StatistiquesRevenu from "./StatistiquesRevenu";
import PaiementsVentes from "./PaiementsVentes";

export default function Dashboardpartieun({ dates, loading, setLoading, refresh }) {
  return (
    <>
      <div className="col-12 md:col-9 tablette">
        <div className="card h-full">
          <StatistiquesRevenu dates={dates} loading={loading} setLoading={setLoading} refresh={refresh} />
          <div className="flex justify-content-between mobiledata">
            <div className="xl:col-5">
              <PaiementsVentes dates={dates} loading={loading} setLoading={setLoading} refresh={refresh} />
            </div>

            {/* <div className="xl:col-5">
              <RevenuparMotifvente dates={dates} loading={loading} setLoading={setLoading} refresh={refresh} />
            </div> */}
          </div>
        </div>
      </div>
      <DashboardMelleurFournisseurs dates={dates} loading={loading} setLoading={setLoading} refresh={refresh} />
    </>

  )
}













