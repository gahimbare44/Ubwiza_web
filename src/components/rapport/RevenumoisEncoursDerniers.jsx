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
import { RadioButton } from "primereact/radiobutton";
import Dashboardpartieun_un from "./Dashboardpartieun_un";
import DashboardMelleurFournisseurs from "./DashboardMelleurFournisseurs";
import StatistiquesRevenu from "./StatistiquesRevenu";
import PaiementsVentes from "./PaiementsVentes";

export default function RevenumoisEncoursDerniers({ dates, loading, setLoading, refresh }) {


  const [options, setOptions] = useState({})
  const [revenuheursData, setRevenuheursData] = useState({})
  const [viewPointIndex, setViewPointIndex] = useState(null)
  const [viewPointIndex1, setViewPointIndex1] = useState(null)
  const [modalOpen, setModalOpen] = useState(false);
  const [modalOpen1, setModalOpen1] = useState(false);
  const [statuts, setStatuts] = useState(null)
  const [optionsWeeks, setOptionsWeeks] = useState({})
  const [revenuWeeksData, setRevenuWeeksData] = useState({})
  const [optionsMois, setOptionsMois] = useState({})
  const [revenuMoisData, setRevenuMoisData] = useState({})
  const [optionsAnnee, setOptionsAnnee] = useState({})
  const [revenuAnneeData, setRevenuAnneeData] = useState({})
  const [revenutotalmoisrecent, setRevenutotalmoisrecent] = useState([])
  const [revenutotalmoisEncours, setRevenutotalmoisEncours] = useState([])





  // const [selectedIngredient, setSelectedIngredient] = useState('Aujourd\'hui'); // État pour l'élément sélectionné
  // const ingredients = [
  //   { code: 0, name: 'Aujourd\'hui' },
  //   { code: 1, name: 'Semaine' },
  //   { code: 2, name: 'Mois' },
  //   { code: 3, name: 'Année' }
  // ];

  // //evenement pour les  revenus payes par heure
  // const handleterminesPress = (e) => {
  //   const index = e.point.index
  //   setViewPointIndex(index)
  //   setStatuts([IDS_COURSE_STATUS.COURSE_TERMINE, IDS_COURSE_STATUS.TERMINE_PAR_ADMIN])
  // }
  // useEffect(() => {
  //   if (viewPointIndex != null) {
  //     const categories = revenuheursData.categories
  //     setModalOpen(categories[viewPointIndex]);
  //   }
  // }, [viewPointIndex, revenuheursData])

  // // Modal close handler pour les courses terminer par heure
  // const closeModal = () => {
  //   setModalOpen(false);
  //   setViewPointIndex(null)
  // };



  // //evenement pour les  revenus payes par heure
  // const handlerevenusWeeks = (e) => {
  //   const index = e.point.index
  //   setViewPointIndex(index)
  //   setStatuts([IDS_COURSE_STATUS.COURSE_TERMINE, IDS_COURSE_STATUS.TERMINE_PAR_ADMIN])
  // }
  // useEffect(() => {
  //   if (viewPointIndex != null) {
  //     const categories = revenuWeeksData.categories
  //     setModalOpen(categories[viewPointIndex]);
  //   }
  // }, [viewPointIndex, revenuWeeksData])



  // const fetchrapport = useCallback(async () => {
  //   try {
  //     var url = '/rapport/dashbord/revenuDaysWeksMothsYear?'
  //     if (dates) {
  //       const startDate = dates;
  //       if (startDate) {
  //         url += `startDate= ${startDate.toString()}&`;
  //       }
  //     }

  //     const res = await fetchApi(url)
  //     const result = res.result
  //     const catgs = result.categories;
  //     const dataParheure = result.revenuData.map(rv => rv.revemuHeure.reduce((total, revenutota) => {
  //       if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
  //         return total + parseFloat(revenutota.QUANTITE.replace(',', '.')) * parseFloat(revenutota.PRIX_UNIT.replace(',', '.'));
  //       }
  //       return total;
  //     }, 0));





  //     const options = {
  //       "chart": {
  //         // "type": "spline",
  //         height: 250,
  //       },
  //       "title": {
  //         "text": ""
  //       },

  //       "xAxis": {
  //         categories: catgs,
  //       },
  //       yAxis: {
  //         title: {
  //           text: ''
  //         },
  //       },
  //       plotOptions: {
  //         spline: {
  //           dataLabels: {
  //             enabled: true
  //           },
  //           enableMouseTracking: true
  //         }
  //       },
  //       series: [{
  //         name: 'Revenu total',
  //         data: dataParheure,
  //         type: 'areaspline',
  //         threshold: null,
  //         tooltip: {
  //           valueDecimals: 2
  //         },
  //         fillColor: {
  //           linearGradient: {
  //             x1: 0,
  //             y1: 0,
  //             x2: 0,
  //             y2: 1
  //           },
  //           stops: [
  //             [0, Highcharts.getOptions().colors[0]],
  //             [
  //               1,
  //               Highcharts.color(
  //                 Highcharts.getOptions().colors[0]
  //               ).setOpacity(0).get('rgba')
  //             ]
  //           ]
  //         }
  //       }],

  //       // "series": [
  //       //   {
  //       //     "name": `Revenu total`,
  //       //     data: datacoursesterminee,
  //       //     // data: '122',
  //       //     // color:getStatutColor(IDS_COURSE_STATUS.COURSE_TERMINE).backgroundColor,
  //       //     cursor: 'pointer',
  //       //     point: {
  //       //       events: {
  //       //         click: (e) => handleterminesPress(e)
  //       //       }
  //       //     },
  //       //   },

  //       // ],

  //       responsive: {
  //         rules: [{
  //           condition: {
  //             maxWidth: 500
  //           },
  //           chartOptions: {
  //             legend: {
  //               align: 'center',
  //               verticalAlign: 'bottom',
  //               layout: 'horizontal'
  //             },
  //             yAxis: {
  //               labels: {
  //                 align: 'left',
  //                 x: 0,
  //                 y: -5
  //               },
  //               title: {
  //                 text: null
  //               }
  //             },
  //             subtitle: {
  //               text: null
  //             },
  //             credits: {
  //               enabled: false
  //             }
  //           }
  //         }]
  //       }
  //     }
  //     setOptions(options)
  //     setRevenuheursData(result)
  //   } catch (error) {
  //     console.log(error)
  //   }

  // }, [dates])

  // useEffect(() => {
  //   fetchrapport()
  // }, [dates])


  // // par semaine

  // const fetchrapportweeks = useCallback(async () => {
  //   try {
  //     var url = '/rapport/dashbord/rapportRevenuParWeeks?'
  //     if (dates) {
  //       const startDate = dates;
  //       if (startDate) {
  //         url += `startDate= ${startDate.toString()}&`;
  //       }
  //     }

  //     const res = await fetchApi(url)
  //     const result = res.result
  //     const catgs = result.joursSemaine
  //     const dataparSemaine = result.MontantTotal.map(rv => rv.montantTotalData.reduce((total, revenutota) => {
  //       if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
  //         return total + parseInt(revenutota.QUANTITE.replace(',', '.')) * parseInt(revenutota.PRIX_UNIT.replace(',', '.'));
  //       }
  //       return total;
  //     }, 0));

  //     const options = {
  //       "chart": {
  //         "type": "spline",
  //         height: 250,
  //       },
  //       "title": {
  //         "text": ""
  //       },

  //       "xAxis": {
  //         categories: catgs,
  //       },
  //       yAxis: {
  //         title: {
  //           text: ''
  //         },
  //       },
  //       plotOptions: {
  //         spline: {
  //           dataLabels: {
  //             enabled: true
  //           },
  //           enableMouseTracking: true
  //         }
  //       },

  //       series: [{
  //         name: 'Revenu total',
  //         data: dataparSemaine,
  //         type: 'areaspline',
  //         threshold: null,
  //         tooltip: {
  //           valueDecimals: 2
  //         },
  //         fillColor: {
  //           linearGradient: {
  //             x1: 0,
  //             y1: 0,
  //             x2: 0,
  //             y2: 1
  //           },
  //           stops: [
  //             [0, Highcharts.getOptions().colors[0]],
  //             [
  //               1,
  //               Highcharts.color(
  //                 Highcharts.getOptions().colors[0]
  //               ).setOpacity(0).get('rgba')
  //             ]
  //           ]
  //         }
  //       }],

  //       responsive: {
  //         rules: [{
  //           condition: {
  //             maxWidth: 500
  //           },
  //           chartOptions: {
  //             legend: {
  //               align: 'center',
  //               verticalAlign: 'bottom',
  //               layout: 'horizontal'
  //             },
  //             yAxis: {
  //               labels: {
  //                 align: 'left',
  //                 x: 0,
  //                 y: -5
  //               },
  //               title: {
  //                 text: null
  //               }
  //             },
  //             subtitle: {
  //               text: null
  //             },
  //             credits: {
  //               enabled: false
  //             }
  //           }
  //         }]
  //       }
  //     }
  //     setOptionsWeeks(options)
  //     setRevenuWeeksData(result)
  //   } catch (error) {
  //     console.log(error)
  //   }

  // }, [dates])

  // useEffect(() => {
  //   fetchrapportweeks()
  // }, [dates])

  // //par mois

  // const fetchrapportparMois = useCallback(async () => {
  //   try {
  //     var url = '/rapport/dashbord/rapportRevenuParMois?'
  //     if (dates) {
  //       const startDate = dates;
  //       if (startDate) {
  //         url += `startDate= ${startDate.toString()}&`;
  //       }
  //     }
  //     const res = await fetchApi(url)
  //     // console.log(res, 'resresres');
  //     const result = res.result
  //     const catgs = result.moisReturn
  //     const datacparMois = result.MontantTotal.map(rv => rv.montantTotalData.reduce((total, revenutota) => {
  //       if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
  //         return total + parseInt(revenutota.QUANTITE) * parseInt(revenutota.PRIX_UNIT);
  //       }
  //       return total;
  //     }, 0));

  //     const options = {
  //       "chart": {
  //         "type": "spline",
  //         height: 250,
  //         //   backgroundColor: {
  //         //     linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
  //         //     stops: [
  //         //         [0, 'rgba(28 43 146, 0.8)'], // Début
  //         //         [1, 'rgba(200, 200, 200, 0.5)']  // Fin
  //         //     ]
  //         // },
  //       },
  //       "title": {
  //         "text": ""
  //       },

  //       "xAxis": {
  //         categories: catgs,
  //       },
  //       yAxis: {
  //         title: {
  //           text: ''
  //         },
  //       },
  //       plotOptions: {
  //         spline: {
  //           dataLabels: {
  //             enabled: true
  //           },
  //           enableMouseTracking: true
  //         }
  //       },

  //       series: [{
  //         name: 'Revenu total',
  //         data: datacparMois,
  //         type: 'areaspline',
  //         threshold: null,
  //         tooltip: {
  //           valueDecimals: 2
  //         },
  //         fillColor: {
  //           linearGradient: {
  //             x1: 0,
  //             y1: 0,
  //             x2: 0,
  //             y2: 1
  //           },
  //           stops: [
  //             [0, Highcharts.getOptions().colors[0]],
  //             [
  //               1,
  //               Highcharts.color(
  //                 Highcharts.getOptions().colors[0]
  //               ).setOpacity(0).get('rgba')
  //             ]
  //           ]
  //         }
  //       }],

  //       responsive: {
  //         rules: [{
  //           condition: {
  //             maxWidth: 500
  //           },
  //           chartOptions: {
  //             legend: {
  //               align: 'center',
  //               verticalAlign: 'bottom',
  //               layout: 'horizontal'
  //             },
  //             yAxis: {
  //               labels: {
  //                 align: 'left',
  //                 x: 0,
  //                 y: -5
  //               },
  //               title: {
  //                 text: null
  //               }
  //             },
  //             subtitle: {
  //               text: null
  //             },
  //             credits: {
  //               enabled: false
  //             }
  //           }
  //         }]
  //       }
  //     }
  //     setOptionsMois(options)
  //     setRevenuMoisData(result)
  //   } catch (error) {
  //     console.log(error)
  //   }

  // }, [dates])

  // useEffect(() => {
  //   fetchrapportparMois()
  // }, [dates])



  // //par annee

  // const fetchrapportparAnnee = useCallback(async () => {
  //   try {
  //     var url = '/rapport/dashbord/revenutotalparAnnee?'
  //     if (dates) {
  //       const startDate = dates;
  //       if (startDate) {
  //         url += `startDate= ${startDate.toString()}&`;
  //       }
  //     }

  //     const res = await fetchApi(url)



  //     const result = res.result
  //     const catgs = result.categories
  //     const datacoursesterminee = result.revenuData.map(rv => rv.revenuHeure.reduce((total, revenutota) => {
  //       if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
  //         return total + parseFloat(revenutota.QUANTITE) * parseFloat(revenutota.PRIX_UNIT);
  //       }
  //       return total;
  //     }, 0));

  //     const options = {
  //       "chart": {
  //         "type": "spline",
  //         height: 250,
  //         //   backgroundColor: {
  //         //     linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
  //         //     stops: [
  //         //         [0, 'rgba(28 43 146, 0.8)'], // Début
  //         //         [1, 'rgba(200, 200, 200, 0.5)']  // Fin
  //         //     ]
  //         // },
  //       },
  //       "title": {
  //         "text": ""
  //       },

  //       "xAxis": {
  //         categories: catgs,
  //       },
  //       yAxis: {
  //         title: {
  //           text: ''
  //         },
  //       },
  //       plotOptions: {
  //         spline: {
  //           dataLabels: {
  //             enabled: true
  //           },
  //           enableMouseTracking: true
  //         }
  //       },

  //       // "series": [
  //       //   {
  //       //     "name": `Revenu total`,
  //       //     data: datacoursesterminee,
  //       //     cursor: 'pointer',
  //       //     point: {
  //       //       events: {
  //       //         click: (e) => handlerevenusWeeks(e)
  //       //       }
  //       //     },
  //       //   },

  //       // ],


  //       series: [{
  //         name: 'Revenu total',
  //         data: datacoursesterminee,
  //         type: 'areaspline',
  //         threshold: null,
  //         tooltip: {
  //           valueDecimals: 2
  //         },
  //         fillColor: {
  //           linearGradient: {
  //             x1: 0,
  //             y1: 0,
  //             x2: 0,
  //             y2: 1
  //           },
  //           stops: [
  //             [0, Highcharts.getOptions().colors[0]],
  //             [
  //               1,
  //               Highcharts.color(
  //                 Highcharts.getOptions().colors[0]
  //               ).setOpacity(0).get('rgba')
  //             ]
  //           ]
  //         }
  //       }],

  //       responsive: {
  //         rules: [{
  //           condition: {
  //             maxWidth: 500
  //           },
  //           chartOptions: {
  //             legend: {
  //               align: 'center',
  //               verticalAlign: 'bottom',
  //               layout: 'horizontal'
  //             },
  //             yAxis: {
  //               labels: {
  //                 align: 'left',
  //                 x: 0,
  //                 y: -5
  //               },
  //               title: {
  //                 text: null
  //               }
  //             },
  //             subtitle: {
  //               text: null
  //             },
  //             credits: {
  //               enabled: false
  //             }
  //           }
  //         }]
  //       }
  //     }
  //     setOptionsAnnee(options)
  //     setRevenuAnneeData(result)
  //   } catch (error) {
  //     console.log(error)
  //   }

  // }, [dates])

  // useEffect(() => {
  //   fetchrapportparAnnee()
  // }, [dates])


  // revenu total du mois recent
  const fetchrevenuMoisDernier = useCallback(async () => {
    try {
      setLoading(true)
      var url = '/rapport/dashbord/revenuDuMoisDernier?'
      if (dates) {
        const [startDate, endDate] = dates;
        if (startDate) {
          url += `startDate=${startDate.toString()}&`;
        }

        if (endDate) {
          url += `endDate=${endDate.toString()}&`;
        }
      }
      else {
        url += `startDate=${moment().format("YYYY-MM-DD 00:00:00")}&`;
      }

      const res = await fetchApi(url)
      const resultdata = res.result
      const revenutotatparmoiRecent = resultdata.montantTotalData.reduce((total, revenutota) => {
        if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
          return total + parseFloat(revenutota.QUANTITE) * parseFloat(revenutota.PRIX_UNIT);
        }
        return total;
      }, 0);
      setRevenutotalmoisrecent(revenutotatparmoiRecent)
    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
    }
  }, [dates, refresh])


  useEffect(() => {
    fetchrevenuMoisDernier()
  }, [dates, refresh])




  //revenu total par mois en cours
  const fetchrevenuMoisEncours = useCallback(async () => {
    try {
      setLoading(true)
      var url = '/rapport/dashbord/revenutDuMoisEncours?'
      if (dates) {
        const [startDate, endDate] = dates;
        if (startDate) {
          url += `startDate=${startDate.toString()}&`;
        }

        if (endDate) {
          url += `endDate=${endDate.toString()}&`;
        }
      }
      else {
        url += `startDate=${moment().format("YYYY-MM-DD 00:00:00")}&`;
      }

      const res = await fetchApi(url)
      const resultdata = res.result
      const revenutotatparmoiEncours = resultdata.montantTotalData.reduce((total, revenutota) => {
        if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
          return total + parseFloat(revenutota.QUANTITE) * parseFloat(revenutota.PRIX_UNIT);
        }
        return total;
      }, 0);

      setRevenutotalmoisEncours(revenutotatparmoiEncours)
    } catch (error) {
      console.log(error)
    } finally {
      setLoading(false)
    }
  }, [dates, refresh])


  useEffect(() => {
    fetchrevenuMoisEncours()
  }, [dates, refresh])


  return (

    <>

      {/* <div className="col-12 xl:col-3">
        <div className="card h-full"> */}
        <div className="">
              <div className="card  justify-content-center align-items-center">
                <span className="font-semibold text-lg">Revenu du mois dernier</span>
                <h4 className="ml-0 mb-0 dashboard-title text-danger mt-1">{revenutotalmoisrecent ? parseFloat(revenutotalmoisrecent).toLocaleString('fr') : 0} Fbu</h4>
              </div>

              <div className="card d-flex justify-content-center align-items-center ">
                <span className="font-semibold text-lg ">Revenu du mois en cours</span>
                <h4 className="ml-0 mb-0 dashboard-title text-danger mt-1">{revenutotalmoisEncours ? parseFloat(revenutotalmoisEncours).toLocaleString('fr') : 0} Fbu</h4>
              </div>
              </div>
        {/* </div>
      </div> */}
    
    </>



  )
}













