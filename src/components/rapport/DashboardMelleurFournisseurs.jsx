
import React, { useCallback, useEffect, useState, useRef } from "react";
import fetchApi from "../../helpers/fetchApi";
import { Dialog } from 'primereact/dialog';
import { useDispatch } from "react-redux";
import { Calendar } from "primereact/calendar";
import moment from "moment";
import { ProgressBar } from "primereact/progressbar";
import RevenumoisEncoursDerniers from "./RevenumoisEncoursDerniers";



export default function DashboardMelleurFournisseurs({dates,loading,  setLoading, refresh }) {
    const [fiveFournisseurs, setFiveFournisseurs] = useState([])
    const [nbreCommandeParProduits, setNbreCommandeParProduits] = useState(null)


    // 10 meilleurs fournisseurs
    const tofiveFournisseurs = useCallback(async () => {

        try {
            setLoading(true)
            var url = `/rapport/dashbord/top5Fournisseurs?`;
            const res = await fetchApi(url);
            const result = res.resultat;
            setFiveFournisseurs(result.top10produits);
            setNbreCommandeParProduits(result.nbrAllCommndes);
        } catch (error) {
            console.log(error);
        }
        finally {
            setLoading(false);
        }
    }, [refresh]);



    useEffect(() => {
        tofiveFournisseurs();
    }, [refresh]);

    return (
        <div className="col-12 xl:col-3">
            <div className="card h-auto">
                <div className="flex align-items-start justify-content-between " style={{ marginBottom: '2.2rem' }}>
                    <span className="font-semibold text-lg" >Meilleurs Fournisseurs</span>
                </div>

                {fiveFournisseurs.map((corp, index) => {
                    const percentage =
                        nbreCommandeParProduits !== null && nbreCommandeParProduits !== 0
                            ? (corp.CountCmmde * 100) / nbreCommandeParProduits
                            : 0;
                    return (
                     
                        <React.Fragment key={`item-${index}`}>
                            <div  key={`mobileF-${index}`} className="align-items-center ml-2 mr-1 cursor-pointer column mobileF" >
                                <div className="flex justify-content-between">
                                    <h5 className="mobile_h5">
                                        <b>{corp.produitscommde.NOM_COMPLET}</b>
                                    </h5>
                                    <div className="">
                                        <h6 className="text-sm text-muted">{corp.CountCmmde} /{nbreCommandeParProduits}</h6>
                                    </div>
                                </div>
                                <div className=" column justify-content-between ">
                                    <div className="">
                                        <h6 className="float-end text-sm text-muted">
                                            {percentage.toFixed(1) + "%"}
                                        </h6>
                                    </div>
                                    <div className="col-11" style={{ marginTop: '0.2rem' }}>
                                        <ProgressBar
                                            value={percentage}
                                            showValue={false}
                                            className="mt-0 scannes "
                                            style={{ borderRadius: 3, height: "5px", backgroundColor: '#00ffbb' }}
                                        ></ProgressBar>
                                    </div>
                                </div>
                            </div>

                            <div  key={`webF-${index}`} className="align-items-center ml-2 mr-1 cursor-pointer column webF" >
                                <h5 className="col-sm" style={{ fontSize: '15px' }}>
                                    <b>{corp.produitscommde.NOM_COMPLET}</b>
                                </h5>


                                <div className="row text-sm ">
                                    <div className="col-sm">
                                        <h6 className="text-sm text-muted">{corp.CountCmmde} /{nbreCommandeParProduits}</h6>
                                    </div>
                                    <div className="col-sm">
                                        <h6 className="float-end text-sm text-muted">
                                            {percentage.toFixed(1) + "%"}

                                        </h6>
                                    </div>
                                </div>
                                <div>
                                    <ProgressBar
                                        value={percentage}
                                        showValue={false}
                                        className="mt-0 scannes mb-3"
                                        style={{ borderRadius: 3, height: "7px" }}
                                    ></ProgressBar>
                                </div>
                            </div>
                            </React.Fragment>
                    );
                })}

                <RevenumoisEncoursDerniers dates={dates} loading={loading} setLoading={setLoading} refresh={refresh} />
            </div>
        </div>
    )
}

