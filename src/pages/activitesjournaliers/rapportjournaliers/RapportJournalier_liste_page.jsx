import { Link, Outlet, useNavigate, useNavigation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setBreadCrumbItemsAction, setToastAction, } from "../../../store/actions/appActions";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import moment from "moment";
import fetchApi from "../../../helpers/fetchApi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import Loading from "../../../components/app/Loading";
import { Image } from "primereact/image";
import { encodeId } from "../../../utils/IdEncryption";
import etatRapportjournalierColor from "../../../helpers/etatRapportjournalierColor";
import ETAT_RAPPORT from "../../../constants/ETAT_RAPPORT";
import { userSelector } from "../../../store/selectors/userSelector";
import { Dropdown } from "primereact/dropdown";


export default function RapportJournalier_liste_page() {
    const [isVisible, setIsVisible] = useState(false);
    const [selectAll, setSelectAll] = useState(false);
    const [loading, setLoading] = useState(true);
    const [totalRecords, setTotalRecords] = useState(1);
    const [rapportJournalier, setRapportJournalier] = useState([]);
    const paginatorLeft = <Button type="button" icon="pi pi-refresh" text />;
    const paginatorRight = <Button type="button" icon="pi pi-download" text />;
    const [selectedItems, setSelectedItems] = useState(null);
    const menu = useRef(null);
    const [globalLoading, setGloabalLoading] = useState(false);
    const user = useSelector(userSelector)
    const [utilisateurselect, setUtilisateurselect] = useState(null);
    const [utilisateurdata, setUtilisateurdata] = useState([]);
    const [etatStatut, setEtatStatut] = useState(null);

    const navigate = useNavigate();

    const [lazyState, setlazyState] = useState({
        first: 0,
        rows: 10,
        page: 1,
        sortField: null,
        sortOrder: null,
        search: "",
        filters: {
            name: { value: "", matchMode: "contains" },
            "country.name": { value: "", matchMode: "contains" },
            company: { value: "", matchMode: "contains" },
            "representative.name": { value: "", matchMode: "contains" },
        },
    });

    const dispacth = useDispatch();
    const handleVisibility = (e) => {
        setIsVisible(!isVisible);
    };
    const onPage = (event) => {
        setlazyState(event);
    };

    const onSort = (event) => {
        setlazyState(event);
    };

    const onFilter = (event) => {
        event["first"] = 0;
        setlazyState(event);
    };

    const onSelectionChange = (event) => {
        const value = event.value;
        setSelectedItems(value);
        setSelectAll(value.length === totalRecords);
    };

    const onSelectAllChange = (event) => {
        const selectAll = event.checked;

        if (selectAll) {
            setSelectAll(true);
            setSelectedItems(rapportJournalier);
        } else {
            setSelectAll(false);
            setSelectedItems([]);
        }
    };

    //etat pour les filtres les rapport journalier
    const [statut_data, setStatut] = useState([{
        code: ETAT_RAPPORT.TOUS,
        name: "Tous"
    }, {
        code: ETAT_RAPPORT.ANNULER,
        name: "Annuler"
    }, {
        code: ETAT_RAPPORT.CONSULTER,
        name: "Observer"
    }, {
        code: ETAT_RAPPORT.RAPPORTER,
        name: "Valider"
    }, {
        code: ETAT_RAPPORT.EN_COURS_RAPPORTER,
        name: "En cours"
    }
    ]);

    const statutSelected = async (statut) => {
        setEtatStatut(statut);
    };

    const utilisateurSelected = async (utilisateur) => {
        setUtilisateurselect(utilisateur);
    };

    //Dialogue pour la confirmation du creation du rapport
    const createRapportConfirme = (e) => {
        e.preventDefault();
        e.stopPropagation();
        confirmDialog({
            headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
            headerClassName: "text-black",
            header: "Créer une requisition?",
            message: (
                <div className="d-flex flex-column align-items-center">
                    <div className="text-center mt-5">
                        Voulez-vous vraiment créer une requisition?
                    </div>
                </div>
            ),

            acceptClassName: "p-button-danger",
            acceptLabel: "Oui",
            rejectLabel: "Non",
            accept: () => {
                createRequisition();
            },
        });
    };


    //fonction pour lister les utilisateurs dans un dropdown la filtre 

    const fetchallutilisateur = useCallback(async () => {
        try {
            var url = `/administration/utilisateurs/fetch?`
            const res = await fetchApi(url);
            setUtilisateurdata(
                res.result.data.map((util) => {
                    return {
                        name: [util.NOM + ' ' + util.PRENOM],
                        code: util.ID_UTILISATEUR,
                    };
                })
            );
        } catch (error) {
            console.log(error);
        }

    }, []);
    useEffect(() => {
        fetchallutilisateur();
    }, []);

    //fonction pour lister les rapportJournalier
    const fetchRapportJournalier = useCallback(async () => {
        try {
            setLoading(true);
            const baseurl = `/rapportjournalier/rapportjournalier/findAll?userId=${user.ID_UTILISATEUR}&`;
            var url = baseurl;
            for (let key in lazyState) {
                const value = lazyState[key];
                if (value) {
                    if (typeof value == "object") {
                        url += `${key}=${JSON.stringify(value)}&`;
                    } else {
                        url += `${key}=${value}&`;
                    }
                }
            }
            if (etatStatut) {
                url += `etatstatut=${etatStatut.code}&`;
            }
            if (utilisateurselect) {
                url += `utilisateur=${utilisateurselect.code}&`;
            }
            const res = await fetchApi(url);
            setRapportJournalier(res.result.data);
            setTotalRecords(res.result.totalRecords);

        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }, [lazyState, utilisateurselect, etatStatut]);

    useEffect(() => {
        fetchRapportJournalier();
    }, [lazyState, utilisateurselect, etatStatut]);



    useEffect(() => {
        document.title = "Liste"
        dispacth(setBreadCrumbItemsAction([
            {
                path: 'journalier',
                name: 'Liste'
            },
        ]));
        return () => {
            dispacth(setBreadCrumbItemsAction([]));
        };
    }, []);



    return (
        <>
            {/* <ConfirmDialog closable dismissableMask={true} /> */}
            {globalLoading && <Loading />}
            <div className="px-4 py-3 main_content">
                <div className="d-flex align-items-center justify-content-between">
                    <h1 className="">Rapport journalier</h1>

                    <Button
                        className="ml-3 button-mobile"
                        size="small"
                        onClick={() => {
                            navigate("/journalier/new")
                        }}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pencil-square" viewBox="0 0 16 16">
                            <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                            <path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z" />
                        </svg>
                        <span className="ml-1" style={{ fontWeight: 'bold' }}>Faire un rapport</span>
                    </Button>
                </div>
                <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
                {/* <div className=" my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between"> */}
                    <div className="d-flex  align-items-center">
                        <div className="p-input-icon-left">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-search" viewBox="0 0 16 16">
                                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
                            </svg>
                            <InputText
                                type="search"
                                placeholder="Recherche"
                                className="p-inputtext-sm"
                                style={{ minWidth: 300 }}
                                onInput={(e) =>
                                    setlazyState((s) => ({ ...s, search: e.target.value }))
                                }
                            />
                        </div>
                        {user.ID_PROFIL == 1 || user.ID_PROFIL == 4 ? (
                            <div className="p-input-icon-left ml-3">
                                <Dropdown
                                    value={utilisateurselect}
                                    onChange={(e) => utilisateurSelected(e.value)}
                                    options={utilisateurdata}
                                    filter
                                    filterBy="name"
                                    optionLabel="name"
                                    placeholder="Auteur"
                                    className="w-full md:w-14rem mx-2 no-p"
                                    showClear
                                />

                            </div>
                        ) : null}

                        <div className="p-input-icon-left ml-1">
                            <Dropdown
                                value={etatStatut}
                                onChange={(e) => statutSelected(e.value)}
                                options={statut_data}
                                filter
                                filterBy="name"
                                optionLabel="name"
                                placeholder="Etat"
                                className="w-full md:w-10rem mx-3 no-p"
                                showClear
                            />
                        </div>

                    </div>

                </div>
                <div className="content">
                    <div className="shadow rounded mt-3 pr-1 bg-white">
                        <DataTable
                            lazy
                            size={'small'}
                            value={rapportJournalier}
                            // showGridlines
                            tableStyle={{ minWidth: "50rem" }}
                            className=""
                            paginator
                            rowsPerPageOptions={[10, 25, 50, 250, 500, 1000]}
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                            currentPageReportTemplate={` {first} - {last} dans ${totalRecords} éléments`}
                            emptyMessage="Aucun élément trouvé"
                            first={lazyState.first}
                            rows={lazyState.rows}
                            totalRecords={totalRecords}
                            onPage={onPage}
                            onSort={onSort}
                            sortField={lazyState.sortField}
                            sortOrder={lazyState.sortOrder}
                            onFilter={onFilter}
                            filters={lazyState.filters}
                            loading={loading}
                            selection={selectedItems}
                            onSelectionChange={onSelectionChange}
                            selectAll={selectAll}
                            onSelectAllChange={onSelectAllChange}
                            reorderableColumns
                            resizableColumns
                            columnResizeMode="expand"
                            paginatorClassName="rounded"
                            scrollable
                        >



                            <Column
                                field="IMAGE"
                                header="Réf rapport"
                                frozen
                                sortable
                                body={(item) => {
                                    const css = `
                            .round-indicator .p-image-preview-indicator {
                            border-radius: 50%
                            }`;
                                    return (

                                        <>

                                            <Link
                                                id={`Nocmnde-${item.ID_RAPPORT_JOURNALIER}`}
                                                className="text-decoration-none d-flex round-indicator"
                                                style={{ color: '#399af2' }}
                                                to={`/journalier/detail/${encodeId(item?.ID_RAPPORT_JOURNALIER)}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                }}
                                                data-pr-position="bottom"
                                            >
                                                <span>{item.CODE_RAPPORT}</span>
                                            </Link>
                                        </>
                                    );
                                }}
                            />


                            <Column
                                field="IMAGE"
                                header="Auteur"
                                sortable
                                body={(item) => {
                                    const css = `
                                .round-indicator .p-image-preview-indicator {
                                    border-radius: 50%;
                                }`;
                                    return (
                                        <>
                                            <Link
                                                id={`custom-tooltip-btn_demd-${item.ID_RAPPORT_JOURNALIER}`}
                                                className=" text-decoration-none d-flex round-indicator"
                                                style={{ color: '#399af2' }}
                                                to={`/utilisateurs/${encodeId(item?.utilisateur_rappoter?.ID_UTILISATEUR)}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                }}
                                                data-pr-position="bottom"
                                            >
                                                {item?.utilisateur_rappoter ?

                                                    <div className="d-flex round-indicator">
                                                        {item?.utilisateur_rappoter?.IMAGE ? (
                                                            <Image
                                                                src={item?.utilisateur_rappoter?.IMAGE}
                                                                alt="Image"
                                                                className="rounded-5 "
                                                                imageClassName="rounded-5 object-fit-cover"
                                                                imageStyle={{ width: "30px", height: "30px" }}
                                                                style={{ width: "30px", height: "30px" }}
                                                                preview
                                                            />
                                                        ) : (
                                                            <div style={{
                                                                width: '30px', height: '30px',
                                                                borderRadius: '50%', backgroundColor: '#ccc', display: 'flex',
                                                                justifyContent: 'center', alignItems: 'center', color: 'black', fontWeight: 'bold'
                                                            }}>
                                                                {item?.utilisateur_rappoter?.NOM.charAt(0)}{item?.utilisateur_rappoter?.PRENOM.charAt(0)}
                                                            </div>
                                                        )}
                                                        <div className="ml-2 mt-1">
                                                            <div className="font-bold">
                                                                {item?.utilisateur_rappoter?.USERNAME}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    : '-'}


                                            </Link>
                                            <style>{css}</style>
                                        </>
                                    );
                                }}
                            />

                            <Column
                                field="IMAGE"
                                header="Observée"
                                sortable
                                body={(item) => {
                                    const css = `
                                .round-indicator .p-image-preview-indicator {
                                    border-radius: 50%;
                                }`;
                                    return (
                                        <>
                                            <Link
                                                id={`custom-tooltip-btn_demd-${item.ID_RAPPORT_JOURNALIER}`}
                                                className=" text-decoration-none d-flex round-indicator"
                                                style={{ color: '#399af2' }}
                                                to={`/utilisateurs/${encodeId(item?.utilisateur_consulter?.ID_UTILISATEUR)}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                }}
                                                data-pr-position="bottom"
                                            >
                                                {item?.utilisateur_consulter ?
                                                    <div className="d-flex round-indicator">
                                                        {item?.utilisateur_consulter?.IMAGE ? (
                                                            <Image
                                                                src={item?.utilisateur_consulter?.IMAGE}
                                                                alt="Image"
                                                                className="rounded-5"
                                                                imageClassName="rounded-5 object-fit-cover"
                                                                imageStyle={{ width: "30px", height: "30px" }}
                                                                style={{ width: "30px", height: "30px" }}
                                                                preview
                                                            />
                                                        ) : (
                                                            <div style={{
                                                                width: '30px', height: '30px',
                                                                borderRadius: '50%', backgroundColor: '#ccc', display: 'flex',
                                                                justifyContent: 'center', alignItems: 'center', color: 'black', fontWeight: 'bold'
                                                            }}>
                                                                {item?.utilisateur_consulter?.NOM.charAt(0)}{item?.utilisateur_consulter?.PRENOM.charAt(0)}
                                                            </div>
                                                        )}

                                                        <div className="ml-2 mt-1">
                                                            <div className="font-bold">
                                                                {item?.utilisateur_consulter?.USERNAME}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    : '-'}

                                            </Link>
                                            <style>{css}</style>
                                        </>
                                    );
                                }}
                            />



                            <Column
                                field="TOTAL"
                                header="Total"
                                sortable
                                body={(item) => {
                                    return (
                                        <span>{item.TOTAL ? parseInt(item.TOTAL).toLocaleString('fr-FR') : 0} Fbu</span>
                                    );
                                }}
                            />
                            <Column
                                field="DETTE_OCTROYEE"
                                header="Dette octroyée"
                                sortable
                                body={(item) => {
                                    return (
                                        <span>{item.DETTE_OCTROYEE ? parseInt(item.DETTE_OCTROYEE).toLocaleString('fr-FR') : 0} Fbu</span>
                                    );
                                }}
                            />
                            <Column
                                field="DETTE_PAYEE"
                                header="Dette payé"
                                sortable
                                body={(item) => {
                                    return (
                                        <span>{item.DETTE_PAYEE ? parseInt(item.DETTE_PAYEE).toLocaleString('fr-FR') : 0} Fbu</span>
                                    );
                                }}
                            />
                            <Column
                                field="CASH"
                                header="Cash deposé"
                                sortable
                                body={(item) => {
                                    return (
                                        <span>{item.CASH ? parseInt(item.CASH).toLocaleString('fr-FR') : 0} Fbu</span>
                                    );
                                }}
                            />
                             <Column
                                field="EXCEDANT"
                                header="Excédent"
                                sortable
                                body={(item) => {
                                    return (
                                        <span>{item.EXCEDANT ? parseInt(item.EXCEDANT).toLocaleString('fr-FR') : 0} Fbu</span>
                                    );
                                }}
                            />

                            <Column
                                field="ETAT_RAPPORT "
                                header="Etat "
                                sortable
                                body={(item) => {
                                    return (
                                        item.ETAT_RAPPORT ?
                                            <Button className="btn-sm"
                                                data-pr-tooltip={item.ETAT_RAPPORT == ETAT_RAPPORT.EN_COURS_RAPPORTER ? "En cours de rédaction du rapport" :
                                                    item.ETAT_RAPPORT == ETAT_RAPPORT.RAPPORTER ? 'Rapport validé' : item.ETAT_RAPPORT == ETAT_RAPPORT.CONSULTER ? 'Rapport observé' :
                                                        item.ETAT_RAPPORT == ETAT_RAPPORT.ANNULER ? 'Rapport annulé' : "-"}
                                                tooltip tooltipOptions={{ position: 'top' }}
                                                style={{
                                                    width: 25, height: 25, backgroundColor: etatRapportjournalierColor(
                                                        item.ETAT_RAPPORT).backgroundColor,
                                                    color: etatRapportjournalierColor(item.ETAT_RAPPORT
                                                    ).textColor, border: "none"
                                                }}
                                                icon={options => {
                                                    return <span className="mb-1"
                                                        dangerouslySetInnerHTML={{
                                                            __html: etatRapportjournalierColor(
                                                                item.ETAT_RAPPORT).icon
                                                        }} />
                                                }} />
                                            : '-'
                                    );


                                }}
                            />
                            <Column
                                field="DATE_DEBUT "
                                header="Date debut "
                                sortable

                                body={(item) => {
                                    return moment(item.DATE_DEBUT).format("DD/MM/YYYY HH:mm");

                                }}
                            />

                            <Column
                                field="DATE_FIN"
                                header="Date fin "
                                sortable
                                body={(item) => {
                                    return moment(item.DATE_FIN).format("DD/MM/YYYY HH:mm");

                                }}
                            />


                        </DataTable>




                    </div>
                </div >
            </div >
            <Outlet />
        </>
    );
}
