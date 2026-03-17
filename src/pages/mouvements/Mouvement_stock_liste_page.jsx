import { Link, Outlet, useNavigate, useNavigation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setBreadCrumbItemsAction,
  setToastAction,
} from "../../store/actions/appActions";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Dropdown } from "primereact/dropdown";
import moment from "moment";
import fetchApi from "../../helpers/fetchApi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { SlideMenu } from "primereact/slidemenu";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import Loading from "../../components/app/Loading";
import { Dialog } from "primereact/dialog";
import { Image } from "primereact/image";
import { InputSwitch } from 'primereact/inputswitch';
import { Tag } from 'primereact/tag';
import { userSelector } from "../../store/selectors/userSelector";
import NotFound from "../home/NotFound";
import { administration_routes_items } from "../../routes/admin/administration_routes";
// import Detailutilisateur from "./Detailutilisateur";

const UtilisateurSwitch = ({ sessionutilisateur, change_status }) => {
  const [checked, setChecked] = useState(false)
  useEffect(() => {
    if (mouvementstockData?.IS_ACTIVE) {
      setChecked(true)
    } else {
      setChecked(false)
    }
  }, [mouvementstockData])
  return (
    <InputSwitch checked={checked} onChange={(e) => {
      e.preventDefault()
      e.stopPropagation()
      setChecked(e.value)
      change_status(null, mouvementstockData?.ID_UTILISATEUR_TOKEN)
    }} />
  )
}

const UtilisateurSwitchNotRwite = ({ mouvementstockData }) => {
  const [checked, setChecked] = useState(false)
  useEffect(() => {
    if (mouvementstockData?.IS_ACTIVE) {
      setChecked(true)
    } else {
      setChecked(false)
    }
  }, [mouvementstockData])
  return (
    <InputSwitch checked={checked} />
  )
}


/**
 * fonction pour lister les sessions des utilisateurs
 * @author leonard <leonard@mdiabox.bi>
 * @date 24/02/2024
 */

export default function Mouvement_Stock_liste_page() {

  const [selectedCity, setSelectedCity] = useState(null);
  const [date, setDate] = useState(null);
  const [isVisible, setIsVisible] = useState(false);
  const [selectAll, setSelectAll] = useState(false);
  const [loading, setLoading] = useState(true);
  const [totalRecords, setTotalRecords] = useState(1);
  const [mouvementstockData, setSessionutilisateur] = useState([]);
  const paginatorLeft = <Button type="button" icon="pi pi-refresh" text />;
  const paginatorRight = <Button type="button" icon="pi pi-download" text />;
  const [selectedItems, setSelectedItems] = useState(null);
  const menu = useRef(null);
  const [inViewMenuItem, setInViewMenuItem] = useState(null);
  const [globalLoading, setGloabalLoading] = useState(false);
  const [sessionutilisateurstatut, setUtilisateurstatut] = useState(null);
  const [utilisateurselect, setUtilisateurselect] = useState(null);
  const [utilisateurdata, setUtilisateurdata] = useState([]);
  const [detail, setDetail] = useState(false);
  const [displayNotificationBasic, setDisplaynotificationBasic] = useState(false);
  const [onenotification, setOnenotification] = useState(null);
  const navigate = useNavigate();
  const [userSearch, setUserSearch] = useState("")
  const [isLoadingUsers, setIsLoadingUsers] = useState(true)
  const user = useSelector(userSelector)


  //etat pour les filtres les sessions des utilisateur activee /desactivee
  const [statut_data, setStatut] = useState([{
    code: 2,
    name: "Tous"
  }, {
    code: 1,
    name: "Active"
  }, {
    code: 0,
    name: "Desactive"
  }]);



  const statutSelected = async (statut) => {
    setUtilisateurstatut(statut);
  };

  const utilisateurSelected = async (utilisateur) => {
    setUtilisateurselect(utilisateur);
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
      setSelectedItems(mouvementstockData);
    } else {
      setSelectAll(false);
      setSelectedItems([]);
    }
  };


  //fonction pour lister les utilisateurs dans un dropdown la filtre d'un session

  const fetchallutilisateur = useCallback(async () => {
    try {
      setIsLoadingUsers(true)
      var url = `/administration/sessionsusers/fetchallusers?`
      if (userSearch.trim() != "") {
        url += `search=${userSearch}`
      }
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
    } finally {
      setIsLoadingUsers(false)
    }
  }, [userSearch]);
  useEffect(() => {
    fetchallutilisateur();
  }, [userSearch]);

  //fonction pour faire une suppression d'une session d'un utilisateur

  const deleteItems = async (ID_UTILISATEUR_TOKEN) => {
    try {
      setGloabalLoading(true);
      const form = new FormData();
      form.append("ids", JSON.stringify(ID_UTILISATEUR_TOKEN));
      const res = await fetchApi("/administration/sessionsusers/deleteusers", {
        method: "POST",
        body: form,
      });
      navigate("/utilisateursession");
      dispacth(
        setToastAction({
          severity: "success",
          summary: "Session d'un utilisateur supprimée",
          detail: "La session d'un utilisateur a été supprimée avec succès",
          life: 3000,
        })
      );
      fetchsessionutilisateur();
      setSelectAll(false);
      setSelectedItems(null);
    } catch (error) {
      console.log(error);
      dispacth(
        setToastAction({
          severity: "error",
          summary: "Erreur du système",
          detail: "Erreur du système, réessayez plus tard",
          life: 3000,
        })
      );
    } finally {
      setGloabalLoading(false);
    }
  };

  //evenement pour la suppression d'une session d'un utilisateur
  const handleDeletePress = (e, ID_UTILISATEUR_TOKEN) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      // headerStyle: { backgroundImage: `url("/images/wasilibackground-04.jpg")`, backgroundSize: 'cover' },
      // headerClassName: "text-white",
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Supprimer",
      message: (
        <div className="d-flex flex-column align-items-center">
          {inViewMenuItem ? (
            <>
              <div className="font-bold text-center my-2">
                {inViewMenuItem?.NOM}
              </div>
              <div className="text-center">
                Voulez-vous vraiment supprimer ?
              </div>
            </>
          ) : (
            <>
              <div className="text-muted">
                {selectedItems ? selectedItems.length : "0"} selectionné
                {selectedItems?.length > 1 && "s"}
              </div>
              <div className="text-center">
                Voulez-vous vraiment supprimer les éléments selectionnés ?
              </div>
            </>
          )}
        </div>
      ),
      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        deleteItems(ID_UTILISATEUR_TOKEN);
      },
    });
  };


  //fonction pour la desactivation et l'activation d'un statut d'une session du chauffeur

  const change_status = async (e, ID_UTILISATEUR_TOKEN) => {
    try {
      setGloabalLoading(true);
      await fetchApi(
        `/administration/sessionsusers/change_statuts/${ID_UTILISATEUR_TOKEN}`,
        {
          method: "PUT",
        }
      );
      fetchsessionutilisateur();
    } catch (error) {
      console.log(error);
    } finally {
      setGloabalLoading(false);
      menu.current.hide(e);
    }
  };

  //fonction pour lister les session d'un utilisateur
  const fetchsessionutilisateur = useCallback(async () => {
    try {
      setLoading(true);
          const idUser =
        user?.ID_PROPRIETAIRE ??
        user?.proprietaire?.ID_PROPRIETAIRE ??
        user?.PROPRIETAIRE?.ID_PROPRIETAIRE;
      if (!idUser) {
        setSessionutilisateur([]);
        setTotalRecords(0);
        return;
      }
      const baseurl = `/ventes/mouvements/fetch?idUser=${idUser}& `;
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
      setSessionutilisateur(res.result.data);
      setTotalRecords(res.result.totalRecords);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [lazyState, sessionutilisateurstatut, utilisateurselect]);


  useEffect(() => {
    dispacth(setBreadCrumbItemsAction([administration_routes_items.mouvements]));
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);


  useEffect(() => {
    document.title = "Mouvement",
      fetchsessionutilisateur();
  }, [lazyState, sessionutilisateurstatut, utilisateurselect]);

  return (
    <>
      {/* <ConfirmDialog closable dismissableMask={true} /> */}
      {globalLoading && <Loading />}
      <div className="px-4 py-3 main_content" style={{ fontFamily: 'Poppins, sans-serif' }}>
        <div className="d-flex align-items-center justify-content-between">
          <h1 className="text-900 font-bold mb-3">Mouvements du stock</h1>
        </div>

        <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
          <div className="d-flex  align-items-center">
            <div className="p-input-icon-left">
              <i className="pi pi-search" />
              <InputText
                type="search"
                placeholder="Rechercher"
                className="p-inputtext-sm"
                style={{ minWidth: 170 }}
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
              value={mouvementstockData}
              tableStyle={{ minWidth: "50rem", fontSize: 14 }}
              className=""
              paginator
              size="small"
              rowsPerPageOptions={[5, 10, 25, 50]}
              paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
              currentPageReportTemplate={`{first} - {last} dans ${totalRecords} éléments`}
              emptyMessage="Aucun mouvement de stock trouvé"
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
              style={{ fontFamily: 'Poppins, sans-serif' }}
            >
              <Column
                selectionMode="multiple"
                frozen
                headerStyle={{ width: "3rem" }}
              />



              <Column
                field="produit.NOM_PRODUITS"
                header="Produit"
                sortable
                body={(item) => {
                  return (
                    <div className="d-flex align-items-center">
                      <div className="ml-2">
                        <div className="font-bold">
                          {item.produit?.NOM || "N/A"}
                        </div>
                        {/* <div className="text-muted">ID: {item.ID_PRODUITS}</div> */}
                      </div>
                    </div>
                  );
                }}
              />

              <Column
                field="TYPE_MOUV"
                header="Type Mouvement"
                sortable
                body={(item) => {
                  const typeLabels = {
                    0: { label: "Entrée", severity: "success" },
                    1: { label: "Ajustement", severity: "warning" },
                    2: { label: "Vente", severity: "danger" },
                    3: { label: "Libération", severity: "info" }
                  };

                  const type = typeLabels[item.TYPE_MOUV] || { label: "Inconnu", severity: "secondary" };

                  return (
                    <Tag
                      value={type.label}
                      severity={type.severity}
                      className="text-sm"
                    />
                  );
                }}
              />

              <Column
                field="QUANTITE"
                header="Quantité"
                sortable
                body={(item) => {
                  return <span className="font-bold">{item.QUANTITE}</span>;
                }}
              />

              <Column
                field="PRIX_UNIT_ACHAT"
                header="Prix Achat"
                sortable
                body={(item) => {
                  return (
                    <span>
                      {item.PRIX_UNIT_ACHAT ?
                        `${Number(item.PRIX_UNIT_ACHAT).toLocaleString()} FBU` :
                        "-"
                      }
                    </span>
                  );
                }}
              />

              <Column
                field="PRIX_VENTE_UNITAIRE"
                header="Prix Vente HTVA"
                sortable
                body={(item) => {
                  return (
                    <span>
                      {item.PRIX_VENTE_UNITAIRE ?
                        `${Number(item.PRIX_VENTE_UNITAIRE).toLocaleString()} FBU` :
                        "-"
                      }
                    </span>
                  );
                }}
              />
              <Column
                field="PRIX_VENTE_UNITAIRE"
                header="Prix Vente TVA"
                sortable
                body={(item) => {
                  return (
                    <span>
                      {item.PRIX_VENTE_UNITAIRE ?
                        `${Number(item.PRIX_VENTE_UNITAIRE).toLocaleString()} FBU` :
                        "-"
                      }
                    </span>
                  );
                }}
              />

              <Column
                field="DATE_INSERTION"
                header="Date Insertion"
                sortable
                body={(item) => {
                  return moment(item.DATE_INSERTION).format("DD/MM/YYYY");
                }}
              />

              {/* <Column
    field=""
    header="Actions"
    alignFrozen="right"
    frozen
    body={(item) => {
      const items = [
        {
          template: (deleteItem, options) => {
            return (
              <Link
                to={`#`}
                className="p-menuitem-link"
                onClick={(e) => {
                  e.stopPropagation()
                  e.preventDefault()
                  setSelectedMouvement(item);
                  setDetail(true);
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  className="bi bi-list"
                  viewBox="0 0 16 16"
                  style={{ marginRight: "0.5rem" }}
                >
                  <path
                    fillRule="evenodd"
                    d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5zm0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5z"
                  />
                </svg>
                <span className="p-menuitem-text">Détails</span>
              </Link>
            );
          },
        },
        {
          template: (deleteItem, options) => {
            return (
              <a
                href="#"
                className="p-menuitem-link text-danger"
                onClick={(e) =>
                  handleDeletePress(e, [item.ID_MOUV])
                }
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="16"
                  fill="currentColor"
                  className="bi bi-trash"
                  viewBox="0 0 16 16"
                  style={{ marginRight: "0.5rem" }}
                >
                  <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6Z" />
                  <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1ZM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118ZM2.5 3h11V2h-11v1Z" />
                </svg>
                <span className="p-menuitem-text text-danger">
                  Supprimer
                </span>
              </a>
            );
          },
        }
      ];
      
      return (
        <>
          <SlideMenu
            ref={menu}
            model={items}
            popup
            viewportHeight={150}
            menuWidth={180}
            onHide={() => {
              setInViewMenuItem(null);
            }}
          />
          <Button
            rounded
            severity="secondary"
            text
            aria-label="Menu"
            size="small"
            className="mx-1"
            onClick={(event) => {
              setInViewMenuItem(item);
              setSelectedMouvement(item);
              menu.current.toggle(event);
            }}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="currentColor"
              className="bi bi-three-dots"
              viewBox="0 0 16 16"
            >
              <path d="M3 9.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z" />
            </svg>
          </Button>
        </>
      );
    }}
  /> */}
            </DataTable>


            <Dialog
              // headerStyle={{ backgroundImage: `url("/images/wasilibackground-04.jpg")`, backgroundSize: 'cover' }}
              // headerClassName="text-white"
              headerStyle={{ backgroundColor: '#ecc5c5', backgroundSize: 'cover' }}
              headerClassName="text-black"
              header={`Détail de ${onenotification?.utilisateur.NOM} ${onenotification?.utilisateur.PRENOM} 
              (${onenotification?.browserName} ,${onenotification?.osVersion})`}
              visible={detail}
              style={{ width: "70vw" }}
              onHide={() => setDetail(false)}
            >
              {!onenotification ? null : <Detailutilisateur detailutilisateur={onenotification} />}
            </Dialog>
          </div>
        </div>
      </div>
      <Outlet />
    </>
  );
}


