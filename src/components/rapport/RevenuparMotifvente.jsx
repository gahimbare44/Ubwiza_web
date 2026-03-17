import { Card } from "primereact/card";
import * as Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import { useCallback, useEffect, useState } from "react";
import fetchApi from "../../helpers/fetchApi";
import { Dialog } from 'primereact/dialog';
import moment from "moment";

export default function RevenuparMotifvente({ dates, refresh, setLoading, loading }) {
    const [options, setOptions] = useState({})
    const [total, setTotal] = useState(null)
    const [motifVenteData, setMotifVenteData] = useState({})
    const [viewPointIndex, setViewPointIndex] = useState(null)
    const [selectedtypecourse, setSelectedtypecourse] = useState(null)
    const [modalOpen, setModalOpen] = useState(false);
    const [title, setTitle] = useState(null);
    const [revenudata, setRevenudata] = useState([])
    const [recouvrementdata, setRecouvrementdata] = useState([])
    const [dettedata, setDettedata] = useState([])
    //evenement pour les  de courses demandes
    const handlecoursesPress = (e) => {
        const index = e.point.index
        setViewPointIndex(index)
    }



    // useEffect(() => {
    //     if (viewPointIndex != null) {
    //         const columnsKeys = [
    //             { key: "courseannuler", idStatut: [IDS_COURSE_STATUS.ANNLER_PAR_RIDER, IDS_COURSE_STATUS.ANNLER_PAR_ADMIN, IDS_COURSE_STATUS.ANNLER_PAR_DRIVER], title: intl.formatMessage({ id: "dashboard.courseAnnuler" }) },
    //             { key: "coursetermine", idStatut: [IDS_COURSE_STATUS.COURSE_TERMINE, IDS_COURSE_STATUS.TERMINE_PAR_ADMIN], title: intl.formatMessage({ id: "dashboard.courseTermine" }) },
    //             {
    //                 key: "tcourseactive", idStatut: [IDS_COURSE_STATUS.PRIS_PAR_CHAFFEUR, IDS_COURSE_STATUS.VERS_LEPICKUP, IDS_COURSE_STATUS.ARRIVE_AU_PICKUP,
    //                 IDS_COURSE_STATUS.COURSE_EN_COURS], title: intl.formatMessage({ id: "dashboard.activ" })
    //             }]
    //         const idStatut = columnsKeys[viewPointIndex].idStatut
    //         setModalOpen(idStatut);
    //         setTitle(columnsKeys[viewPointIndex].title);
    //     }
    // }, [viewPointIndex])

    // // Modal close handler pour les courses demandes
    // const closeModal = () => {
    //     setModalOpen(false);
    //     setViewPointIndex(null)
    // };



    const fetchrapportmotifvente = useCallback(async () => {
        try {
            setLoading(true);
            var url = '/rapport/dashbord/ventetypemedicament?'

            if (dates) {
                const startDate = dates;
                if (startDate) {
                    url += `startDate= ${startDate.toString()}&`;
                }
            }
            // if (dates) {
            //     const [startDate, endDate] = dates;
            //     if (startDate) {
            //         url += `startDate=${startDate.toString()}&`;
            //     }

            //     if (endDate) {
            //         url += `endDate=${endDate.toString()}&`;
            //     }
            // } else {
            //     url += `startDate=${moment().format("YYYY-MM-DD 00:00:00")}&`;
            // }

            const res = await fetchApi(url)
            const result = res.result
            const catgs = result.Motifventedata.map(bon => bon.DESCRIPTION);
            const dataetapesboncommandes = result.Motifventedata.map(rv => rv.Findrevenudata.reduce((total, revenutota) => {
                if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
                    return total + parseInt(revenutota.QUANTITE) * parseInt(revenutota.PRIX_UNIT);
                }
                return total;
            }, 0));

            const chartData = catgs.map((category, index) => ({
                name: category,
                y: dataetapesboncommandes[index],
            }));

            const options = {
                // chart: {
                //     type: 'pie',
                //     options3d: {
                //         enabled: true,
                //         alpha: 45
                //     }
                // },
                chart: {
                    type: 'pie',
                    options3d: {
                        enabled: true,
                        alpha: 45
                    },
                    height: 220,
                },
                colors: ['#EF6C00', '#616161', '#FFAB40'],
                title: {
                    text: '',
                },
                yAxis: {
                    title: {
                        text: "Facture"
                    },
                },
                plotOptions: {
                    pie: {
                        innerSize: 90,
                        size: '80%',
                        depth: 450
                    }
                },
                series: [{
                    name: "Revenu ",
                    data: chartData,
                    cursor: 'pointer',
                    point: {
                        events: {
                            click: (e) => handlefacturergenerer(e)
                        }
                    },
                }],
            };
            setOptions(options)
            setMotifVenteData(result)

        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false);
        }
    }, [dates, refresh])

    useEffect(() => {
        fetchrapportmotifvente()
    }, [dates, refresh])



    const maternite = motifVenteData.Motifventedata?.[1].Findrevenudata.reduce((total, revenutota) => {
        if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
            return total + parseInt(revenutota.QUANTITE) * parseInt(revenutota.PRIX_UNIT);
        }
        return total;
    }, 0)
    const pharmacie = motifVenteData.Motifventedata?.[2].Findrevenudata.reduce((total, revenutota) => {
        if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
            return total + parseInt(revenutota.QUANTITE) * parseInt(revenutota.PRIX_UNIT);
        }
        return total;
    }, 0)
    const Hospitalisation = motifVenteData.Motifventedata?.[0].Findrevenudata.reduce((total, revenutota) => {
        if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
            return total + parseInt(revenutota.QUANTITE) * parseInt(revenutota.PRIX_UNIT);
        }
        return total;
    }, 0)


    // return (
    //     <>

    //         {/* <div className="col-12 md:col-6 xl:col-3">
    //             <div className="card h-full "> */}


    //         <span className="font-semibold text-lg">Revenu par motif</span>
    //         <div className="flex justify-content-between align-items-start mt-3">
    //             <div className="w-12">
    //                 <HighchartsReact
    //                     highcharts={Highcharts}
    //                     options={options}
    //                 />

    //             </div>
    //         </div>
    //         <div className="flex flex-wrap gap-4" style={{ justifyContent: 'center' }}>
    //             <div className="flex flex-column align-items-center">
    //                 <div>Hospitalisation</div>
    //                 <div className="font-semibold ">
    //                     {Hospitalisation ? parseFloat(Hospitalisation).toLocaleString('fr') : 0} Fbu
    //                 </div>
    //             </div>
    //             <div className="flex flex-column align-items-center">
    //                 <div>Maternité</div>
    //                 <div className="font-semibold ">
    //                     {maternite ? parseFloat(maternite).toLocaleString('fr') : 0} Fbu
    //                 </div>
    //             </div>
    //             <div className="flex flex-column align-items-center">
    //                 <div>Pharmacie</div>
    //                 <div className="font-semibold ">
    //                     {pharmacie ? parseFloat(pharmacie).toLocaleString('fr') : 0} Fbu
    //                 </div>
    //             </div>
    //         </div>




    //         {/* </div>
    //         </div> */}
    //     </>
    // )
}

