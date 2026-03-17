
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setBreadCrumbItemsAction,
  setToastAction,
} from "../../store/actions/appActions";
import { administration_routes_items } from "../../routes/admin/administration_routes";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Dialog } from 'primereact/dialog';
import { userSelector } from "../../store/selectors/userSelector";
import { Tooltip } from "primereact/tooltip";
import moment from "moment";
import fetchApi from "../../helpers/fetchApi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { SlideMenu } from "primereact/slidemenu";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import Loading from "../../components/app/Loading";
import { InputSwitch } from 'primereact/inputswitch';
import { Badge } from 'primereact/badge';
import { MultiSelect } from "primereact/multiselect";
import { Toolbar } from "primereact/toolbar";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx-js-style";
import { Tag } from 'primereact/tag';
import entete from "../../../public/images/reception-commande.png";
import { encodeId } from "../../utils/IdEncryption";

const ProduitsSwitch = ({ produits, change_status }) => {
  const [checked, setChecked] = useState(false)
  useEffect(() => {
    if (produits?.ETAT) {
      setChecked(true)
    } else {
      setChecked(false)
    }
  }, [produits])
  return (
    <InputSwitch
      checked={checked}
      onChange={(e) => {
        e.preventDefault()
        e.stopPropagation()
        setChecked(e.value)
        change_status(null, produits?.ID_PRODUITS)
      }}
    />
  )
}

const StockBadge = ({ stock, unite }) => {
  const getStockSeverity = (stock) => {
    if (stock < 10) return 'danger';
    if (stock < 50) return 'warning';
    return 'success';
  };

  const formatNumber = (value) => {
    return new Intl.NumberFormat('fr-FR').format(value);
  };

  return (
    <div className="flex align-items-center gap-2">
      <Badge
        value={formatNumber(stock)}
        severity={getStockSeverity(stock)}
      />
      <span className="text-500 text-sm">{unite}</span>
    </div>
  );
};

export default function Produits_liste_page() {
  const [loading, setLoading] = useState(true);
  const [totalRecords, setTotalRecords] = useState(1);
  const [produits, setProduits] = useState([]);
  const [selectAll, setSelectAll] = useState(false);
  const menu = useRef(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const user = useSelector(userSelector);
  const [selectedItems, setSelectedItems] = useState(null);
  const [globalLoading, setGlobalLoading] = useState(false);
  const [inViewMenuItem, setInViewMenuItem] = useState(null);

  // Configuration des colonnes disponibles
  const [availableColumns, setAvailableColumns] = useState([
    { field: 'NOM', header: 'Nom du produit', visible: true, frozen: true, sortable: true },
    { field: 'categories.LIBELLE', header: 'Catégorie', visible: true, frozen: false, sortable: true },
    { field: 'STOCK_INITIAL', header: 'Stock Initial', visible: true, frozen: false, sortable: true },
    { field: 'STOCK_DISPONIBLE', header: 'Stock disponible', visible: true, frozen: false, sortable: true },
    { field: 'PRIX_ACHAT', header: 'Prix d\'achat', visible: true, frozen: false, sortable: true },
    { field: 'PRIX_VENTE', header: 'Prix de vente', visible: true, frozen: false, sortable: true },
    { field: 'ETAT', header: 'État', visible: true, frozen: false, sortable: true },
    { field: 'DATE_INSERTION', header: 'Date création', visible: true, frozen: false, sortable: true }
  ]);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [lazyState, setLazyState] = useState({
    first: 0,
    rows: 10,
    page: 1,
    sortField: null,
    sortOrder: null,
    search: "",
    filters: {}
  });

  const onPage = (event) => {
    setLazyState(event);
  };

  const onSort = (event) => {
    setLazyState(event);
  };

  const onFilter = (event) => {
    event["first"] = 0;
    setLazyState(event);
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
      setSelectedItems(produits);
    } else {
      setSelectAll(false);
      setSelectedItems([]);
    }
  };

  // Gestion de la visibilité des colonnes
  const onColumnToggle = (e) => {
    const updatedColumns = availableColumns.map(col => ({
      ...col,
      visible: e.value.some(selectedCol => selectedCol.field === col.field)
    }));
    setAvailableColumns(updatedColumns);
  };

  // Options pour le MultiSelect des colonnes
  const columnOptions = availableColumns.map(col => ({
    label: col.header,
    value: col
  }));

  // Colonnes sélectionnées
  const selectedColumns = availableColumns.filter(col => col.visible);

  const deleteItems = async (itemsIds) => {
    try {
      setGlobalLoading(true);
      const form = new FormData();
      form.append("ids", JSON.stringify(itemsIds));
      const res = await fetchApi("/produit/produits/delete", {
        method: "POST",
        body: form,
      });
      dispatch(
        setToastAction({
          severity: "success",
          summary: "Produits supprimés",
          detail: "Les produits ont été supprimés avec succès",
          life: 3000,
        })
      );
      fetchProduits();
      setSelectAll(false);
      setSelectedItems(null);
    } catch (error) {
      console.log(error);
      dispatch(
        setToastAction({
          severity: "error",
          summary: "Erreur du système",
          detail: "Erreur du système, réessayez plus tard",
          life: 3000,
        })
      );
    } finally {
      setGlobalLoading(false);
    }
  };

  // 🔹 Fonction pour générer le PDF
  const handleGenerateFacture = (e) => {
    e.preventDefault();
    e.stopPropagation();

    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Génerer fichier PDF",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment générer le PDF ?
          </div>
        </div>
      ),
      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        const blob = exportPdf();
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
      },
    });
  };

  // 🔹 Fonction pour générer l'Excel
  const handleGenerateExcel = (e) => {
    e.preventDefault();
    e.stopPropagation();

    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Génerer fichier Excel",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment générer l'excel ?
          </div>
        </div>
      ),
      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        exportExcel();
      },
    });
  };

  // 🔹 Fonction PDF améliorée avec Stock Initial et sans décimales
  const exportPdf = () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: 'a4' });
    // ---------- En‑tête ----------
    try {
      doc.addImage(entete, "JPEG", 2, 2, 60, 40);
    } catch (error) {
      console.warn("Image d'en-tête non trouvée", error);
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("LOGO", 25, 20);
    }

    // ---------- Titre ----------
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(`Listes des produits`, 100, 33, { align: "center" });

    // ---------- Informations de génération ----------
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    const currentDate = moment().format("DD/MM/YYYY HH:mm");
    const userName = user ? `${user.NOM || '-'} ${user.PRENOM || '-'}`.trim() : '-';
    doc.text(`Date d'édition : ${currentDate}`, 10, 45);
    doc.text(`Généré par : ${userName}`, 10, 50);
    doc.text(`Total produits : ${produits.length}`, 10, 55);

    // ---------- Définition des colonnes (7 colonnes) ----------
    const columns = [
      { title: "#", dataKey: "index" },
      { title: "PRODUIT", dataKey: "Produit" },
      { title: "CATÉGORIE", dataKey: "Categorie" },
      { title: "STOCK INITIAL", dataKey: "StockInitial" },
      { title: "STOCK DISPONIBLE", dataKey: "Stock" },
      { title: "PRIX ACHAT", dataKey: "PrixAchat" },
      { title: "PRIX VENTE", dataKey: "PrixVente" },
    ];

    // ---------- Formatage sans décimales (entier + séparateur espace) ----------
    const formatInteger = (number) => {
      const value = parseFloat(number) || 0;
      return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    };

    // ---------- Préparation des données (sans valeur stock) ----------
    const body = produits.map((item, index) => [
      index + 1,
      item.NOM || '-',
      item.categories?.LIBELLE || 'Non catégorisé',
      `${formatInteger(item.STOCK_INITIAL)} ${item.uniteMesure?.SYMBOLE || ''}`,
      `${formatInteger(item.STOCK_DISPONIBLE)} ${item.uniteMesure?.SYMBOLE || ''}`,
      `${formatInteger(item.PRIX_ACHAT)} Fbu`,
      `${formatInteger(item.PRIX_VENTE)} Fbu`,
    ]);

    // ---------- Tableau avec largeurs ajustées (7 colonnes) ----------
    doc.autoTable({
      startY: 60,
      head: [columns.map(col => col.title)],
      body: body,
      margin: { top: 3, left: 10, right: 10 },
      styles: {
        fontSize: 8,
        cellPadding: 1.8,
        overflow: 'linebreak',
        halign: 'left',
        valign: 'middle',
        lineWidth: 0.5,
        lineColor: [0, 0, 128],
      },
      headStyles: {
        fillColor: [0, 0, 128],
        textColor: 255,
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
        fontSize: 9,
      },
      columnStyles: {
        0: { cellWidth: 8, halign: 'center' },   // #
        1: { cellWidth: 50 },                    // Produit (plus large)
        2: { cellWidth: 25 },                    // Catégorie
        3: { cellWidth: 22 },                    // Stock Initial
        4: { cellWidth: 22 },                    // Stock Disponible
        5: { cellWidth: 30 },                    // Prix Achat
        6: { cellWidth: 30 },                    // Prix Vente
      },
    });

    // ---------- Totaux (uniquement stocks) et signatures ----------
    const finalY = doc.autoTable.previous.finalY || 100;
    const obsY = finalY + 10;

    const totalStockInitial = produits.reduce(
      (sum, item) => sum + parseFloat(item.STOCK_INITIAL || 0),
      0
    );
    const totalStockDispo = produits.reduce(
      (sum, item) => sum + parseFloat(item.STOCK_DISPONIBLE || 0),
      0
    );

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`Total stock initial : ${formatInteger(totalStockInitial)}`, 10, obsY);
    doc.text(`Total stock disponible : ${formatInteger(totalStockDispo)}`, 10, obsY + 5);

    const signY = obsY + 20;
    doc.text(`Effectué par : ${userName}`, 10, signY);
    doc.text(`Vue par : _________________________________________`, 10, signY + 10);
    return doc.output("blob");
  };
  // 🔹 Fonction Excel – sans colonne Unité, unité intégrée aux stocks
  const exportExcel = () => {
    const titre = "Liste des produits";
    const formatInteger = (number) => {
      const value = parseFloat(number) || 0;
      return Math.round(value).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    };
    const data = produits.map((item, index) => ({
      "#": index + 1,
      "Produit": item.NOM || '-',
      "Catégorie": item.categories?.LIBELLE || 'Non catégorisé',
      "Stock Initial": parseFloat(item.STOCK_INITIAL || 0),
      "Stock Disponible": parseFloat(item.STOCK_DISPONIBLE || 0),
      "Prix Achat": parseFloat(item.PRIX_ACHAT || 0),
      "Prix Vente": parseFloat(item.PRIX_VENTE || 0),
      "État": item.ETAT ? "Actif" : "Inactif",
      "Date création": item.DATE_INSERTION ? moment(item.DATE_INSERTION).format("DD/MM/YYYY") : '-',
    }));
    const worksheet = XLSX.utils.json_to_sheet(data, { origin: 1 });
    worksheet["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 8 } }];
    XLSX.utils.sheet_add_aoa(worksheet, [[titre]], { origin: "A1" });
    worksheet["!cols"] = [
      { wch: 4 },   // #
      { wch: 20 },  // Produit
      { wch: 13 },  // Catégorie
      { wch: 13 },  // Stock Initial (avec unité)
      { wch: 13 },  // Stock Disponible (avec unité)
      { wch: 15 },  // Prix Achat
      { wch: 15 },  // Prix Vente
      { wch: 8 },   // État
      { wch: 12 },  // Date création
    ];

    if (worksheet["A1"]) {
      worksheet["A1"].s = {
        font: { bold: true, sz: 12, color: { rgb: "FFFFFF" } },
        alignment: { horizontal: "center", vertical: "center" },
        fill: { fgColor: { rgb: "43A047" } }
      };
    }
    const headerRange = XLSX.utils.decode_range(worksheet['!ref']);
    for (let C = headerRange.s.c; C <= headerRange.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ r: 1, c: C });
      if (worksheet[cellAddress]) {
        worksheet[cellAddress].s = {
          font: { bold: true, color: { rgb: "FFFFFF" } },
          fill: { fgColor: { rgb: "3498DB" } },
          alignment: { horizontal: "center" },
          border: {
            top: { style: "thin" },
            left: { style: "thin" },
            bottom: { style: "thin" },
            right: { style: "thin" }
          }
        };
      }
    }
    for (let R = 2; R <= headerRange.e.r; R++) {
      const produit = produits[R - 2];
      const unite = produit.uniteMesure?.SYMBOLE || '';
      const stockInitCell = XLSX.utils.encode_cell({ r: R, c: 3 });
      if (worksheet[stockInitCell]) {
        const valeurBrute = worksheet[stockInitCell].v;
        worksheet[stockInitCell].v = `${formatInteger(valeurBrute)} ${unite}`.trim();
        worksheet[stockInitCell].t = 's';
        worksheet[stockInitCell].s = { alignment: { horizontal: "right" } };
      }

      const stockDispoCell = XLSX.utils.encode_cell({ r: R, c: 4 });
      if (worksheet[stockDispoCell]) {
        const valeurBrute = worksheet[stockDispoCell].v;
        worksheet[stockDispoCell].v = `${formatInteger(valeurBrute)} ${unite}`.trim();
        worksheet[stockDispoCell].t = 's';
        worksheet[stockDispoCell].s = { alignment: { horizontal: "right" } };
      }
    }
    for (let R = 2; R <= headerRange.e.r; ++R) {
      // Prix Achat (colonne 5)
      const prixAchatCell = XLSX.utils.encode_cell({ r: R, c: 5 });
      if (worksheet[prixAchatCell]) {
        worksheet[prixAchatCell].s = {
          numFmt: '#',
          alignment: { horizontal: "right" }
        };
      }
      // Prix Vente (colonne 6)
      const prixVenteCell = XLSX.utils.encode_cell({ r: R, c: 6 });
      if (worksheet[prixVenteCell]) {
        worksheet[prixVenteCell].s = {
          numFmt: '#',
          alignment: { horizontal: "right" }
        };
      }
    }

    // ---------- Totaux (9 colonnes) ----------
    const lastRow = headerRange.e.r + 2;

    const totalStockInit = data.reduce((sum, item) => sum + item["Stock Initial"], 0);
    const totalStockDispo = data.reduce((sum, item) => sum + item["Stock Disponible"], 0);
    const prixMoyenAchat = totalStockDispo !== 0
      ? data.reduce((sum, item) => sum + item["Prix Achat"] * item["Stock Disponible"], 0) / totalStockDispo
      : 0;
    const prixMoyenVente = totalStockDispo !== 0
      ? data.reduce((sum, item) => sum + item["Prix Vente"] * item["Stock Disponible"], 0) / totalStockDispo
      : 0;

    const totals = [
      { v: "TOTAUX:", s: { font: { bold: true } } },               // C0
      { v: "", s: {} },                                            // C1
      { v: "", s: {} },                                            // C2
      { v: formatInteger(totalStockInit), s: { font: { bold: true }, alignment: { horizontal: "right" } } }, // C3
      { v: formatInteger(totalStockDispo), s: { font: { bold: true }, alignment: { horizontal: "right" } } }, // C4
      { v: formatInteger(prixMoyenAchat), s: { font: { bold: true }, numFmt: '#', alignment: { horizontal: "right" } } }, // C5
      { v: formatInteger(prixMoyenVente), s: { font: { bold: true }, numFmt: '#', alignment: { horizontal: "right" } } }, // C6
      { v: "", s: {} },                                            // C7 (État)
      { v: "", s: {} },                                            // C8 (Date)
    ];

    XLSX.utils.sheet_add_aoa(worksheet, [totals.map(t => t.v)], { origin: XLSX.utils.encode_cell({ r: lastRow, c: 0 }) });

    for (let C = 0; C < totals.length; C++) {
      const cellAddress = XLSX.utils.encode_cell({ r: lastRow, c: C });
      if (worksheet[cellAddress] && totals[C].s) {
        worksheet[cellAddress].s = { ...worksheet[cellAddress].s, ...totals[C].s };
      }
    }

    // ---------- Création du fichier ----------
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Produits");
    XLSX.writeFile(workbook, `Liste_Produits_${moment().format("YYYYMMDD_HHmmss")}.xlsx`);
  };
  
  const handleDeletePress = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5' },
      headerClassName: "text-black",
      header: "Supprimer ?",
      message: (
        <div className="flex flex-column align-items-center">
          {itemsIds.length === 1 ? (
            <>
              <div className="font-bold text-center my-2">
                {selectedItems?.[0]?.NOM}
              </div>
              <div className="text-center">
                Voulez-vous vraiment supprimer ce produit ?
              </div>
            </>
          ) : (
            <>
              <div className="text-muted">
                {itemsIds.length} produit{itemsIds.length > 1 && "s"} selectionné{itemsIds.length > 1 && "s"}
              </div>
              <div className="text-center">
                Voulez-vous vraiment supprimer les produits selectionnés ?
              </div>
            </>
          )}
        </div>
      ),
      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        deleteItems(itemsIds);
      },
    });
  };

  const change_status = async (e, ID_PRODUITS) => {
    try {
      setLoading(true);
      await fetchApi(
        `/produit/produits/toggle_etat/${ID_PRODUITS}`,
        {
          method: "PUT",
        }
      );
      fetchProduits();
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  const fetchProduits = useCallback(async () => {
    try {
      setLoading(true);
      const baseurl = `/produit/produits/fetch?`;
      let url = baseurl;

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
      setProduits(res.result.data);
      setTotalRecords(res.result.totalRecords);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [lazyState]);

  useEffect(() => {
    dispatch(setBreadCrumbItemsAction([administration_routes_items.produit]));
    return () => {
      dispatch(setBreadCrumbItemsAction([]));
    };
  }, [dispatch]);

  useEffect(() => {
    fetchProduits();
  }, [lazyState]);

  const handleManualRefresh = () => {
    fetchProduits();
  };

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'BIF'
    }).format(value);
  };

  const getMenuItems = useCallback((item) => {
    return [
      {
        label: "Modifier",
        icon: "pi pi-pencil",
        command: () => {
          navigate(`/produits/edit/${encodeId(item.ID_PRODUITS)}`);
        }
      },
      {
        separator: true
      },
      {
        label: "Supprimer",
        icon: "pi pi-trash",
        command: () => {
          handleDeletePress({ preventDefault: () => { } }, [item.ID_PRODUITS]);
        }
      }
    ];
  }, [navigate]);

  const totalValueStock = produits.reduce((total, produit) => {
    if (produit?.STOCK_DISPONIBLE && produit?.PRIX_VENTE) {
      return (
        total + parseFloat(produit.STOCK_DISPONIBLE) * parseFloat(produit.PRIX_VENTE)
      );
    }
    return total;
  }, 0);

  const formattedTotal = `${totalValueStock.toLocaleString("fr")} FBU`;

  const coutStock = produits.reduce((total, produit) => {
    if (produit?.STOCK_DISPONIBLE && produit?.PRIX_ACHAT) {
      return (
        total + parseFloat(produit.STOCK_DISPONIBLE) * parseFloat(produit.PRIX_ACHAT)
      );
    }
    return total;
  }, 0);

  const formattedCoutStock = `${coutStock.toLocaleString("fr")} FBU`;


  // Rendu des colonnes dynamiques
  const renderColumn = (column) => {
    const commonProps = {
      field: column.field,
      header: column.header,
      sortable: column.sortable,
      frozen: column.frozen
    };

    switch (column.field) {
      case 'NOM':
        return (
          <Column
            {...commonProps}
            body={(item) => (
              <div className="flex align-items-center">
                <div className="product-avatar">
                  {item.NOM.charAt(0).toUpperCase()}
                </div>
                <div>
                  <div className="font-semibold text-900">
                    {item.NOM}
                  </div>
                </div>
              </div>
            )}
          />
        );

      case 'categories.LIBELLE':
        return (
          <Column
            {...commonProps}
            body={(item) => (
              <Tag
                value={item.categories?.LIBELLE || 'Non catégorisé'}
                severity="info"
                className="text-sm"
              />
            )}
          />
        );

      case 'STOCK_INITIAL':
        return (
          <Column
            {...commonProps}
            body={(item) => (
              <StockBadge
                stock={item.STOCK_INITIAL}
                unite={item.uniteMesure?.SYMBOLE}
              />
            )}
          />
        );

      case 'STOCK_DISPONIBLE':
        return (
          <Column
            {...commonProps}
            body={(item) => (
              <StockBadge
                stock={item.STOCK_DISPONIBLE}
                unite={item.uniteMesure?.SYMBOLE}
              />
            )}
          />
        );

      case 'PRIX_ACHAT':
        return (
          <Column
            {...commonProps}
            body={(item) => (
              <div className="text-600 font-semibold">
                {formatCurrency(item.PRIX_ACHAT)}
              </div>
            )}
          />
        );

      case 'PRIX_VENTE':
        return (
          <Column
            {...commonProps}
            body={(item) => (
              <div className="text-primary font-bold">
                {formatCurrency(item.PRIX_VENTE)}
              </div>
            )}
          />
        );

      case 'ETAT':
        return (
          <Column
            {...commonProps}
            body={(item) => (
              <div className="flex align-items-center gap-2">
                <ProduitsSwitch produits={item} change_status={change_status} />
              </div>
            )}
          />
        );

      case 'DATE_INSERTION':
        return (
          <Column
            {...commonProps}
            body={(item) => {
              const date = new Date(item.DATE_INSERTION);
              return (
                <div className="text-500 text-sm">
                  {date.toLocaleString('fr-FR', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </div>
              );
            }}
          />
        );

      default:
        return <Column {...commonProps} />;
    }
  };

  return (
    <>
      {/* <ConfirmDialog closable dismissableMask={true} /> */}
      {globalLoading && <Loading />}

      <div className="px-4 py-3 main_content" style={{ fontFamily: 'Poppins, sans-serif' }}>
        <div className="flex align-items-center justify-content-between mb-4">
          <h1 className=" mb-3">Gestion des Produits </h1>
          <div className="flex align-items-center justify-content-end gap-2">
            <Button
              className="button-mobile "
              size="small"
              onClick={handleManualRefresh}
              disabled={globalLoading}
              data-pr-tooltip="Actualiser"
              tooltip
              tooltipOptions={{ position: 'bottom' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-arrow-clockwise" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z" />
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466" />
              </svg>
            </Button>

            <Button
              className="  button-mobile "
              size="small"
              type="submit"
              onClick={(e) => {
                handleGenerateFacture(e)
              }}
              data-pr-tooltip="Générer le PDF"
              tooltip
              tooltipOptions={{ position: 'bottom' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20">
                <path fill="currentColor" d="M17.924 7.154h-.514l.027-1.89a.46.46 0 0 0-.12-.298L12.901.134A.4.4 0 0 0 12.618 0h-9.24a.8.8 0 0 0-.787.784v6.37h-.515c-.285 0-.56.118-.76.328A1.14 1.14 0 0 0 1 8.275v5.83c0 .618.482 1.12 1.076 1.12h.515v3.99A.8.8 0 0 0 3.38 20h13.278c.415 0 .78-.352.78-.784v-3.99h.487c.594 0 1.076-.503 1.076-1.122v-5.83c0-.296-.113-.582-.315-.792a1.05 1.05 0 0 0-.76-.328M3.95 1.378h6.956v4.577a.4.4 0 0 0 .11.277a.37.37 0 0 0 .267.115h4.759v.807H3.95zm0 17.244v-3.397h12.092v3.397zM12.291 1.52l.385.434l2.58 2.853l.143.173h-2.637q-.3 0-.378-.1q-.08-.098-.093-.313zM3 14.232v-6h1.918q1.09 0 1.42.09q.51.135.853.588q.343.451.343 1.168q0 .552-.198.93q-.198.375-.503.59a1.7 1.7 0 0 1-.62.285q-.428.086-1.239.086h-.779v2.263zm1.195-4.985v1.703h.654q.707 0 .945-.094a.79.79 0 0 0 .508-.762a.78.78 0 0 0-.19-.54a.82.82 0 0 0-.48-.266q-.213-.04-.86-.04zm4.04-1.015h2.184q.739 0 1.127.115q.52.155.892.552q.371.398.565.972q.195.576.194 1.418q0 .741-.182 1.277q-.223.655-.634 1.06q-.31.308-.84.48q-.395.126-1.057.126H8.235zM9.43 9.247v3.974h.892q.501 0 .723-.057q.291-.074.482-.25q.193-.176.313-.579q.121-.403.121-1.099t-.12-1.068a1.4 1.4 0 0 0-.34-.581a1.13 1.13 0 0 0-.553-.283q-.25-.057-.98-.057zm4.513 4.985v-6H18v1.015h-2.862v1.42h2.47v1.015h-2.47v2.55z" />
              </svg>
            </Button>

            <Button
              className=" button-mobile "
              size="small"
              type="submit"
              onClick={(e) => {
                handleGenerateExcel(e)
              }}
              data-pr-tooltip="Générer l'Excel"
              tooltip
              tooltipOptions={{ position: 'bottom' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 512 512">
                <path fill="currentColor" d="M453.547 273.449H372.12v-40.714h81.427zm0 23.264H372.12v40.714h81.427zm0-191.934H372.12v40.713h81.427zm0 63.978H372.12v40.713h81.427zm0 191.934H372.12v40.714h81.427zm56.242 80.264c-2.326 12.098-16.867 12.388-26.58 12.796H302.326v52.345h-36.119L0 459.566V52.492L267.778 5.904h34.548v46.355h174.66c9.83.407 20.648-.291 29.197 5.583c5.991 8.608 5.41 19.543 5.817 29.43l-.233 302.791c-.29 16.925 1.57 34.2-1.978 50.892m-296.51-91.256c-16.052-32.57-32.395-64.909-48.39-97.48c15.82-31.698 31.408-63.512 46.937-95.327c-13.203.64-26.406 1.454-39.55 2.385c-9.83 23.904-21.288 47.169-28.965 71.888c-7.154-23.323-16.634-45.774-25.3-68.515c-12.796.698-25.592 1.454-38.387 2.21c13.493 29.78 27.86 59.15 40.946 89.104c-15.413 29.081-29.837 58.57-44.785 87.825c12.737.523 25.475 1.047 38.212 1.221c9.074-23.148 20.357-45.424 28.267-69.038c7.096 25.359 19.135 48.798 29.023 73.051c14.017.99 27.976 1.862 41.993 2.676M484.26 79.882H302.326v24.897h46.53v40.713h-46.53v23.265h46.53v40.713h-46.53v23.265h46.53v40.714h-46.53v23.264h46.53v40.714h-46.53v23.264h46.53v40.714h-46.53v26.897H484.26z" />
              </svg>
            </Button>

            <Button
              className=" button-mobile "
              size="small"
              onClick={() => navigate("/produits/add")}
              data-pr-tooltip="Nouveau"
              tooltip
              tooltipOptions={{ position: 'bottom' }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-plus" viewBox="0 0 16 16">
                <path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4" />
              </svg>
            </Button>
          </div>
        </div>
        <div className="content">
          {/* Section PDF preview */}
          {pdfUrl ? (
            <>
              <div className="mt-4">
                <iframe
                  src={pdfUrl}
                  width="100%"
                  height="800px"
                  style={{ border: "1px solid #ccc" }}
                  title="Reçu PDF"
                />
              </div>
              <div style={{ position: "absolute", bottom: 0, right: 0 }} className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white">
                <Button
                  className="mt-3 ml-3 button-mobile"
                  size="small"
                  type="submit"
                  onClick={() => {
                    URL.revokeObjectURL(pdfUrl);
                    setPdfUrl(null);
                  }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-x-square" viewBox="0 0 16 16">
                    <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2z" />
                    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                  </svg>
                  <span className="ml-1" style={{ fontWeight: 'bold' }}>Fermer</span>
                </Button>
              </div>
            </>
          ) : (
            <>
              <div className="content">
                <div className="d-flex align-items-center">
                  <div className="flex flex-wrap align-items-center justify-content-start gap-2">
                  <div className="p-input-icon-left">
                    <i className="pi pi-search" />
                    <InputText
                      type="search"
                      placeholder="Rechercher un produit..."
                      className="p-inputtext-sm"
                      style={{ minWidth: 270 }}
                      onInput={(e) =>
                        setLazyState((s) => ({ ...s, search: e.target.value, first: 0 }))
                      }
                    />
                  </div>

                  {/* Coût du stock - responsive */}
                  <div className="p-input-icon-left ">
                    <Button
                      className="flex align-items-center justify-content-start gap-2 px-3 py-2 w-full"
                      style={{
                        backgroundColor: '#f8f9fa',
                        color: '#000000',
                        border: '1px solid #dee2e6',
                        cursor: 'default',
                        minWidth: 270,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                      tooltip="Coût du stock disponible"
                      tooltipOptions={{ position: 'bottom' }}
                    >
                      <i className="pi pi-money-bill" style={{ color: '#000', flexShrink: 0 }} />
                      <span className="font-bold text-900 truncate">{formattedCoutStock}</span>
                    </Button>
                  </div>

                  {/* Valeur du stock - responsive */}
                  <div className="p-input-icon-left ">
                    <Button
                      className="flex align-items-center justify-content-start gap-2 px-3 py-2 w-full"
                      style={{
                        backgroundColor: '#f8f9fa',
                        color: '#000000',
                        border: '1px solid #dee2e6',
                        cursor: 'default',
                        minWidth: 270,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}
                      tooltip="Valeur du stock disponible"
                      tooltipOptions={{ position: 'bottom' }}
                    >
                      <i className="pi pi-chart-line" style={{ color: '#000', flexShrink: 0 }} />
                      <span className="font-bold text-primary truncate">{formattedTotal}</span>
                    </Button>
                  </div>
                  
                  <div className="p-input-icon-left ">
                    <MultiSelect
                      value={selectedColumns}
                      onChange={onColumnToggle}
                      options={columnOptions}
                      optionLabel="label"
                       style={{ minWidth: 270 }}
                      placeholder="Colonnes"
                      className="w-15rem"
                      display="chip"
                      showSelectAll={false}
                    />
                  </div>
                </div>
                 </div>
                {/* Tableau */}

                <div className="shadow rounded mt-3 pr-1 bg-white">
                  <DataTable
                    lazy
                    value={produits}
                    tableStyle={{ minWidth: "50rem" }}
                    className="datatable-responsive"
                    size="small"
                    paginator
                    rowsPerPageOptions={[5, 10, 25, 50]}
                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                    currentPageReportTemplate={`{first} - {last} sur {totalRecords} produits`}
                    emptyMessage="Aucun produit trouvé"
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
                    scrollable
                    scrollHeight="flex"
                    style={{ fontFamily: 'Poppins, sans-serif' }}
                  >
                    <Column
                      selectionMode="multiple"
                      frozen
                      headerStyle={{ width: "3rem" }}
                    />

                    {selectedColumns.map(column => renderColumn(column))}

                    <Column
                      header="Actions"
                      alignFrozen="right"
                      frozen
                      body={(item) => {
                        const localMenu = useRef(null);

                        return (
                          <>
                            <SlideMenu
                              ref={localMenu}
                              model={getMenuItems(item)}
                              popup
                              viewportHeight={150}
                              menuWidth={180}
                            />
                            <Button
                              icon="pi pi-ellipsis-v"
                              rounded
                              text
                              severity="secondary"
                              size="small"
                              onClick={(event) => {
                                setInViewMenuItem(item);
                                localMenu.current.toggle(event);
                              }}
                              tooltip="Actions"
                              tooltipOptions={{ position: 'left' }}
                            />
                          </>
                        );
                      }}
                    />
                  </DataTable>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      <style jsx>{`
        .main-content {
          font-family: 'Poppins', sans-serif;
        }
        
        .product-avatar {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: linear-gradient(135deg, #4CAF50 0%, #8BC34A 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: 600;
          font-size: 14px;
          margin-right: 12px;
        }
        
        .surface-card {
          background: var(--surface-card);
          border: 1px solid var(--surface-border);
        }
        
        :global(.p-tag) {
          font-family: 'Poppins', sans-serif;
          font-weight: 500;
        }
        
        :global(.p-datatable) {
          font-family: 'Poppins', sans-serif;
        }
        
        :global(.p-button) {
          font-family: 'Poppins', sans-serif;
          font-weight: 500;
        }
      `}</style>

      <Outlet />
    </>
  );
}