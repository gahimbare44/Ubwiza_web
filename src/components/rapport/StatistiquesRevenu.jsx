import { Card } from "primereact/card";
import * as Highcharts from 'highcharts'
import HighchartsReact from 'highcharts-react-official'
import { useCallback, useEffect, useState, useRef } from "react";
import fetchApi from "../../helpers/fetchApi";
import STATUT_VENTE from "../../constants/STATUT_VENTE";
import { Dialog } from "primereact/dialog";
import moment from "moment";
import Detail_venteproduitsparheure_Liste_modal_page from "./modal/Detail_venteproduitsparheure_Liste_modal_page";

export default function StatistiquesRevenu({ dates, setLoading, refresh }) {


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


    const [selectedIngredient, setSelectedIngredient] = useState('Aujourd\'hui'); // État pour l'élément sélectionné
    const ingredients = [
        { code: 0, name: 'Aujourd\'hui' },
        { code: 1, name: 'Semaine' },
        { code: 2, name: 'Mois' },
        { code: 3, name: 'Année' }
    ];

    const handleIngredientChange = (value) => {
        setSelectedIngredient(value);
    };


    //evenement pour les  revenus total des produits
    const handleRevenutotaproduitsPress = (e) => {
        const index = e.point.index
        setViewPointIndex(index)
        setStatuts([STATUT_VENTE.PARTIELLEMENT_PAYE, STATUT_VENTE.REMISE_EN_STOCK, STATUT_VENTE.TERMINE,
        STATUT_VENTE.TOTALEMENT_PAYE, STATUT_VENTE.VENTE_VALIDE])
    }
    useEffect(() => {
        if (viewPointIndex != null) {
            const categories = revenuheursData.categories
            setModalOpen(categories[viewPointIndex]);
        }
    }, [viewPointIndex, revenuheursData])

    // Modal close handler pour les courses terminer par heure
    const closeModal = () => {
        setModalOpen(false);
        setViewPointIndex(null)
    };



    // //evenement pour les  revenus payes par heure
    // const handlerevenusWeeks = (e) => {
    //     const index = e.point.index
    //     setViewPointIndex(index)
    //     setStatuts([IDS_COURSE_STATUS.COURSE_TERMINE, IDS_COURSE_STATUS.TERMINE_PAR_ADMIN])
    // }
    // useEffect(() => {
    //     if (viewPointIndex != null) {
    //         const categories = revenuWeeksData.categories
    //         setModalOpen(categories[viewPointIndex]);
    //     }
    // }, [viewPointIndex, revenuWeeksData])

    //rapport journalier
    const fetchrapport = useCallback(async () => {
        try {
            setLoading(true)
            var url = '/rapport/dashbord/revenuDaysWeksMothsYear?'
            // if (dates) {
            //     const startDate = dates;
            //     if (startDate) {
            //         url += `startDate= ${startDate.toString()}&`;
            //     }
            // }
            const res = await fetchApi(url)
            const result = res.result
            const catgs = result.categories;
            const dataParheure = result.revenuData.map(rv => rv.revemuHeure.reduce((total, revenutota) => {
                if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
                    return total + parseInt(revenutota.QUANTITE) * parseInt(revenutota.PRIX_UNIT);
                }
                return total;
            }, 0));


            const options = {
                "chart": {
                    "type": "areaspline",
                    height: 250,
                },

                title: {
                    text: null,
                },

                "xAxis": {
                    categories: catgs,
                },
                yAxis: {
                    title: {
                        text: ''
                    },
                },
                plotOptions: {
                    spline: {
                        dataLabels: {
                            enabled: true
                        },
                        enableMouseTracking: true
                    }
                },
                accessibility: {
                    enabled: true
                },


                series: [
                    {
                        name: 'Revenu total des accessoires',
                        data: dataParheure,
                        color: '#3F51B5',
                        threshold: null,
                        //   tooltip: {
                        //     valueDecimals: 2
                        //   },
                        fillColor: {
                            linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
                            stops: [
                                [0, '#3F51B5'],
                                [1, Highcharts.color('#3F51B5').setOpacity(0).get('rgba')]
                            ]
                        },
                        cursor: 'pointer',
                        point: {
                            events: {
                                click: (e) => handleRevenutotaproduitsPress(e)
                            }
                        },
                    },
                  
                ],



                // "series": [
                //   {
                //     "name": `Revenu total`,
                //     data: datacoursesterminee,
                //     // data: '122',
                //     // color:getStatutColor(IDS_COURSE_STATUS.COURSE_TERMINE).backgroundColor,
                //     cursor: 'pointer',
                //     point: {
                //       events: {
                //         click: (e) => handleterminesPress(e)
                //       }
                //     },
                //   },

                // ],

                responsive: {
                    rules: [{
                        condition: {
                            maxWidth: 500
                        },
                        chartOptions: {
                            legend: {
                                align: 'center',
                                verticalAlign: 'bottom',
                                layout: 'horizontal'
                            },
                            yAxis: {
                                labels: {
                                    align: 'left',
                                    x: 0,
                                    y: -5
                                },
                                title: {
                                    text: null
                                }
                            },
                            subtitle: {
                                text: null
                            },
                            credits: {
                                enabled: false
                            }
                        }
                    }]
                }
            }
            setOptions(options)
            setRevenuheursData(result)
            setTimeout(() => {
                window.dispatchEvent(new Event('resize'));
            }, 100);
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }

    }, [dates, refresh])

    useEffect(() => {
        fetchrapport()
        Highcharts.setOptions({
            lang: {
                thousandsSep: ' '
            }
        });
    }, [dates, refresh])





    // par semaine

    const fetchrapportweeks = useCallback(async () => {
        try {
            setLoading(true)
            var url = '/rapport/dashbord/rapportRevenuParWeeks?'
            if (dates) {
                const startDate = dates;
                if (startDate) {
                    url += `startDate= ${startDate.toString()}&`;
                }
            }
            const res = await fetchApi(url)
            const result = res.result
            console.log(result, 'resultresultresult');
            const catgs = result.joursSemaine
            // const dataparSemaine = result.MontantTotal.map(rv => rv.montantTotalData.reduce((total, revenutota) => {
            //     if (revenutota && revenutota?.QUANTITE && revenutota?.PRIX_UNIT) {
            //         return total + parseInt(revenutota?.QUANTITE) * parseInt(revenutota?.PRIX_UNIT);

            //     }
            //     return total;
            // }, 0));
            // console.log(dataparSemaine,'dataparSemainedataparSemaine');
            const dataparSemaine = result.MontantTotal.map(rv => {
                // Vérifier si montantTotalData est un tableau valide avant d'appliquer reduce
                if (Array.isArray(rv.montantTotalData)) {
                    return rv.montantTotalData.reduce((total, revenutota) => {
                        if (revenutota && revenutota?.QUANTITE && revenutota?.PRIX_UNIT) {
                            return total + parseInt(revenutota?.QUANTITE) * parseInt(revenutota?.PRIX_UNIT);
                        }
                        return total;
                    }, 0);
                }
                // Si montantTotalData n'est pas un tableau valide, retourner 0
                return 0;
            });

            console.log(dataparSemaine, 'dataparSemainedataparSemaine');

            const options = {
                "chart": {
                    "type": "spline",
                    height: 250,
                },

                title: {
                    text: null,
                },

                "xAxis": {
                    categories: catgs,
                },
                yAxis: {
                    title: {
                        text: ''
                    },
                },
                plotOptions: {
                    spline: {
                        dataLabels: {
                            enabled: true
                        },
                        enableMouseTracking: true
                    }
                },
                accessibility: {
                    enabled: true
                },

                series: [{
                    name: 'Revenu total',
                    data: dataparSemaine,
                    type: 'areaspline',
                    threshold: null,
                    // tooltip: {
                    //     valueDecimals: 2
                    // },
                    fillColor: {
                        linearGradient: {
                            x1: 0,
                            y1: 0,
                            x2: 0,
                            y2: 1
                        },
                        stops: [
                            [0, Highcharts.getOptions().colors[0]],
                            [
                                1,
                                Highcharts.color(
                                    Highcharts.getOptions().colors[0]
                                ).setOpacity(0).get('rgba')
                            ]
                        ]
                    }
                }],

                responsive: {
                    rules: [{
                        condition: {
                            maxWidth: 500
                        },
                        chartOptions: {
                            legend: {
                                align: 'center',
                                verticalAlign: 'bottom',
                                layout: 'horizontal'
                            },
                            yAxis: {
                                labels: {
                                    align: 'left',
                                    x: 0,
                                    y: -5
                                },
                                title: {
                                    text: null
                                }
                            },
                            subtitle: {
                                text: null
                            },
                            credits: {
                                enabled: false
                            }
                        }
                    }]
                }
            }
            setOptionsWeeks(options)
            setRevenuWeeksData(result)
            setTimeout(() => {
                window.dispatchEvent(new Event('resize'));
            }, 100);
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }

    }, [dates, refresh])

    useEffect(() => {
        fetchrapportweeks()
        Highcharts.setOptions({
            lang: {
                thousandsSep: ' '
            }
        });
    }, [dates, refresh])

    //par mois

    const fetchrapportparMois = useCallback(async () => {
        try {
            setLoading(true)
            var url = '/rapport/dashbord/rapportRevenuParMois?'
            if (dates) {
                const startDate = dates;
                if (startDate) {
                    url += `startDate= ${startDate.toString()}&`;
                }
            }
            const res = await fetchApi(url)
            const result = res.result
            const catgs = result.moisReturn
            const datacparMois = result.MontantTotal.map(rv => rv.montantTotalData.reduce((total, revenutota) => {
                if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
                    return total + parseInt(revenutota.QUANTITE) * parseInt(revenutota.PRIX_UNIT);
                }
                return total;
            }, 0));

            const options = {
                "chart": {
                    "type": "spline",
                    height: 250,
                },
                // "title": {
                //     "text": ""
                // },
                title: {
                    text: null, // 👈 empêche l'affichage de "Chart title"
                },

                "xAxis": {
                    categories: catgs,
                },
                yAxis: {
                    title: {
                        text: ''
                    },
                },
                plotOptions: {
                    spline: {
                        dataLabels: {
                            enabled: true
                        },
                        enableMouseTracking: true
                    }
                },
                accessibility: { // Correction ici pour la propriété accessibility.enabled
                    enabled: true
                },

                series: [{
                    name: 'Revenu total',
                    data: datacparMois,
                    type: 'areaspline',
                    threshold: null,
                    tooltip: {
                        valueDecimals: 2
                    },
                    fillColor: {
                        linearGradient: {
                            x1: 0,
                            y1: 0,
                            x2: 0,
                            y2: 1
                        },
                        stops: [
                            [0, Highcharts.getOptions().colors[0]],
                            [
                                1,
                                Highcharts.color(
                                    Highcharts.getOptions().colors[0]
                                ).setOpacity(0).get('rgba')
                            ]
                        ]
                    }
                }],

                responsive: {
                    rules: [{
                        condition: {
                            maxWidth: 500
                        },
                        chartOptions: {
                            legend: {
                                align: 'center',
                                verticalAlign: 'bottom',
                                layout: 'horizontal'
                            },
                            yAxis: {
                                labels: {
                                    align: 'left',
                                    x: 0,
                                    y: -5
                                },
                                title: {
                                    text: null
                                }
                            },
                            subtitle: {
                                text: null
                            },
                            credits: {
                                enabled: false
                            }
                        }
                    }]
                }
            }
            setOptionsMois(options)
            setRevenuMoisData(result)
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }

    }, [dates, refresh])

    useEffect(() => {
        fetchrapportparMois()
    }, [dates, refresh])



    //par annee

    const fetchrapportparAnnee = useCallback(async () => {
        try {
            setLoading(true)
            var url = '/rapport/dashbord/revenutotalparAnnee?'
            if (dates) {
                const startDate = dates;
                if (startDate) {
                    url += `startDate= ${startDate.toString()}&`;
                }
            }
            const res = await fetchApi(url)
            const result = res.result
            const catgs = result.categories
            const datacoursesterminee = result.revenuData.map(rv => rv.revenuAnnuel.reduce((total, revenutota) => {
                if (revenutota && revenutota.QUANTITE && revenutota.PRIX_UNIT) {
                    return total + parseFloat(revenutota.QUANTITE) * parseFloat(revenutota.PRIX_UNIT);
                }
                return total;
            }, 0));

            const options = {
                "chart": {
                    "type": "spline",
                    height: 250,
                    //   backgroundColor: {
                    //     linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
                    //     stops: [
                    //         [0, 'rgba(28 43 146, 0.8)'], // Début
                    //         [1, 'rgba(200, 200, 200, 0.5)']  // Fin
                    //     ]
                    // },
                },
                // "title": {
                //     "text": ""
                // },
                title: {
                    text: null, // 👈 empêche l'affichage de "Chart title"
                },

                "xAxis": {
                    categories: catgs,
                },
                yAxis: {
                    title: {
                        text: ''
                    },
                },
                plotOptions: {
                    spline: {
                        dataLabels: {
                            enabled: true
                        },
                        enableMouseTracking: true
                    }
                },
                accessibility: {
                    enabled: true
                },

                // "series": [
                //   {
                //     "name": `Revenu total`,
                //     data: datacoursesterminee,
                //     cursor: 'pointer',
                //     point: {
                //       events: {
                //         click: (e) => handlerevenusWeeks(e)
                //       }
                //     },
                //   },

                // ],


                series: [{
                    name: 'Revenu total',
                    data: datacoursesterminee,
                    type: 'areaspline',
                    threshold: null,
                    tooltip: {
                        valueDecimals: 2
                    },
                    fillColor: {
                        linearGradient: {
                            x1: 0,
                            y1: 0,
                            x2: 0,
                            y2: 1
                        },
                        stops: [
                            [0, Highcharts.getOptions().colors[0]],
                            [
                                1,
                                Highcharts.color(
                                    Highcharts.getOptions().colors[0]
                                ).setOpacity(0).get('rgba')
                            ]
                        ]
                    }
                }],

                responsive: {
                    rules: [{
                        condition: {
                            maxWidth: 500
                        },
                        chartOptions: {
                            legend: {
                                align: 'center',
                                verticalAlign: 'bottom',
                                layout: 'horizontal'
                            },
                            yAxis: {
                                labels: {
                                    align: 'left',
                                    x: 0,
                                    y: -5
                                },
                                title: {
                                    text: null
                                }
                            },
                            subtitle: {
                                text: null
                            },
                            credits: {
                                enabled: false
                            }
                        }
                    }]
                }
            }
            setOptionsAnnee(options)
            setRevenuAnneeData(result)
        } catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
        }

    }, [dates, refresh])

    useEffect(() => {
        fetchrapportparAnnee()
    }, [dates, refresh])


    // revenu total du mois recent
    const fetchrevenuMoisDernier = useCallback(async () => {
        try {
            setLoading(true)
            var url = '/rapport/dashbord/revenuDuMoisDernier?'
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
    }, [refresh])


    useEffect(() => {
        fetchrevenuMoisDernier()
    }, [refresh])


    //revenu total par mois en cours
    const fetchrevenuMoisEncours = useCallback(async () => {
        try {
            setLoading(true)
            var url = '/rapport/dashbord/revenutDuMoisEncours?'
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
    }, [refresh])


    useEffect(() => {
        fetchrevenuMoisEncours()
    }, [refresh])


    return (
        <>
            <span className="font-semibold text-lg">Statistiques des revenus</span>
            <div className="flex flex-wrap gap-2" style={{ justifyContent: 'flex-end' }}>
                {ingredients.map((ingredient, index) => (
                    <div className="flex align-items-center" key={ingredient.code}>
                        <input
                            type="radio"
                            id={`ingredient${ingredient.code}`}
                            name="ingredient"
                            value={ingredient.name}
                            onChange={() => handleIngredientChange(ingredient.name)}
                            checked={selectedIngredient === ingredient.name}
                        />
                        <label htmlFor={`ingredient${ingredient.code}`} className="ml-2 cursor-pointer">
                            {ingredient.name}
                        </label>
                    </div>
                ))}

            </div>
            <div className="flex justify-content-between align-items-start mt-3">
                <div className="w-12">
                    {selectedIngredient === 'Aujourd\'hui' && options && (
                        <HighchartsReact highcharts={Highcharts} options={options} />
                    )}

                    {selectedIngredient === 'Semaine' && optionsWeeks && (
                        <HighchartsReact highcharts={Highcharts} options={optionsWeeks} />
                    )}
                    {selectedIngredient === 'Mois' && optionsMois && (
                        <HighchartsReact highcharts={Highcharts} options={optionsMois} />
                    )}

                    {selectedIngredient === 'Année' && optionsAnnee && (
                        <HighchartsReact highcharts={Highcharts} options={optionsAnnee} />
                    )}

                </div>
            </div>
            <Dialog
                headerStyle={{ backgroundColor: '#ecc5c5', backgroundSize: 'cover' }}
                headerClassName="text-black" header={`Revenu total ${dates ? `de ${moment(dates).format(`${modalOpen}:ss`)} à  ${moment(dates).format(`${modalOpen}:59`)}` : `de ${modalOpen}:00 à ${modalOpen}:59  `}`}
                style={{ width: '70vw' }}
                visible={modalOpen ? true : false}
                onHide={closeModal}
                maximizable
            >
                <Detail_venteproduitsparheure_Liste_modal_page dates={dates} heure={modalOpen} statuts={statuts}/>
                
            </Dialog>
        </>

    )
}






