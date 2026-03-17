import { Card } from "primereact/card";
import * as Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import { useCallback, useEffect, useState } from "react";
import fetchApi from "../../helpers/fetchApi";
import { Dialog } from 'primereact/dialog';
import moment from "moment";

export default function Dashboardpartieun_un({ dates, refresh }) {
    const [options, setOptions] = useState({})
    const [total, setTotal] = useState(null)
    const [scanningData, setScanningData] = useState({})
    const [viewPointIndex, setViewPointIndex] = useState(null)
    const [selectedtypecourse, setSelectedtypecourse] = useState(null)
    const [modalOpen, setModalOpen] = useState(false);
    const [title, setTitle] = useState(null);
    const [revenudata,setRevenudata]=useState([])
    const [recouvrementdata,setRecouvrementdata]=useState([])
    const [dettedata,setDettedata]=useState([])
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

    //rapport pour des revenus par categories
    const fetchrapport = useCallback(async () => {
        try {
            var url = '/rapport/dashbord/rapportRECOUVRRevenuDette?'
            if (dates) {
                const startDate = dates;
                if (startDate) {
                    url += `startDate= ${startDate.toString()}&`;
                }
            }
            const res = await fetchApi(url)
            const result = res.result
            const dataRevenu = result.RevenuTotal;
            const dataRembourc = result.sommeMontantrecouvrement;
            const datadette = result.DetteData;

            setRevenudata(result.RevenuTotal)
            setRecouvrementdata(result.sommeMontantrecouvrement)
            setDettedata(result.DetteData)

            const chartData = [
                { name: `Vente directe`, y: dataRevenu, color: '#006400' },
                { name: `Recouvrement`, y: dataRembourc, color: '#DD9C20' },
                { name: `Dette`, y: datadette, color: '#42A5F5' },
            ];

            const options = {
                chart: {
                    type: 'pie',
                    options3d: {
                        enabled: true,
                        alpha: 45
                    },
                    height: 220,
                },
                title: {
                    text: '',
                },
                plotOptions: {
                    pie: {
                        innerSize: 90,
                        size: '80%',
                        depth: 450
                    }
                },

                series: [{
                    name: 'Revenu',
                    data: chartData,
                    cursor: 'pointer',
                    point: {
                        events: {
                            click: (e) => handlecoursesPress(e)
                        }
                    },
                },
                ],
            };
            setOptions(options)
            setScanningData(result)
        } catch (error) {
            console.log(error)
        }
    }, [dates, refresh])
    useEffect(() => {
        fetchrapport()
    }, [dates, refresh])



    return (
        <>

            <div className="col-12 md:col-6 xl:col-4">
                {/* <div className="card h-full text-light" style={{ background: 'linear-gradient(rgba(238 ,153 ,206, 0.90), rgba(18 ,9 ,117, 0.30))' }}> */}
                <div className="card h-full ">
                    <span className="font-semibold text-lg">Paiements des ventes</span>
                    <div className="flex justify-content-between align-items-start mt-3">
                        <div className="w-12">
                            <HighchartsReact
                                highcharts={Highcharts}
                                options={options}
                            />

                        </div>
                    </div>
                    <div className="flex flex-wrap gap-4" style={{ justifyContent: 'center' }}>
                        <div className="flex flex-column align-items-center">
                            <div>Vente directe</div>
                            <div className="font-semibold ">{revenudata ? parseFloat(revenudata).toLocaleString('fr') : 0} Fbu </div>
                        </div>
                        <div className="flex flex-column align-items-center">
                            <div>Recouvrement</div>
                            <div className="font-semibold ">{recouvrementdata ? parseFloat(recouvrementdata).toLocaleString('fr') : 0} Fbu </div>
                        </div>
                        <div className="flex flex-column align-items-center">
                            <div>Dette</div>
                            <div className="font-semibold ">{dettedata ? parseFloat(dettedata).toLocaleString('fr') : 0} Fbu </div>
                        </div>
                    </div>
                </div>
            </div>
        </>
    )
}
