import { Card } from "primereact/card";

import * as Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import { useCallback, useEffect, useState, useRef } from "react";
import fetchApi from "../../helpers/fetchApi";
import { Dialog } from 'primereact/dialog';
import { useDispatch } from "react-redux";
import { Calendar } from "primereact/calendar";
import moment from "moment";
import { ProgressBar } from "primereact/progressbar";
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions";
import Loading from "../app/Loading";
import Dashboardpartieun from "./Dashboardpartieun";
import DashboardpartieDeux from "./DashboardpartieDeux";
import DashboardMedicamentslesplusVendus from "./DashboardMedicamentslesplusVendus";

export default function Dashboard({ dates, loading, setLoading, refresh }) {
  const [coutTotal, setCoutTotal] = useState(null);
  const [revenu, setRevenu] = useState(null);
  const [profitBrut, setProfitBrut] = useState(null);
  const [dette, setDette] = useState(null);

  const fetchrapportValeurStock = useCallback(async () => {
    try {
      setLoading(true)
      var url = '/rapport/dashbord/findCoutRevenuProfitDette?'
      if (dates) {
        const startDate = dates;
        if (startDate) {
          url += `startDate= ${startDate.toString()}&`;
        }
      }

      const res = await fetchApi(url)
      setCoutTotal(Number(res.result.CoutTotalVendu) || 0);
      setRevenu(Number(res.result.RevenuTot) || 0);
      setProfitBrut(Number(res.result.ProfitBrut) || 0);
      setDette(Number(res.result.DetteData) || 0);

    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
    }
  }, [dates, refresh])


  useEffect(() => {
    fetchrapportValeurStock()
  }, [dates, refresh])


  return (
    <div className="layout-content">
      <div className="grid ">
        <div className="col-12 md:col-6 xl:col-3 mobilecolo">
          <div className="card h-full text-light" style={{ background: 'linear-gradient(rgba(12 12 13 / 90%), rgba(99, 102, 241, 0.30))', fontWeight: 'bold' }}>
            <span className="font-semibold text-lg mobilecolotitre">Coût total des ventes</span>
            <div className="flex justify-content-between align-items-start mt-3">
              <img src="../images/revenu.png" alt="" className="img-mobile " style={{ height: '40px', width: '40px' }} />
              <div className="w-6">

                <h4 className="ml-0 mb-0 dashboard-title coutmobile" >{coutTotal !== null ? coutTotal.toLocaleString('fr') : 0} Fbu</h4>

              </div>
              <div className="w-4">
                <svg width="100%" viewBox="0 0 258 96" fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 93.9506L4.5641 94.3162C8.12821 94.6817 15.2564 95.4128 22.3846 89.6451C29.5128 83.8774 36.641 71.6109 43.7692 64.4063C50.8974 57.2018 58.0256 55.0592 65.1538 58.9268C72.2821 62.7945 79.4103 72.6725 86.5385 73.5441C93.6667 74.4157 100.795 66.2809 107.923 65.9287C115.051 65.5765 122.179 73.0068 129.308 66.8232C136.436 60.6396 143.564 40.8422 150.692 27.9257C157.821 15.0093 164.949 8.97393 172.077 6.43766C179.205 3.9014 186.333 4.86425 193.462 12.0629C200.59 19.2616 207.718 32.696 214.846 31.0487C221.974 29.4014 229.103 12.6723 236.231 5.64525C243.359 -1.38178 250.487 1.29325 254.051 2.63076L257.615 3.96827" stroke="10"

                    style={{ strokeWidth: '4px', stroke: 'var(--primary-color)' }}
                  >
                  </path>
                </svg>
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 md:col-6 xl:col-3 mobilecolo ">
          <div className="card h-full text-light" style={{ background: 'linear-gradient(rgba(111 108 75), rgba(218, 39, 22, 0.30))' }}>
            <span className="font-semibold text-lg mobilecolotitre">Revenu Total</span>
            <div className="flex justify-content-between align-items-start mt-3">
              <img src="../images/bif bleu.png" alt="" className="img-mobile " style={{ height: '40px', width: '40px' }} />
              <div className="w-6">
                <h4 className="ml-0 mb-0 dashboard-title coutmobile">{revenu !== null ? revenu.toLocaleString('fr') : 0} Fbu</h4>
              </div>
              <div className="w-4">
                <svg width="100%" viewBox="0 0 115 41" fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path d="M1 35.6498L2.24444 32.4319C3.48889 29.214 5.97778 22.7782 8.46667 20.3627C10.9556 17.9473 13.4444 19.5522 15.9333 21.7663C18.4222 23.9803 20.9111 26.8035 23.4 30.6606C25.8889 34.5176 28.3778 39.4085 30.8667 37.2137C33.3556 35.0189 35.8444 25.7383 38.3333 26.3765C40.8222 27.0146 43.3111 37.5714 45.8 38.9013C48.2889 40.2311 50.7778 32.3341 53.2667 31.692C55.7556 31.0499 58.2444 37.6628 60.7333 39.4617C63.2222 41.2607 65.7111 38.2458 68.2 34.9205C70.6889 31.5953 73.1778 27.9597 75.6667 23.5955C78.1556 19.2313 80.6444 14.1385 83.1333 13.8875C85.6222 13.6365 88.1111 18.2272 90.6 20.2425C93.0889 22.2578 95.5778 21.6977 98.0667 18.8159C100.556 15.9341 103.044 10.7306 105.533 7.37432C108.022 4.01806 110.511 2.50903 111.756 1.75451L113 1"
                    style={{ strokeWidth: '3px', stroke: 'var(--primary-color)' }}>
                  </path>
                </svg>
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 md:col-6 xl:col-3 mobilecolo">
          <div className="card h-full text-light" style={{ background: 'linear-gradient(rgba(79 ,82 ,79, 0.90), rgba(18 ,9 ,117, 0.30))' }}>

            <span className="font-semibold text-lg mobilecolotitre">Profit brut</span>
            <div className="flex justify-content-between align-items-start mt-3">
              <img src="../images/billet blanc.png" alt="" className="img-mobile " style={{ height: '40px', width: '40px' }} />
              <div className="w-6">
                <h4 className="ml-0 mb-0 dashboard-title coutmobile"> {profitBrut !== null ? profitBrut.toLocaleString('fr') : 0} Fbu </h4>
              </div>
              <div className="w-4">
                <svg width="100%" viewBox="0 0 115 41" fill="none"
                  xmlns="http://www.w3.org/2000/svg">
                  <path d="M1.5 1L2.74444 2.61495C3.98889 4.2299 6.47778 7.4598 8.96667 9.07151C11.4556 10.6832 13.9444 10.6767 16.4333 11.6127C18.9222 12.5487 21.4111 14.4271 23.9 16.6724C26.3889 18.9178 28.8778 21.5301 31.3667 20.1977C33.8556 18.8652 36.3444 13.5878 38.8333 11.3638C41.3222 9.13969 43.8111 9.96891 46.3 11.9894C48.7889 14.0099 51.2778 17.2217 53.7667 16.2045C56.2556 15.1873 58.7444 9.9412 61.2333 11.2783C63.7222 12.6155 66.2111 20.5359 68.7 21.4684C71.1889 22.401 73.6778 16.3458 76.1667 16.0009C78.6556 15.6561 81.1444 21.0217 83.6333 24.2684C86.1222 27.515 88.6111 28.6428 91.1 27.4369C93.5889 26.2311 96.0778 22.6916 98.5667 22.7117C101.056 22.7317 103.544 26.3112 106.033 29.7859C108.522 33.2605 111.011 36.6302 112.256 38.3151L113.5 40"
                    style={{ strokeWidth: '3px', stroke: 'var(--pink-500)' }}>
                  </path>
                </svg>
              </div>
            </div>
          </div>
        </div>
        <div className="col-12 md:col-6 xl:col-3 mobilecolo ">
          <div className="card h-full text-light" style={{ background: 'linear-gradient(rgba(164 ,163, 159 , 0.90), rgba(241, 49, 83, 0.30))' }}>
            <span className="font-semibold text-lg mobilecolotitre">Dette</span>
            <div className="flex justify-content-between align-items-start mt-3">
              <img src="../images/billet bleu.png" alt="" className="img-mobile " style={{ height: '40px', width: '40px' }} />
              <div className="w-6">
                <h4 className="ml-0 mb-0 dashboard-title coutmobile">{dette !== null ? dette.toLocaleString('fr') : 0} Fbu </h4>
              </div>
              <div className="w-4" >
                <svg width="100%" viewBox="0 0 103 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M0.5 22.7464L2 23C3.40972 23.1524 5.42201 18.0581 8.95833 16.9517C12 16 14.5972 23.4341 17.4167 
                  20.4309C20.2361 17.4277 19 9.50002 25.5 9.50002C31 9.50002 30 4.00002 33 4.00002C35.8428 4.00002
                  40 13 42.7917 11.0655C47.3252 7.92391 48.4306 14.016 51.25 11.4384C54.0694 8.86075 56.5 12.5 59.7083
                    8.22399C63.3559 3.36252 65.4888 0.499985 68.5 0.499985C73 0.499985 73.5 7.00001 78.5 6.5C84.9677 5.85322 
                    82.2931 2.58281 85 1.50002C87.5 0.500003 90.7222 11.8656 93.5417 8.93639C97.5 4.00002 99.1806 7.12226 
                    100.59 7.6798L102 8.23734"  style={{ strokeWidth: '3px', stroke: "#6366F1" }} ></path>
                </svg>
              </div>
            </div>
          </div>
        </div>
        <Dashboardpartieun dates={dates} loading={loading} setLoading={setLoading} refresh={refresh} />
        <DashboardMedicamentslesplusVendus dates={dates} loading={loading} setLoading={setLoading} refresh={refresh} />
      </div>
    </div>
  )
}



