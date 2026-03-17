import { Link, Outlet, useNavigate, useNavigation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setBreadCrumbItemsAction, setToastAction } from "../../../store/actions/appActions";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import fetchApi from "../../../helpers/fetchApi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import Loading from "../../../components/app/Loading";
import { userSelector } from "../../../store/selectors/userSelector";
import { Dropdown } from "primereact/dropdown";



export default function RapportJournalier_Detail_liste_page() {
  const [selectedCity, setSelectedCity] = useState(null);
  const [date, setDate] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [totalRecords, setTotalRecords] = useState(1);
  const [ldetailBcommande, setLdetailBcommande] = useState([]);

  const paginatorLeft = <Button type="button" icon="pi pi-refresh" text />;
  const paginatorRight = <Button type="button" icon="pi pi-download" text />;
  const [selectedItems, setSelectedItems] = useState(null);
  const menu = useRef(null);
  const [inViewMenuItem, setInViewMenuItem] = useState(null);
  const [globalLoading, setGloabalLoading] = useState(false);
  const user = useSelector(userSelector)
  const [detailrappselect, setDetailrappselect] = useState(null);
  const [detailRppdata, setDetailRppdata] = useState([]);
  const [isLoadingdetailRapp, setIsLoadingdetailRapp] = useState(true)
  const [userSearch, setUserSearch] = useState("")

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
      setSelectedItems(ldetailBcommande);
    } else {
      setSelectAll(false);
      setSelectedItems([]);
    }
  };

  const utilisateurSelected = async (utilisateur) => {
    setDetailrappselect(utilisateur);
  };

  //fonction pour lister les rapport journalier

  const fetchallRappjourn = useCallback(async () => {
    try {
      setIsLoadingdetailRapp(true)
      var url = `/rapportjournalier/rapportjournalier/findAll?userId=${user.ID_UTILISATEUR}&`
      if (userSearch.trim() != "") {
        url += `search=${userSearch}`
      }
      const res = await fetchApi(url);
      setDetailRppdata(
        res.result.data.map((util) => {
          return {
            name: util.CODE_RAPPORT ,
            code: util.ID_RAPPORT_JOURNALIER,
          };
        })
      );
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoadingdetailRapp(false)
    }
  }, [userSearch]);
  useEffect(() => {
    fetchallRappjourn();
  }, [userSearch]);



  const fetchListe = useCallback(async () => {
    try {
      setLoading(true);
      const baseurl = `/rapportjournalier/rapportjournalier/findAlldetailsRapport?userId=${user.ID_UTILISATEUR}&`;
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
      if (detailrappselect) {
        url += `reference=${detailrappselect.code}&`;
      }

      const res = await fetchApi(url);
      setLdetailBcommande(res.result.data);
      setTotalRecords(res.result.totalRecords);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [lazyState,detailrappselect]);

  useEffect(() => {
    fetchListe();
  }, [lazyState,detailrappselect]);


  useEffect(() => {
    document.title = "Détails du rapport journalier"
    dispacth(setBreadCrumbItemsAction([
      {
        path: 'detailrapportliste',
        name: 'Détails'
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
          <h3 className="mb-3">Détails du rapport journalier</h3>

        </div>
        <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
          <div className="d-flex  align-items-center">
            <div className="p-input-icon-left">
              <i className="pi pi-search" />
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
                value={detailrappselect}
                onChange={(e) => utilisateurSelected(e.value)}
                options={detailRppdata}
                filter
                filterBy="name"
                optionLabel="name"
                placeholder="Réference rapport"
                className="w-full md:w-14rem mx-2 no-p"
                showClear
                onFilter={e => {
                  setUserSearch(e.originalEvent.target.value)
                }}
                filterIcon={isLoadingdetailRapp ? "pi pi-spin pi-spinner" : undefined}
              />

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
              rowsPerPageOptions={[10, 25, 50, 250, 500, 1000]}
              paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
              currentPageReportTemplate={` {first} - {last} dans ${totalRecords} éléments`}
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
                field="medicaments.NOM"
                header="Service"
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

                        <div className="ml-2">
                          <div className="font-bold">
                            {item?.typeservicesRapp ? item?.typeservicesRapp?.DESCRIPTION : '-'}

                          </div>
                        </div>
                      </div>
                      <style>{css}</style>
                    </>
                  );
                }}
              />


              <Column
                field="HORS_HOSP"
                header="Hors-hospit"
                sortable
                body={(item) => {
                  return (
                    <span>{item.HORS_HOSP ? parseFloat(item.HORS_HOSP).toLocaleString('fr-FR') : 0} Fbu</span>
                  )
                }}
              />

              <Column
                field="MATERNITE "
                header="M & H"
                sortable
                body={(item) => {
                  return (
                    <span>{item.HOSP_MATERNITE ? parseFloat(item.HOSP_MATERNITE).toLocaleString('fr-FR') : 0} Fbu</span>
                  )
                }}
              />

              <Column
                field="MATERNITE "
                header="D.octroye hors"
                sortable
                body={(item) => {
                  return (
                    <span>{item.DETTE_OCTROYE ? parseFloat(item.DETTE_OCTROYE).toLocaleString('fr-FR') : 0} Fbu</span>
                  )
                }}
              />
              <Column
                field="MATERNITE "
                header="D.octroye M&H"
                sortable
                body={(item) => {
                  return (
                    <span>{item.DETE_OCTROYE_HOSPMATER ? parseFloat(item.DETE_OCTROYE_HOSPMATER).toLocaleString('fr-FR') : 0} Fbu</span>
                  )
                }}
              />
              <Column
                field="MATERNITE "
                header="D.paye hors"
                sortable
                body={(item) => {
                  return (
                    <span>{item.DETTE_PAYE ? parseFloat(item.DETTE_PAYE).toLocaleString('fr-FR') : 0} Fbu</span>
                  )
                }}
              />
              <Column
                field="MATERNITE "
                header="D.paye M&H"
                sortable
                body={(item) => {
                  return (
                    <span>{item.DETTE_PAYE_HOSPMATERN ? parseFloat(item.DETTE_PAYE_HOSPMATERN).toLocaleString('fr-FR') : 0} Fbu</span>
                  )
                }}
              />


              <Column
                field="DATE_INSERTION"
                header="Date"
                sortable
                body={(item) => {
                  const date = new Date(item.DATE_INSERTION);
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
