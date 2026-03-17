import { Link, Outlet, useNavigate, useNavigation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { setBreadCrumbItemsAction, setToastAction, } from "../../store/actions/appActions";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Dialog } from 'primereact/dialog';
import moment from "moment";
import fetchApi from "../../helpers/fetchApi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { SlideMenu } from "primereact/slidemenu";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import Loading from "../../components/app/Loading";
import { Dropdown } from "primereact/dropdown";
import { Image } from "primereact/image";
import { InputSwitch } from 'primereact/inputswitch';
import { Tooltip } from 'primereact/tooltip';
import statutComdeMedicaColor from "../../helpers/statutComdeAccessColor";
import { encodeId } from "../../utils/IdEncryption";

export default function Commande_liste_page() {
    const [isVisible, setIsVisible] = useState(false);
    const [selectAll, setSelectAll] = useState(false);
    const [loading, setLoading] = useState(true);
    const [totalRecords, setTotalRecords] = useState(1);
    const [commandes, setCommandes] = useState([]);
    const paginatorLeft = <Button type="button" icon="pi pi-refresh" text />;
    const paginatorRight = <Button type="button" icon="pi pi-download" text />;
    const [selectedItems, setSelectedItems] = useState(null);
    const menu = useRef(null);
    const [globalLoading, setGloabalLoading] = useState(false);
    const [fournisseurselect, setFournisseurselect] = useState(null);
    const [fournisseursdata, setFournisseursdata] = useState([]);
    const [userSearch, setUserSearch] = useState("");
    const [isLoadingFournisseur, setIsLoadingFournisseur] = useState(true);;
    const [auteurdata, setAuteurdata] = useState([]);
    const [isLoadingAuteur, setIsLoadingAuteur] = useState(true);
    const [auteurselect, setAuteurselect] = useState(null);
    const [statutselect, setStatuselect] = useState(null);
    const [commandesdata, setCommandedata] = useState([]);
    const [isLoadingStatut, setIsLoadingStatut] = useState(true);

    const navigate = useNavigate();
    const fournisseurSelected = async (fournisseurs) => {
        setFournisseurselect(fournisseurs);////////////////////////////////////////
    };

    const auteurSelected = async (auteurs) => {
        setAuteurselect(auteurs);////////////////////////////////////////
    };

    const statutSelected = async (commandes) => {
        setStatuselect(commandes);////////////////////////////////////////
    };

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
            setSelectedItems(commandes);
        } else {
            setSelectAll(false);
            setSelectedItems([]);
        }
    };


    //fonction pour lister les fournisseur dans un dropdown la filtre d'un session //////////////////////////

    const fetchFourniseurs = useCallback(async () => {
        try {
            setIsLoadingFournisseur(true)
            var url = `/produit/fournisseurs/fetchfourni?`;
            if (userSearch.trim() != "") {
                url += `search=${userSearch}`
            }
            const res = await fetchApi(url);
            setFournisseursdata(
                res.result.data.map((access) => {
                    return {
                        name: access.NOM_COMPLET,
                        code: access.IDFOURNISSEUR,
                    };
                })
            );

        } catch (error) {
            console.log(error);
        } finally {
            setIsLoadingFournisseur(false)
        }
    }, [userSearch]);
    useEffect(() => {
        fetchFourniseurs();
    }, [userSearch]);



    const fetchUtilisateurs = useCallback(async () => {
        try {
            setIsLoadingAuteur(true)
            var url = `/administration/utilisateurs/fetch?`;
            if (userSearch.trim() != "") {
                url += `search=${userSearch}`
            }
            const res = await fetchApi(url);
            setAuteurdata(
                res.result.data.map((access) => {
                    return {
                        name: access.USERNAME,
                        code: access.ID_UTILISATEUR,
                    };
                })
            );

        } catch (error) {
            console.log(error);
        } finally {
            setIsLoadingAuteur(false)
        }
    }, [userSearch]);
    useEffect(() => {
        fetchUtilisateurs();
    }, [userSearch]);


    //fonction pour lister les commandes
    const fetchCommande = useCallback(async () => {
        try {
            setLoading(true);
            const baseurl = `/produit/commande/fetchcommande?`;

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
            if (fournisseurselect) {
                url += `fournisseurs=${fournisseurselect.code}&`;//////////////////////////////
            }

            if (auteurselect) {
                url += `auteur=${auteurselect.code}&`;//////////////////////////////

            }
            if (statutselect) {
                url += `statut=${statutselect.code}&`;//////////////////////////////
            }
            const res = await fetchApi(url);
            //console.log(res)
            setCommandes(res.result.data);
            setTotalRecords(res.result.totalRecords);

        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }, [lazyState, fournisseurselect, auteurselect,statutselect]);

    useEffect(() => {
        fetchCommande();
    }, [lazyState, fournisseurselect, auteurselect,statutselect]);

    //fonction pour lister les statuts commande dans un dropdown la filtre d'un session //////////////////////////

    const fetchCommand = useCallback(async () => {
        try {
            setIsLoadingStatut(true)
            var url = `/produit/statut_requis/fetch?`;
            if (userSearch.trim() != "") {
                url += `search=${userSearch}`
            }
            const res = await fetchApi(url);
            setCommandedata(
                res.result.data.map((acc) => {
                    return {
                        name: acc.DESCRIPTION,
                        code: acc.IDSTATUT_CMD_ACCESSOIRES,
                    };
                })
            );

        } catch (error) {
            console.log(error);
        } finally {
            setIsLoadingStatut(false)
        }
    }, [userSearch]);
    useEffect(() => {
        fetchCommand();
    }, [userSearch]);

    useEffect(() => {
        document.title = "Commande"
        dispacth(setBreadCrumbItemsAction([
            {
                path: 'commande',
                name: 'Commande'
            },
        ]));
        return () => {
            dispacth(setBreadCrumbItemsAction([]));
        };
    }, []);


    return (
        <>
            <ConfirmDialog closable dismissableMask={true} />
            {globalLoading && <Loading />}
            <div className="px-4 py-3 main_content">
                <div className="d-flex align-items-center justify-content-between">
                    <h1 className="mb-3">Commande</h1>
                    <Button
                        label="Commande"
                        icon="pi pi-plus"
                        size="small"
                        onClick={() => {
                            navigate("/commande/add");
                        }}
                    />

                </div>
                <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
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
                        <div className="p-input-icon-left ml-3">

                            <Dropdown
                                value={fournisseurselect}
                                onChange={(e) => fournisseurSelected(e.value)}
                                options={fournisseursdata}
                                filter
                                filterBy="name"
                                optionLabel="name"
                                placeholder="Fournisseur"
                                className="w-full md:w-14rem mx-2 no-p"
                                showClear
                                onFilter={e => {
                                    setUserSearch(e.originalEvent.target.value)
                                }}
                                filterIcon={isLoadingFournisseur ? "pi pi-spin pi-spinner" : undefined}
                            />
                        </div>

                        <div className="p-input-icon-left ml-3">
                            <Dropdown
                                value={auteurselect}
                                onChange={(e) => auteurSelected(e.value)}
                                options={auteurdata}
                                filter
                                filterBy="name"
                                optionLabel="name"
                                placeholder="Auteur"
                                className="w-full md:w-14rem mx-2 no-p"
                                showClear
                                onFilter={e => {
                                    setUserSearch(e.originalEvent.target.value)
                                }}
                                filterIcon={isLoadingAuteur ? "pi pi-spin pi-spinner" : undefined}
                            />
                        </div>
                    </div>
                    <div className="p-input-icon-left ml-3">

                        <Dropdown
                            value={statutselect}
                            onChange={(e) => statutSelected(e.value)}
                            options={commandesdata}
                            filter
                            filterBy="name"
                            optionLabel="name"
                            placeholder="Statut"
                            className="w-full md:w-14rem mx-2 no-p"
                            showClear
                            onFilter={e => {
                                setUserSearch(e.originalEvent.target.value)
                            }}
                            filterIcon={isLoadingStatut ? "pi pi-spin pi-spinner" : undefined}
                        />
                    </div>
                </div>
                <div className="content">
                    <div className="shadow rounded mt-3 pr-1 bg-white">
                        <DataTable
                            lazy
                            size={'small'}
                            value={commandes}
                            // showGridlines
                            tableStyle={{ minWidth: "50rem" }}
                            className=""
                            paginator
                            rowsPerPageOptions={[5, 10, 25, 50]}
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                            currentPageReportTemplate={`{first} - {last} dans ${totalRecords} éléments`}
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
                                header="Ref"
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
                                                id={`Nocmnde-${item.ID_COMMANDE}`}
                                                className="text-decoration-none d-flex round-indicator"
                                                style={{ color: '#399af2' }}
                                                to={`/commande/detail/${encodeId(item?.ID_COMMANDE)}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                }}
                                                data-pr-position="bottom"
                                            >
                                                <span>{item.NUMERO_COMMANDE}</span>
                                            </Link>
                                        </>
                                    );
                                }}
                            />


                            <Column
                                field="IMAGE"
                                header="Auteur"
                                frozen
                                sortable
                                body={(item) => {
                                    const css = `
                                .round-indicator .p-image-preview-indicator {
                                    border-radius: 50%;
                                }`;
                                    return (
                                        <>

                                            <Link
                                                id={`custom-tooltip-btn_demd-${item.ID_REQUISITION}`}
                                                className=" text-decoration-none d-flex round-indicator"
                                                style={{ color: '#399af2' }}
                                                to={`/utilisateurs/${encodeId(item?.utilisateurcomde?.ID_UTILISATEUR)}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                }}
                                                data-pr-position="bottom"
                                            >
                                                {item?.utilisateurcomde ?

                                                    <div className="d-flex round-indicator">

                                                        {item?.utilisateurcomde ? (
                                                            <Image
                                                                src={item?.utilisateurcomde?.IMAGE}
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
                                                                {item?.utilisateurcomde?.NOM.charAt(0)}{item?.utilisateurcomde?.PRENOM.charAt(0)}
                                                            </div>
                                                        )}
                                                        <div className="ml-2 mt-1">
                                                            <div className="font-bold">
                                                                {item?.utilisateurcomde?.USERNAME}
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
                            {/* 
                            <Column
                                field="IMAGE"
                                header="Chef pharmacien"
                                frozen
                                sortable
                                body={(item) => {
                                    const css = `
                                .round-indicator .p-image-preview-indicator {
                                    border-radius: 50%;
                                }`;
                                    return (

                                        <>
                                            <Link
                                                id={`custom-tooltip-btn_demd-${item.ID_REQUISITION}`}
                                                className=" text-decoration-none d-flex round-indicator"
                                                style={{ color: '#399af2' }}
                                                to={`/utilisateurs/${encodeId(item?.chefutilisateurcomde?.ID_UTILISATEUR)}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                }}
                                                data-pr-position="bottom"
                                            >
                                                {item?.chefutilisateurcomde ?

                                                    <div className="d-flex round-indicator">
                                                        {item?.chefutilisateurcomde ? (
                                                            <Image
                                                                src={item?.chefutilisateurcomde?.IMAGE}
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
                                                                {item?.chefutilisateurcomde?.NOM.charAt(0)}{item?.chefutilisateurcomde?.PRENOM.charAt(0)}
                                                            </div>
                                                        )}

                                                        <div className="ml-2 mt-1">
                                                            <div className="font-bold">
                                                                {item?.chefutilisateurcomde?.NOM} {item?.chefutilisateurcomde?.PRENOM}
                                                            </div>
                                                        </div>
                                                    </div>

                                                    : '-'}

                                            </Link>
                                            <style>{css}</style>
                                        </>
                                    );
                                }}
                            /> */}

                            <Column
                                field="IMAGE"
                                header="Fournisseur"
                                // frozen
                                sortable
                                body={(item) => {
                                    const css = `
                                .round-indicator .p-image-preview-indicator {
                                    border-radius: 50%;
                                }`;
                                    return (
                                        <>

                                            <Link
                                                id={`custom-tooltip-btn_demd-${item.ID_REQUISITION}`}
                                                className=" text-decoration-none d-flex round-indicator"
                                                style={{ color: '#399af2' }}
                                                to={`/fournisseurs/${encodeId(item?.fournisseur?.IDFOURNISSEUR)}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                }}
                                                data-pr-position="bottom"
                                            >
                                                {item?.fournisseurs ?

                                                    <div className="d-flex round-indicator">

                                                        <div style={{
                                                            width: '30px', height: '30px',
                                                            borderRadius: '50%', backgroundColor: '#ccc', display: 'flex',
                                                            justifyContent: 'center', alignItems: 'center', color: 'black', fontWeight: 'bold'
                                                        }}>
                                                            {item?.fournisseurs?.NOM_COMPLET.charAt(0)}
                                                        </div>
                                                        <div className="ml-2 mt-1">
                                                            <div className="font-bold">
                                                                {item?.fournisseurs?.NOM_COMPLET}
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
                                field="TOTAL_REQUISITION"
                                header="Montant Total"
                                sortable
                                body={(item) => {
                                    return (
                                        <span>{item.TOTAL_COMMANDE ? parseInt(item.TOTAL_COMMANDE).toLocaleString('fr-FR') : 0} Fbu</span>
                                    );
                                }}
                            />

                            <Column
                                field="STATUT "
                                header="Statut "
                                sortable
                                body={(item) => {
                                    return (
                                        item.statutcomdeaccessoires ?
                                            <Button className="btn-sm"
                                                data-pr-tooltip={item.statutcomdeaccessoires ? item.statutcomdeaccessoires.DESCRIPTION : "-"}
                                                tooltip tooltipOptions={{ position: 'top' }}
                                                style={{
                                                    width: 30, height: 30, backgroundColor: statutComdeMedicaColor(
                                                        item.statutcomdeaccessoires.IDSTATUT_CMD_ACCESSOIRES).backgroundColor,
                                                    color: statutComdeMedicaColor(item.statutcomdeaccessoires.IDSTATUT_CMD_ACCESSOIRES
                                                    ).textColor, border: "none"
                                                }}
                                                icon={options => {
                                                    return <span className="mb-1"
                                                        dangerouslySetInnerHTML={{
                                                            __html: statutComdeMedicaColor(
                                                                item.statutcomdeaccessoires.IDSTATUT_CMD_ACCESSOIRES).icon
                                                        }} />
                                                }} />
                                            : '-'
                                    );


                                }}
                            />
                            <Column
                                field="DATE_COMMANDE_MP "
                                header="Date "
                                sortable
                                body={(item) => {
                                    return moment(item.DATE_REQUISITION).format("DD/MM/YYYY");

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
