import { Link, Outlet, useNavigate, useNavigation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions";
import { welcome_routes_items } from "../../routes/welcome/welcome_routes";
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



export default function Commande_detail_liste_page() {
  const [selectedCity, setSelectedCity] = useState(null);
  const [date, setDate] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const [loading, setLoading] = useState(true);

  const [ldetailBcommande, setLdetailBcommande] = useState([]);
  const [totalRecords, setTotalRecords] = useState(1);

  const paginatorLeft = <Button type="button" icon="pi pi-refresh" text />;
  const paginatorRight = <Button type="button" icon="pi pi-download" text />;
  const [selectedItems, setSelectedItems] = useState(null);
  const menu = useRef(null);
  const [userSearch, setUserSearch] = useState("");
  const [inViewMenuItem, setInViewMenuItem] = useState(null);
  const [globalLoading, setGloabalLoading] = useState(false);
  const [commandeselect, setCommandeselect] = useState(null);
  const [commandesdata, setCommandedata] = useState([]);
  const [isLoadingCommande, setIsLoadingCommande] = useState(true);
  const [accessoiresselect, setAccessoiresselect] = useState(null);
  const [accessoiresdata, setAccessoiresdata] = useState([]);

  const [visibleStatut, setVisibleStatut] = useState(false);

  const navigate = useNavigate();
  const commandeSelected = async (commandes) => {
    setCommandeselect(commandes);////////////////////////////////////////
  };
  const accessoiresSelected = async (accessoires) => {
    setAccessoiresselect(accessoires); ////////////////////////////////////////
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
      setSelectedItems(ldetailBcommande);
    } else {
      setSelectAll(false);
      setSelectedItems([]);
    }
  };
  //fonction pour lister les commande dans un dropdown la filtre d'un session //////////////////////////

  const fetchCommand = useCallback(async () => {
    try {
      setIsLoadingCommande(true)
      var url = `/produit/commande/fetchcommande?`;
      if (userSearch.trim() != "") {
        url += `search=${userSearch}`
      }
      const res = await fetchApi(url);
      setCommandedata(
        res.result.data.map((access) => {
          return {
            name: access.NUMERO_COMMANDE,
            code: access.ID_COMMANDE,
          };
        })
      );

    } catch (error) {
      console.log(error);
    } finally {
      setIsLoadingCommande(false)
    }
  }, [userSearch]);
  useEffect(() => {
    fetchCommand();
  }, [userSearch]);
  //fonction pour lister les accessoires dans un dropdown la filtre d'un session 
  const fetchallaccessoires = useCallback(async () => {
    try {
      var url = `/produit/requisition/fetchAlldetailsrequis?`
      const res = await fetchApi(url);
      setAccessoiresdata(
        res.result.data.map((access) => {
          return {
            name: access.stockaccessoires.accessoires?.NOM_ACCESSOIRE,
            code: access.ID_DETAILREQUISITION,
          };
        })
      );
    } catch (error) {
      console.log(error);
    }

  }, []);
  useEffect(() => {
    fetchallaccessoires();
  }, []);

  const fetchListe = useCallback(async () => {
    try {
      setLoading(true);
      const baseurl = `/produit/commande/fetchAlldetailscommande?`;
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
      if (commandeselect) {
        url += `commande=${commandeselect.code}&`;//////////////////////////////
      }
      if (accessoiresselect) {
        url += `initial=${accessoiresselect.code}&`; //////////////////////////////
      }

      const res = await fetchApi(url);

      setLdetailBcommande(res.result.data);
      setTotalRecords(res.result.totalRecords);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [lazyState, commandeselect, accessoiresselect]);


  useEffect(() => {
    document.title = "Détails de requis"
    dispacth(setBreadCrumbItemsAction([
      {
        path: 'detailsrequisitionner',
        name: 'Détails'
      },

    ]));
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);


  useEffect(() => {
    fetchListe();
  }, [lazyState, commandeselect, accessoiresselect]);


  //calcule du montant total
  const totalValue = ldetailBcommande.reduce((total, commde) => {
    if (commde && commde.QUANTITECOMMANDEE && commde.PRIXUNITAIRE) {
      return total + parseFloat(commde.QUANTITECOMMANDEE) * parseFloat(commde.PRIXUNITAIRE);
    }
    return total;
  }, 0);

  const formattedTotal = totalValue !== null ? totalValue.toLocaleString('fr') : '';

  return (
    <>
      <ConfirmDialog closable dismissableMask={true} />
      {globalLoading && <Loading />}
      <div className="px-4 py-3 main_content">
        <div className="d-flex align-items-center justify-content-between">
          <h3 className="mb-3">Détails de commande</h3>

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
                value={commandeselect}
                onChange={(e) => commandeSelected(e.value)}
                options={commandesdata}
                filter
                filterBy="name"
                optionLabel="name"
                placeholder="Ref commande"
                className="w-full md:w-14rem mx-2 no-p"
                showClear
                onFilter={e => {
                  setUserSearch(e.originalEvent.target.value)
                }}
                filterIcon={isLoadingCommande ? "pi pi-spin pi-spinner" : undefined}
              />
            </div>

            <div className="p-input-icon-left ml-3">
              <Dropdown
                value={accessoiresselect}
                onChange={(e) => accessoiresSelected(e.value)}
                options={accessoiresdata}
                filter
                filterBy="name"
                optionLabel="name"
                placeholder="Accessoire"
                className="w-full md:w-14rem mx-2 no-p"
                showClear
              />
            </div>
            <div className="selection-actions d-flex align-items-right">
              <div className="row justify-content-center">
                <div className="text-muted mx-6">
                  <strong className="ml-2">Montant Total</strong>
                </div>
                <span className="p-menuitem-text ">
                  <strong className=" ml-3 " style={{ color: 'blue' }}>
                    {formattedTotal} FBU
                  </strong>
                </span>
              </div>
            </div>

          </div>
        </div>
        <div className="content">
          <div className="shadow rounded mt-3 pr-1 bg-white">
            <DataTable
              lazy
              value={ldetailBcommande}
              tableStyle={{ minWidth: "50rem" }}
              className=""
              paginator
              size="small"
              rowsPerPageOptions={[5, 10, 25, 50]}
              paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
              currentPageReportTemplate={`Affichage de {first} à {last} dans ${totalRecords} éléments`}
              emptyMessage="Aucun element trouvé"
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
              {/* <Column
                field="NUMERO_COMMANDE_MP"
                header="Nº commande"
                sortable
                body={(item) => <span>{item?.bonCommandeMP ?.NUMERO_COMMANDE_MP?item?.bonCommandeMP ?.NUMERO_COMMANDE_MP:'-'}</span>}
              /> */}

              <Column
                field="accessoires.NOM_ACCESSOIRE"
                header="Accessoire"
                frozen
                sortable
                body={(item) => {
                  const css = `
                            .round-indicator .p-image-preview-indicator {
                            border-radius: 50%
                            }`;
                  return (

                    <>
                      <div className="d-flex round-indicator">
                        <div style={{
                          width: '30px', height: '30px',
                          borderRadius: '50%', backgroundColor: '#ccc', display: 'flex',
                          justifyContent: 'center', alignItems: 'center', color: 'black', fontWeight: 'bold'
                        }}>
                          {item?.accessoiresrequis?.stockaccessoires?.accessoires?.NOM_ACCESSOIRE.charAt(0)}
                        </div>
                        <div className="ml-2">
                          <div className="font-bold">

                            {item?.accessoiresrequis?.stockaccessoires?.accessoires?.NOM_ACCESSOIRE}


                          </div>
                        </div>
                      </div>
                      <style>{css}</style>
                    </>
                  );
                }}
              />


              <Column
                field="QUANTITE"
                header="Quantité"
                sortable
                body={(item) => {
                  return (
                    <span>{item.QUANTITECOMMANDEE ? parseFloat(item.QUANTITECOMMANDEE).toLocaleString('fr-FR') : 0} </span>
                  )
                }}
              />

              <Column
                field="PRIXUNITAIRE"
                header="P.A.U"
                sortable
                body={(item) => {
                  return (
                    <span>{item.PRIXUNITAIRE ? parseFloat(item.PRIXUNITAIRE).toLocaleString('fr-FR') : 0} Fbu</span>
                  )
                }}
              />

              <Column
                field="Prix total"
                header="P.T"
                sortable
                body={(item) => {
                  return (
                    item.PRIXUNITAIRE !== 0 ? (
                      <span>
                        {item?.QUANTITECOMMANDEE && item?.PRIXUNITAIRE ? (parseFloat(item?.QUANTITECOMMANDEE) * parseFloat(item?.PRIXUNITAIRE)).toLocaleString('fr')
                          : 0} FBU</span>
                    ) : ('-')

                  )
                }}
              />
              <Column
                field="DATE_ENREGISTREMENT"
                header="Date"
                sortable
                body={(item) => {
                  const date = new Date(item.DATE_ENREGISTREMENT);
                  return date.toLocaleString('fr-FR', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',

                  })
                }}

              />

            </DataTable>
          </div>
        </div>
      </div>
      <Outlet />
    </>
  );
}
