import { Link, Outlet, useNavigate, useNavigation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { setBreadCrumbItemsAction, setToastAction, } from "../../store/actions/appActions";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import moment from "moment";
import fetchApi from "../../helpers/fetchApi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import Loading from "../../components/app/Loading";
import { Image } from "primereact/image";
import { Tooltip } from 'primereact/tooltip';
import commande from '../../../public/images/commande.jpg'
import statutFacturationColor from "../../helpers/statutFacturationColor";
import statutCommandeMpsColor from "../../helpers/statutCommandeMpsColor";

// avatar2

export default function Detail_paiement_fourn() {
    const [isVisible, setIsVisible] = useState(false);
    const [selectAll, setSelectAll] = useState(false);
    const [loading, setLoading] = useState(true);
    const [totalRecords, setTotalRecords] = useState(1);
    const [cmdClient, setCmdClient] = useState([]);
    const paginatorLeft = <Button type="button" icon="pi pi-refresh" text />;
    const paginatorRight = <Button type="button" icon="pi pi-download" text />;
    const [selectedItems, setSelectedItems] = useState(null);
    const menu = useRef(null);
    const [inViewMenuItem, setInViewMenuItem] = useState(null);
    const [globalLoading, setGloabalLoading] = useState(false);

    const [visibleStatut, setVisibleStatut] = useState(false);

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
            setSelectedItems(stockmp);
        } else {
            setSelectAll(false);
            setSelectedItems([]);
        }
    };

    const fetchstockmp = useCallback(async () => {
        try {
            setLoading(true);
             const baseurl = `/administration/detailpaiementFourn/fetch?`;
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
            const res = await fetchApi(url);
         

            setCmdClient(res.result.data);
            setTotalRecords(res.result.totalRecords);

        } catch (error) {
            console.log(error);
        } finally {
            setLoading(false);
        }
    }, [lazyState]);


    useEffect(() => {
        document.title = "Détail paiement"
        dispacth(setBreadCrumbItemsAction([
            {
                path: 'detail_paiement_fourn',
                name: 'Historique'
            },
        ]));
        return () => {
            dispacth(setBreadCrumbItemsAction([]));
        };
    }, []);



    useEffect(() => {
        fetchstockmp();
    }, [lazyState]);



    return (
        <>
            <ConfirmDialog closable dismissableMask={true} />
            {globalLoading && <Loading />}
            <div className="px-4 py-3 main_content">
                <div className="d-flex align-items-center justify-content-between">
                    <h3 className="mb-3">Historique </h3>
                </div>
                <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
                    <div className="d-flex  align-items-center">
                        <div className="p-input-icon-left">
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="black" className="bi bi-search" viewBox="0 0 16 16">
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

                    </div>

                </div>
                <div className="content">
                    <div className="shadow rounded mt-3 pr-1 bg-white">
                        <DataTable
                            lazy
                            value={cmdClient}
                            tableStyle={{ minWidth: "50rem" }}
                            className=""
                            paginator
                            size="small"
                            rowsPerPageOptions={[5, 10, 25, 50]}
                            paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                            currentPageReportTemplate={`{first} - {last} dans ${totalRecords} éléments`}
                            emptyMessage="Aucun élément trouvé"
                            // paginatorLeft={paginatorLeft}
                            // paginatorRight={paginatorRight}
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
                        // size="normal"
                        >

                            <Column
                                field="DATE_INSERTION "
                                header="Date "
                                sortable
                                body={(item) => {
                                    return moment(item.DATE_INSERTION).format("DD/MM/YYYY");

                                }}
                            />



                            <Column
                                field="IMAGE"
                                header="Nº commande"
                                // frozen
                                sortable
                                body={(item) => {
                                    const css = `
                            .round-indicator .p-image-preview-indicator {
                            border-radius: 50%
                            }`;
                                    return (

                                        <>
                                            <Tooltip target={`#Nocmnde-${item.detailPaiementFourn?.ID_BON_COMM_MP}`} className="w-5">
                                                <div className="form-group col-md">
                                                    <div className="row d-flex">
                                                        <div className="col-md-3 ml-1">
                                                            <Image
                                                                src={commande}
                                                                alt="Image"
                                                                className="rounded-1"
                                                                imageClassName="rounded-1 object-fit-cover"
                                                                imageStyle={{ width: '100px', height: '100px' }}
                                                                style={{ width: '100px', height: '100px' }}
                                                            />
                                                        </div>
                                                        <div className="col-sm ml-1">
                                                            <div className="form-group col-sm">
                                                                <div className="row">
                                                                    <div className="col-md-4">
                                                                        <label className="label mb-1">Nº Facture</label>
                                                                    </div>
                                                                    <div className="col-sm">: {item.detailPaiementFourn?.NUMERO_COMMANDE_MP}</div>
                                                                </div>
                                                            </div>
                                                            <div className="form-group col-sm">
                                                                <div className="row">
                                                                    <div className="col-md-4">
                                                                        <label className="label mb-1">Date</label>
                                                                    </div>
                                                                    <div className="col-sm">: {moment(item.detailPaiementFourn?.DATE_INSERTION).format("DD/MM/YYYY")}</div>
                                                                </div>
                                                            </div>

                                                            <div className="form-group col-sm">
                                                                <div className="row">
                                                                    <div className="col-md-4">
                                                                        <label className="label mb-1">Statut</label>
                                                                    </div>
                                                                    <div className="col-sm row ml-0" > :
                                                                        {item.detailPaiementFourn?.statutbonCommendeMP ?
                                                                            <div
                                                                                className=" ml-1 d-flex align-items-center py-0 px-1 rounded  text-center w-max"
                                                                                style={{
                                                                                    backgroundColor: statutCommandeMpsColor(
                                                                                        item.detailPaiementFourn?.statutbonCommendeMP?.ID_STATUT_BON_DE_COMMANDE_MP

                                                                                    ).backgroundColor,
                                                                                    color: statutCommandeMpsColor(
                                                                                        item.detailPaiementFourn?.statutbonCommendeMP?.ID_STATUT_BON_DE_COMMANDE_MP

                                                                                    ).textColor,
                                                                                }}
                                                                            >
                                                                                <span
                                                                                    className="mb-1"
                                                                                    dangerouslySetInnerHTML={{
                                                                                        __html: statutCommandeMpsColor(
                                                                                            item.detailPaiementFourn?.statutbonCommendeMP?.ID_STATUT_BON_DE_COMMANDE_MP

                                                                                        ).icon,
                                                                                    }}
                                                                                />
                                                                                <span className="ml-1" style={{ fontSize: 13 }}>
                                                                                    {item.detailPaiementFourn?.statutbonCommendeMP
                                                                                        ? item.detailPaiementFourn?.statutbonCommendeMP?.DESCRIPTION
                                                                                        : "-"}
                                                                                </span>
                                                                            </div>
                                                                            : '-'
                                                                        }

                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Tooltip>
                                            <Link
                                                id={`Nocmnde-${item.detailPaiementFourn?.ID_BON_COMM_MP}`}
                                                className="text-decoration-none d-flex round-indicator"
                                                style={{ color: '#399af2' }}
                                                to={`/commandemp/details?id=${item?.detailPaiementFourn?.ID_BON_COMM_MP}`}
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                }}
                                                data-pr-position="bottom"
                                            >
                                                <span>{item.detailPaiementFourn?.NUMERO_COMMANDE_MP}</span>
                                            </Link>
                                        </>
                                    );
                                }}
                            />


                            <Column
                                field="MONTANT_PAYE"
                                header="Montant payée"
                                sortable
                                body={(item) => {
                                    return (
                                        <span>{item.MONTANT_PAYE ? parseInt(item.MONTANT_PAYE).toLocaleString('fr-FR') : 0} Fbu</span>
                                    );
                                }}
                            />

                            <Column
                                field="Statut "
                                header="Statut "
                                sortable
                                body={(item) => {

                                    return (
                                        item.detailPaiementFourn?.statutbonCommendeMP ?
                                            <Button className="btn-sm"
                                                data-pr-tooltip={item.detailPaiementFourn?.statutbonCommendeMP 
                                                    ? item.detailPaiementFourn?.statutbonCommendeMP 
                                                        .DESCRIPTION : "-"}
                                                tooltip tooltipOptions={{ position: 'top' }}
                                                style={{
                                                    width: 35, height: 35, backgroundColor: statutCommandeMpsColor(
                                                        item.detailPaiementFourn?.statutbonCommendeMP 
                                                            ?.ID_STATUT_BON_DE_COMMANDE_MP

                                                    ).backgroundColor,
                                                    color: statutCommandeMpsColor(item.detailPaiementFourn?.statutbonCommendeMP 
                                                        .ID_STATUT_BON_DE_COMMANDE_MP
                                                    ).textColor, border: "none"
                                                }}
                                                icon={options => {
                                                    return <span
                                                        className="mb-1"
                                                        dangerouslySetInnerHTML={{
                                                            __html: statutCommandeMpsColor(
                                                                item.detailPaiementFourn?.statutbonCommendeMP
                                                                    ?.ID_STATUT_BON_DE_COMMANDE_MP

                                                            ).icon,
                                                        }}
                                                    />
                                                }} />
                                            : '-'
                                    );


                                }}
                            />



                        </DataTable>
                    </div>
                    <div style={{ position: "absolute", bottom: 0, right: 0 }} className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white">
                        <div className="mb-7">

                        </div>
                    </div>
                </div >
            </div >
            <Outlet />
        </>
    );
}
