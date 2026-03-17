import { Link, Outlet, useNavigate, useNavigation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setBreadCrumbItemsAction,
  setToastAction,
} from "../../../store/actions/appActions";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { Dialog } from "primereact/dialog";
import moment from "moment";

import { ProgressSpinner } from "primereact/progressspinner";
import fetchApi from "../../../helpers/fetchApi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { SlideMenu } from "primereact/slidemenu";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import Loading from "../../../components/app/Loading";
import { Image } from "primereact/image";
import { InputSwitch } from "primereact/inputswitch";
import { Tooltip } from "primereact/tooltip";
import { encodeId } from "../../../utils/IdEncryption";
import { userSelector } from "../../../store/selectors/userSelector";
import { Dropdown } from "primereact/dropdown";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx-js-style";
export default function Details_Liste_Vente_Page() {
  const [ldetails, setLdetails] = useState([]);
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

  const user = useSelector(userSelector);
  const [refvente, setRefvente] = useState([]);
  const [referencedata, setReferencedata] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const navigate = useNavigate();

  const [lazyState, setLazyState] = useState({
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

  const dispatch = useDispatch();

  const handleVisibility = () => {
    setIsVisible((prev) => !prev);
  };

  const onPage = (event) => {
    setLazyState((prev) => ({ ...prev, ...event }));
  };

  const onSort = (event) => {
    setLazyState((prev) => ({ ...prev, ...event }));
  };

  const onFilter = (event) => {
    setLazyState((prev) => ({ ...prev, ...event, first: 0 }));
  };

  const onSelectionChange = (event) => {
    const value = event.value;
    setSelectedItems(value);
    setSelectAll(value.length === totalRecords);
  };

  const onSelectAllChange = (event) => {
    const selectAllChecked = event.checked;
    setSelectAll(selectAllChecked);
    setSelectedItems(selectAllChecked ? cmdClient : []);
  };

  const referenceVenteselected = async (prof) => {
    setReferencedata(prof);
  };

  const fetchReferenceNumero = useCallback(async () => {
    try {
      const url = `/ventes/ventes/fetch?idUser=${user.ID_UTILISATEUR}&rows=1000000&`;
      const Reponses = await fetchApi(url);
      setRefvente(
        Reponses.result.data.map((util) => ({
          name: util.NUMERO_VENTE,
          code: util.ID_VENTE,
        }))
      );
    } catch (error) {
      console.error(error);
    }
  }, [user.ID_UTILISATEUR]
  );

  useEffect(() => {
    fetchReferenceNumero();
  }, [fetchReferenceNumero]);

  const fetchstockmp = useCallback(async () => {
    try {
      setLoading(true);
      const idUser =
        user?.ID_PROPRIETAIRE ??
        user?.proprietaire?.ID_PROPRIETAIRE ??
        user?.PROPRIETAIRE?.ID_PROPRIETAIRE;
      if (!idUser) {
        setDateRec([]);
        return;
      }
      let url = `/ventes/ventes/fetchDetailsVentes?idUser=${idUser}&`;
      for (const key in lazyState) {
        const value = lazyState[key];
        if (value !== undefined && value !== null) {
          if (typeof value === "object" && !Array.isArray(value)) {
            url += `${key}=${encodeURIComponent(JSON.stringify(value))}&`;
          } else {
            url += `${key}=${encodeURIComponent(value)}&`;
          }
        }
      }
      if (referencedata) {
        url += `referencedata=${referencedata.code}&`;
      }
      const res = await fetchApi(url);
      setCmdClient(res.result.data);
      setTotalRecords(res.result.totalRecords);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }, [lazyState, referencedata, user.ID_UTILISATEUR]);

  useEffect(() => {
    fetchstockmp();
  }, [fetchstockmp]);

  useEffect(() => {
    document.title = "Detail vente";
    dispatch(
      setBreadCrumbItemsAction([
        {
          path: "ventDetail",
          name: "Detail vente",
        },
      ])
    );
    return () => {
      dispatch(setBreadCrumbItemsAction([]));
    };
  }, [dispatch]);

  const totalValueHTVA = cmdClient.reduce((total, commande) => {
    if (commande?.QUANTITE && commande?.PRIX_UNIT_HTVA) {
      return (
        total + parseFloat(commande.QUANTITE) * parseFloat(commande.PRIX_UNIT_HTVA)
      );
    }
    return total;
  }, 0);

  const formattedTotalHTVA = `${totalValueHTVA.toLocaleString("fr")} FBU`;

  const totalValueVenteTVA = cmdClient.reduce((total, commande) => {
    if (commande?.QUANTITE && commande?.PRIX_UNIT_TVA) {
      return (
        total + parseFloat(commande.QUANTITE) * parseFloat(commande.PRIX_UNIT_TVA)
      );
    }
    return total;
  }, 0);

  const formattedTotalVenteTVA = `${totalValueVenteTVA.toLocaleString("fr")} FBU`;
  const handleGenerateExcel = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();

    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Génerer fichier l'excel",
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
  const handleGenerateFacture = (e, itemsIds) => {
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
  const exportPdf = () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: 'a4' });

    const pageWidth = 210;
    const pageHeight = 297;
    let entete = `/images/logo.jpg`
    let piedFact = "/images/footertwizere.png";
    doc.addImage(entete, "JPEG", 0, 0, 50, 40);

    // Ajouter le titre
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(`Détail des ventes produits`, 100, 33, { align: "center" });

    // Définir les colonnes basées sur la DataTable
    const columns = [
      { title: "PRODUIT", dataKey: "Produit" },
      { title: "QUANTITÉ", dataKey: "Quantite" },
      { title: "P.V U SANS TVA", dataKey: "PrixUnitHTVA" },
      { title: "P.V U AVEC TVA", dataKey: "PrixUnitTVA" },
      { title: "TVA", dataKey: "TVA" },
      { title: "P.V TOTAL", dataKey: "PrixTotalTVA" },
      { title: "DATE DE VENTE", dataKey: "DateVente" },
    ];

    // Préparer les données
    const body = cmdClient.map((item) => [
      // Produit
      item?.produit?.NOM || '-',

      // Quantité
      item.QUANTITE !== 0
        ? parseFloat(item.QUANTITE).toLocaleString("fr-FR") + ' ' + (item?.produit?.uniteMesure.CONDITIONNEMENT || '')
        : '-',

      // Prix unitaire HTVA
      parseFloat(item.PRIX_UNIT_HTVA || 0).toLocaleString("fr-FR").replace(/\s/g, ' ') + ' Fbu',

      // Prix unitaire TVA
      parseFloat(item.PRIX_UNIT_TVA || 0).toLocaleString("fr-FR").replace(/\s/g, ' ') + ' Fbu',

      // TVA
      item?.QUANTITE
        ? ((parseFloat(item.PRIX_UNIT_TVA || 0) - parseFloat(item.PRIX_UNIT_HTVA || 0)) * item.QUANTITE).toLocaleString("fr-FR").replace(/\s/g, ' ') + ' Fbu'
        : '0 Fbu',

      // Prix total TVA
      parseFloat(item.PRIX_TOTAL_TVA || 0).toLocaleString("fr-FR").replace(/\s/g, ' ') + ' Fbu',

      // Date de vente
      moment(item.DATE_INSERTION).format("DD/MM/YYYY HH:mm"),
    ]);

    doc.autoTable({
      startY: 37,
      head: [columns.map(col => col.title)],
      body: body,
      margin: { top: 3, left: 10, right: 10 },
      styles: {
        fontSize: 8, // Taille réduite pour accommoder plus de colonnes
        cellPadding: 2,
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
      bodyStyles: {
        fontSize: 8,
      },
    });

    const finalY = doc.autoTable.previous.finalY || 100;
    const obsY = finalY + 10;

    // Calcul des totaux pour les observations
    const totalQuantite = cmdClient.reduce((sum, item) => sum + parseFloat(item.QUANTITE || 0), 0);
    const totalHTVA = cmdClient.reduce((sum, item) => sum + parseFloat(item.PRIX_UNIT_HTVA || 0) * parseFloat(item.QUANTITE || 0), 0);
    const totalTVA = cmdClient.reduce((sum, item) => sum + parseFloat(item.PRIX_TOTAL_TVA || 0) - (parseFloat(item.PRIX_UNIT_HTVA || 0) * parseFloat(item.QUANTITE || 0)), 0);
    const totalTTC = cmdClient.reduce((sum, item) => sum + parseFloat(item.PRIX_TOTAL_TVA || 0), 0);

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`Total quantité: ${totalQuantite.toLocaleString("fr-FR").replace(/\s/g, ' ')}`, 10, obsY);
    doc.text(`Total HTVA: ${totalHTVA.toLocaleString("fr-FR").replace(/\s/g, ' ')} Fbu`, 10, obsY + 5);
    doc.text(`Total TVA: ${totalTVA.toLocaleString("fr-FR").replace(/\s/g, ' ')} Fbu`, 10, obsY + 10);
    doc.text(`Total TTC: ${totalTTC.toLocaleString("fr-FR").replace(/\s/g, ' ')} Fbu`, 10, obsY + 15);


    // item.MONTANT_PAYE ? `${parseFloat(item.MONTANT_PAYE).toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu` : "0 Fbu",
    const signY = obsY + 25;
    doc.text(`Effectué par : ${user.NOM ? user.NOM : '-'} ${user.PRENOM ? user.PRENOM : '-'}`, 10, signY);
    doc.text(`Vue par : _________________________________________`, 10, signY + 10);

    const currentDateTime = moment().format("DD/MM/YYYY HH:mm");
    doc.text(`Date et heure : ${currentDateTime}`, 10, signY + 20);

    // Gestion du footer (pied de page)
    const footerHeight = 20;
    const footerYPosition = pageHeight - footerHeight;

    // Si contenu trop bas, ajoute une page
    if (signY + 20 > footerYPosition) {
      doc.addPage();
    }

    doc.addImage(piedFact, "JPEG", 0, footerYPosition, pageWidth, footerHeight);

    return doc.output("blob");
  };
  const exportExcel = () => {
    const titre = "Détail des ventes produits";

    // Préparation des données basées sur la DataTable
    const data = cmdClient.map((item, index) => ({
      "#": index + 1,
      "Produit": item?.produit?.NOM || '-',
      "Quantité": item.QUANTITE !== 0 ? parseFloat(item.QUANTITE) : 0,
      "Unité": item?.produit?.uniteMesure.CONDITIONNEMENT || '-',
      "P.V U sans TVA": item.PRIX_UNIT_HTVA ? parseFloat(item.PRIX_UNIT_HTVA) : 0,
      "P.V U avec TVA": item.PRIX_UNIT_TVA ? parseFloat(item.PRIX_UNIT_TVA) : 0,
      "TVA": item?.QUANTITE
        ? (parseFloat(item.PRIX_UNIT_TVA || 0) - parseFloat(item.PRIX_UNIT_HTVA || 0)) * parseFloat(item.QUANTITE)
        : 0,
      "P.V Total": item.PRIX_TOTAL_TVA ? parseFloat(item.PRIX_TOTAL_TVA) : 0,
      "Date de vente": item.DATE_INSERTION ? moment(item.DATE_INSERTION).format("DD/MM/YYYY HH:mm") : '-',
    }));

    // Création de la feuille
    const worksheet = XLSX.utils.json_to_sheet(data, { origin: 1 });

    // Fusion du titre sur toute la largeur
    worksheet["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 8 } }];
    XLSX.utils.sheet_add_aoa(worksheet, [[titre]], { origin: "A1" });

    // Largeur personnalisée des colonnes
    worksheet["!cols"] = [
      { wch: 5 },   // #
      { wch: 25 },  // Produit
      { wch: 10 },  // Quantité
      { wch: 10 },  // Unité
      { wch: 15 },  // P.V U sans TVA
      { wch: 15 },  // P.V U avec TVA
      { wch: 12 },  // TVA
      { wch: 15 },  // P.V Total
      { wch: 18 },  // Date de vente
    ];

    // Style du titre
    if (worksheet["A1"]) {
      worksheet["A1"].s = {
        font: { bold: true, sz: 12, color: { rgb: "FFFFFF" } },
        alignment: { horizontal: "center", vertical: "center" },
        fill: { fgColor: { rgb: "43A047" } }
      };
    }

    // Appliquer les styles aux en-têtes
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

    // Formater les colonnes numériques
    const dataRange = XLSX.utils.decode_range(worksheet['!ref']);
    for (let R = 2; R <= dataRange.e.r; ++R) {
      // Colonnes montants (D, E, F, G - indices 3,4,5,6)
      for (let C = 3; C <= 6; C++) {
        const montantCell = XLSX.utils.encode_cell({ r: R, c: C });
        if (worksheet[montantCell]) {
          worksheet[montantCell].s = {
            numFmt: '#,##0.00',
            alignment: { horizontal: "right" }
          };
        }
      }

      // Colonne quantité (C - index 2)
      const quantiteCell = XLSX.utils.encode_cell({ r: R, c: 2 });
      if (worksheet[quantiteCell]) {
        worksheet[quantiteCell].s = {
          numFmt: '#,##0',
          alignment: { horizontal: "right" }
        };
      }
    }

    // Ajouter les totaux
    const lastRow = dataRange.e.r + 2;
    const totals = [
      { v: "TOTAUX:", s: { font: { bold: true } } },
      { v: "", s: {} },
      { v: data.reduce((sum, item) => sum + item.Quantité, 0), s: { font: { bold: true }, numFmt: '#,##0' } },
      { v: "", s: {} },
      { v: data.reduce((sum, item) => sum + item["P.V U sans TVA"] * item.Quantité, 0), s: { font: { bold: true }, numFmt: '#,##0.00' } },
      { v: data.reduce((sum, item) => sum + item["P.V U avec TVA"] * item.Quantité, 0), s: { font: { bold: true }, numFmt: '#,##0.00' } },
      { v: data.reduce((sum, item) => sum + item.TVA, 0), s: { font: { bold: true }, numFmt: '#,##0.00' } },
      { v: data.reduce((sum, item) => sum + item["P.V Total"], 0), s: { font: { bold: true }, numFmt: '#,##0.00' } },
      { v: "", s: {} }
    ];

    XLSX.utils.sheet_add_aoa(worksheet, [totals.map(t => t.v)], { origin: XLSX.utils.encode_cell({ r: lastRow, c: 0 }) });

    // Appliquer les styles aux totaux
    for (let C = 0; C < totals.length; C++) {
      const cellAddress = XLSX.utils.encode_cell({ r: lastRow, c: C });
      if (worksheet[cellAddress] && totals[C].s) {
        worksheet[cellAddress].s = { ...worksheet[cellAddress].s, ...totals[C].s };
      }
    }

    // Création du classeur
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Ventes Produits");

    // Génération du fichier et téléchargement
    XLSX.writeFile(workbook, `Ventes_Produits_${moment().format("YYYYMMDD_HHmmss")}.xlsx`);
  };
  return (
    <>
      {/* <ConfirmDialog closable dismissableMask={true} /> */}
      {globalLoading && <Loading />}
      <div className="px-4 py-3 main_content" style={{ fontFamily: 'Poppins, sans-serif' }}>
        <div className="d-flex align-items-center justify-content-between">
          <h3 className="text-900 font-bold mb-3">Détail de la vente</h3>
          <div className="d-flex align-items-center">
            <Button
              className=" mt-3s ml-3 button-mobile "
              size="small"
              type="submit"
              //            
              onClick={(e) => {
                handleGenerateFacture(e)

              }}
              data-pr-tooltip="Genere le pdf" tooltip tooltipOptions={{ position: 'bottom' }}
            // Options pour la position du tooltip
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20"><path fill="currentColor" d="M17.924 7.154h-.514l.027-1.89a.46.46 0 0 0-.12-.298L12.901.134A.4.4 0 0 0 12.618 0h-9.24a.8.8 0 0 0-.787.784v6.37h-.515c-.285 0-.56.118-.76.328A1.14 1.14 0 0 0 1 8.275v5.83c0 .618.482 1.12 1.076 1.12h.515v3.99A.8.8 0 0 0 3.38 20h13.278c.415 0 .78-.352.78-.784v-3.99h.487c.594 0 1.076-.503 1.076-1.122v-5.83c0-.296-.113-.582-.315-.792a1.05 1.05 0 0 0-.76-.328M3.95 1.378h6.956v4.577a.4.4 0 0 0 .11.277a.37.37 0 0 0 .267.115h4.759v.807H3.95zm0 17.244v-3.397h12.092v3.397zM12.291 1.52l.385.434l2.58 2.853l.143.173h-2.637q-.3 0-.378-.1q-.08-.098-.093-.313zM3 14.232v-6h1.918q1.09 0 1.42.09q.51.135.853.588q.343.451.343 1.168q0 .552-.198.93q-.198.375-.503.59a1.7 1.7 0 0 1-.62.285q-.428.086-1.239.086h-.779v2.263zm1.195-4.985v1.703h.654q.707 0 .945-.094a.79.79 0 0 0 .508-.762a.78.78 0 0 0-.19-.54a.82.82 0 0 0-.48-.266q-.213-.04-.86-.04zm4.04-1.015h2.184q.739 0 1.127.115q.52.155.892.552q.371.398.565.972q.195.576.194 1.418q0 .741-.182 1.277q-.223.655-.634 1.06q-.31.308-.84.48q-.395.126-1.057.126H8.235zM9.43 9.247v3.974h.892q.501 0 .723-.057q.291-.074.482-.25q.193-.176.313-.579q.121-.403.121-1.099t-.12-1.068a1.4 1.4 0 0 0-.34-.581a1.13 1.13 0 0 0-.553-.283q-.25-.057-.98-.057zm4.513 4.985v-6H18v1.015h-2.862v1.42h2.47v1.015h-2.47v2.55z" /></svg>

            </Button>
            <Button
              className=" mts-3 ml-3 button-mobile "
              size="small"
              type="submit"
              //            
              onClick={(e) => {
                handleGenerateExcel(e)

              }}
              data-pr-tooltip="Genere l'excel" tooltip tooltipOptions={{ position: 'bottom' }}
            // Options pour la position du tooltip
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 512 512"><path fill="currentColor" d="M453.547 273.449H372.12v-40.714h81.427zm0 23.264H372.12v40.714h81.427zm0-191.934H372.12v40.713h81.427zm0 63.978H372.12v40.713h81.427zm0 191.934H372.12v40.714h81.427zm56.242 80.264c-2.326 12.098-16.867 12.388-26.58 12.796H302.326v52.345h-36.119L0 459.566V52.492L267.778 5.904h34.548v46.355h174.66c9.83.407 20.648-.291 29.197 5.583c5.991 8.608 5.41 19.543 5.817 29.43l-.233 302.791c-.29 16.925 1.57 34.2-1.978 50.892m-296.51-91.256c-16.052-32.57-32.395-64.909-48.39-97.48c15.82-31.698 31.408-63.512 46.937-95.327c-13.203.64-26.406 1.454-39.55 2.385c-9.83 23.904-21.288 47.169-28.965 71.888c-7.154-23.323-16.634-45.774-25.3-68.515c-12.796.698-25.592 1.454-38.387 2.21c13.493 29.78 27.86 59.15 40.946 89.104c-15.413 29.081-29.837 58.57-44.785 87.825c12.737.523 25.475 1.047 38.212 1.221c9.074-23.148 20.357-45.424 28.267-69.038c7.096 25.359 19.135 48.798 29.023 73.051c14.017.99 27.976 1.862 41.993 2.676M484.26 79.882H302.326v24.897h46.53v40.713h-46.53v23.265h46.53v40.713h-46.53v23.265h46.53v40.714h-46.53v23.264h46.53v40.714h-46.53v23.264h46.53v40.714h-46.53v26.897H484.26z" /></svg>

            </Button>
          </div>
        </div>
        <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
          <div className="d-flex  align-items-center">
            <div className="p-input-icon-left flex-1 min-w-12rem max-w-20rem">
              <i className="pi pi-search" />
              <InputText
                type="search"
                placeholder="Rechercher"
                className="p-inputtext-sm w-full"
                onInput={(e) =>
                  setLazyState((s) => ({ ...s, search: e.target.value, first: 0 }))
                }
              />
            </div>

            <div className="p-input-icon-left ml-1">
              <Dropdown
                value={referencedata}
                onChange={(e) => referenceVenteselected(e.value)}
                options={refvente}
                filter
                filterBy="name"
                optionLabel="name"
                placeholder="Réference vente"
                className="w-full md:w-15rem mx-1 no-p"
                showClear
              />
            </div>

            <div className="selection-actions d-flex align-items-right">

              <div className="flex-1 min-w-12rem max-w-20rem ml-3">
                <Button
                  className="flex align-items-center justify-content-start gap-2 px-3 py-2 w-full"
                  style={{
                    backgroundColor: '#f8f9fa',
                    color: '#000000',
                    border: '1px solid #dee2e6',
                    cursor: 'default',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                  tooltip="Prix de vente hors TVA"
                  tooltipOptions={{ position: 'bottom' }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-cash" viewBox="0 0 16 16">
                    <path d="M8 10a2 2 0 1 0 0-4 2 2 0 0 0 0 4" />
                    <path d="M0 4a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H1a1 1 0 0 1-1-1zm3 0a2 2 0 0 1-2 2v4a2 2 0 0 1 2 2h10a2 2 0 0 1 2-2V6a2 2 0 0 1-2-2z" />
                  </svg>
                  <span className="font-bold text-900 truncate">{formattedTotalHTVA}</span>
                </Button>
              </div>

              <div className="flex-1 min-w-12rem max-w-20rem ml-3">
                <Button
                  className="flex align-items-center justify-content-start gap-2 px-3 py-2 w-full"
                  style={{
                    backgroundColor: '#f8f9fa',
                    color: '#000000',
                    border: '1px solid #dee2e6',
                    cursor: 'default',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis'
                  }}
                  tooltip="Prix de vente avec TVA"
                  tooltipOptions={{ position: 'bottom' }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-graph-up-arrow" viewBox="0 0 16 16">
                    <path fill-rule="evenodd" d="M0 0h1v15h15v1H0zm10 3.5a.5.5 0 0 1 .5-.5h4a.5.5 0 0 1 .5.5v4a.5.5 0 0 1-1 0V4.9l-3.613 4.417a.5.5 0 0 1-.74.037L7.06 6.767l-3.656 5.027a.5.5 0 0 1-.808-.588l4-5.5a.5.5 0 0 1 .758-.06l2.609 2.61L13.445 4H10.5a.5.5 0 0 1-.5-.5" />
                  </svg>
                  <span className="font-bold text-primary truncate">{formattedTotalVenteTVA}</span>
                </Button>
              </div>
              {/* </div> */}
            </div>
          </div>
        </div>
        <div className="content">
          <div className="shadow rounded mt-3 pr-1 bg-white">

            {pdfUrl ? (
              <>
                <div className="mt-4">
                  {/* <h1 className="mb-3">Reçu générée :</h1> */}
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
                    className=" mt-3 ml-3 button-mobile "
                    size="small"
                    type="submit"
                    onClick={() => {
                      URL.revokeObjectURL(pdfUrl); // Libère l'ancien URL
                      setPdfUrl(null);             // Cache l'iframe
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x-square" viewBox="0 0 16 16">
                      <path d="M14 1a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1zM2 0a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V2a2 2 0 0 0-2-2z" />
                      <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                    </svg>
                    <span className="ml-1" style={{ fontWeight: 'bold' }}>Fermer</span>
                  </Button>
                </div>
              </>

            ) : (
              <DataTable
                lazy
                value={cmdClient}
                tableStyle={{ minWidth: "50rem" }}
                className=""
                size="small"
                paginator
                rows={lazyState.rows}
                rowsPerPageOptions={[10, 25, 50, 250, 500, 1000]}
                paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                currentPageReportTemplate={`{first} - {last} dans ${totalRecords} éléments`}
                emptyMessage="Aucun élément trouvé"
                //   paginatorLeft={paginatorLeft}
                //   paginatorRight={paginatorRight}
                first={lazyState.first}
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
              // size="normal"
              >
                <Column
                  field="Produits"
                  header="Produits"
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
                          <div
                            style={{
                              width: "30px",
                              height: "30px",
                              borderRadius: "50%",
                              backgroundColor: "#ccc",
                              display: "flex",
                              justifyContent: "center",
                              alignItems: "center",
                              color: "black",
                              fontWeight: "bold",
                            }}
                          >
                            {item?.produit?.NOM.charAt(0)}
                          </div>
                          <div className="ml-2">
                            <div className="font-bold">
                              {item?.produit?.NOM
                                ? item?.produit?.NOM
                                : "-"}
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
                  headerStyle={{ fontSize: 14 }}
                  body={(item) => {
                    return item.QUANTITE !== 0 ? (
                      <span>
                        {item?.QUANTITE
                          ? parseFloat(item?.QUANTITE).toLocaleString("fr")
                          : 0}{" "}
                        {item?.produit?.uniteMesure?.LIBELLE}
                      </span>
                    ) : (
                      "-"
                    );
                  }}
                />
                <Column
                  field="price"
                  header="P.V U sans TVA"
                  headerStyle={{ fontSize: 14 }}
                  body={(item) => (
                    <span>
                      {parseFloat(item.PRIX_UNIT_HTVA).toLocaleString("fr")} Fbu
                    </span>
                  )}
                />
                <Column
                  field="price"
                  header="P.V U TVA"
                  headerStyle={{ fontSize: 14 }}
                  body={(item) => (
                    <span>
                      {parseFloat(item.PRIX_UNIT_TVA).toLocaleString("fr")} Fbu
                    </span>
                  )}
                />
                <Column
                  field="MONTANT_MINUTE"
                  header="TVA"
                  headerStyle={{ fontSize: 14 }}
                  body={(item) => {
                    return (
                      <span>
                        {item?.QUANTITE
                          ? (
                            (parseFloat(item?.PRIX_UNIT_TVA) - parseInt(item?.PRIX_UNIT_HTVA)) * item.QUANTITE).toLocaleString("fr")
                          : 0}{" "}
                        Fbu
                      </span>
                    )
                  }}
                />
                <Column
                  field="price"
                  header="P.V.Total"
                  headerStyle={{ fontSize: 14 }}
                  body={(item) => (
                    <span>
                      {parseFloat(item.PRIX_TOTAL_TVA).toLocaleString("fr")} Fbu
                    </span>
                  )}
                />

                {/* <Column
                field="MONTANT_MINUTE"
                header="P.V.T"
                headerStyle={{ fontSize: 14 }}
                body={(item) => {
                  return item.PRIX_UNIT !== 0 ? (
                    <span>
                      {item?.QUANTITE && item?.PRIX_UNIT
                        ? (
                          parseFloat(item?.QUANTITE) *
                          parseInt(item?.PRIX_UNIT)
                        ).toLocaleString("fr")
                        : 0}{" "}
                      Fbu
                    </span>
                  ) : (
                    "-"
                  );
                }}
              /> */}
                <Column
                  field="DATE_INSERTION "
                  header="Date de vente"
                  sortable
                  body={(item) => {
                    return moment(item.DATE_INSERTION).format("DD/MM/YYYY HH:mm");
                  }}
                />
              </DataTable>
            )}
          </div>
        </div>
      </div>
      <Outlet />
    </>
  );
}
