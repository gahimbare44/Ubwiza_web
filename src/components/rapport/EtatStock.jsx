import { Card } from "primereact/card";

import * as Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import { useCallback, useEffect, useState, useRef } from "react";
import fetchApi from "../../helpers/fetchApi";
import moment from "moment";

export default function EtatStock({ dates, loading, setLoading, refresh }) {


  const [revenutotalmoisrecent, setRevenutotalmoisrecent] = useState([])
  const [revenutotalmoisEncours, setRevenutotalmoisEncours] = useState([])

  //stock perimes et rupture
  const fetchStockPerimesRupture = useCallback(async () => {
    try {
      setLoading(true)
      var url = '/rapport/dashbord/counterMedicamentsPerimes?'
      const res = await fetchApi(url)
      console.log(res, 'resresresresresrPERIMESesresres');
      // const resultdata = res.result
      // const revenutotatparmoiEncours = resultdata.montantTotalData.reduce((total, revenutota) => {
      //   if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
      //     return total + parseFloat(revenutota.QUANTITE) * parseFloat(revenutota.PRIX_UNIT);
      //   }
      //   return total;
      // }, 0);

      // setRevenutotalmoisEncours(revenutotatparmoiEncours)
    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
    }
  }, [refresh])


  useEffect(() => {
    fetchStockPerimesRupture()
  }, [refresh])


  return (

    <>

      <div className="col-12 xl:col-3">
        <div className="card h-full">
          <div className="">
            <div className="card  justify-content-center align-items-center">
              <span className="font-semibold text-lg">Perimes</span>
              <h4 className="ml-0 mb-0 dashboard-title text-danger mt-1">
                {/* {revenutotalmoisrecent ? parseFloat(revenutotalmoisrecent).toLocaleString('fr') : 0} Fbu */}
              </h4>
            </div>

            <div className="card d-flex justify-content-center align-items-center ">
              <span className="font-semibold text-lg ">Rupture du stock</span>
              <h4 className="ml-0 mb-0 dashboard-title text-danger mt-1">
                {/* {revenutotalmoisEncours ? parseFloat(revenutotalmoisEncours).toLocaleString('fr') : 0} Fbu */}
              </h4>
            </div>
          </div>
        </div>
      </div>

    </>



  )
}













