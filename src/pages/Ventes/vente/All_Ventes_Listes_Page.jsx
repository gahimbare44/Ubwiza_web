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
import fetchApi from "../../../helpers/fetchApi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { SlideMenu } from "primereact/slidemenu";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import Loading from "../../../components/app/Loading";
import { Image } from "primereact/image";
import { InputSwitch } from "primereact/inputswitch";
import { Tooltip } from "primereact/tooltip";
import statutVenteColor from "../../../helpers/statutVenteColor";
//import avatar from '../../../../public/images/avatar2.png'
import { encodeId } from "../../../utils/IdEncryption";

import { Dropdown } from "primereact/dropdown";
import { userSelector } from "../../../store/selectors/userSelector";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx-js-style";
// avatar2

export default function All_Ventes_Listes_Page() {
  const [selectedCity, setSelectedCity] = useState(null);
  const [date, setDate] = useState(null);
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

  const [utilisateurdata, setUtilisateurdata] = useState(null);
  const [clientdata, setClientdata] = useState(null);
  const [statutdata, setStatutdata] = useState(null);
  const [motifdata, setMotifdata] = useState(null);
  const [periodedata, setPeriodedata] = useState(null);
  const [utilisateurs, setUtilisateurs] = useState([]);
  const [client, setClient] = useState([]);
  const [motif, setMotif] = useState([]);
  const [periode, setPeriode] = useState([]);
  const [statutvente, setStatutvente] = useState(null);
  const user = useSelector(userSelector);
  const [pdfUrl, setPdfUrl] = useState(null);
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
      setSelectedItems(cmdaprovision);
    } else {
      setSelectAll(false);
      setSelectedItems([]);
    }
  };

  const statutSelected = async (statut) => {
    setStatutdata(statut);
  };

  const UtilisateurSelected = async (prof) => {
    setUtilisateurdata(prof);
  };
  const ClientSelected = async (prof) => {
    setClientdata(prof);
  };

  // fonction pour lister les statut vente
  const fetchStatutVente = useCallback(async () => {
    try {
      var url = `/parametre/statutvente/fetchstatutvente?`;
      const resu = await fetchApi(url);

      setStatutvente(
        resu.result.data.map((util) => {
          return {
            name: util.DESCRIPTION,
            code: util.ID_STATUT_VENTE,
          };
        })
      );


    } catch (error) {
      console.log(error);
    }
  }, []);
  useEffect(() => {
    fetchStatutVente();
  }, []);




  // fonction pour lister les clients
  const fetchClients = useCallback(async () => {
    try {
      var url = `/client/clients/fetch?rows=100000&`;
      const res = await fetchApi(url);
      setClient(
        res.result.data.map((util) => {
          return {
            name: util.NOM_CLIENT,
            code: util.ID_CLIENT,
          };
        })
      );
    } catch (error) {
      console.log(error);
    }
  }, []);
  useEffect(() => {
    fetchClients();
  }, []);

  // fonction pour lister les utilisateurs
  const fetchUtilisateurs = useCallback(async () => {
    try {
      var url = `/administration/utilisateurs/fetch?rows=1000000&`;
      const res = await fetchApi(url);
      setUtilisateurs(
        res.result.data.map((util) => {
          return {
            name: util.USERNAME,
            code: util.ID_UTILISATEUR,
          };
        })
      );
    } catch (error) {
      console.log(error);
    }
  }, []);
  useEffect(() => {
    fetchUtilisateurs();
  }, []);

  const fetchstockmp = useCallback(async () => {
    try {
      setLoading(true);
         const idUser =
        user?.ID_PROPRIETAIRE ??
        user?.proprietaire?.ID_PROPRIETAIRE ??
        user?.PROPRIETAIRE?.ID_PROPRIETAIRE;
      if (!idUser) {
        setCmdClient([]);
        setTotalRecords(0);
        return;
      }
      const baseurl = `/Ventes/Ventes/fetch?idProprietaire=${idUser}& `;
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

      if (utilisateurdata) {
        url += `utilisateurdata=${utilisateurdata.code}&`;
      }
      if (clientdata) {
        url += `clientdata=${clientdata.code}&`;
      }

      if (statutdata) {
        url += `statutdata=${statutdata.code}&`;
      }

      const res = await fetchApi(url);
      setCmdClient(res.result.data);
      setTotalRecords(res.result.totalRecords);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, [lazyState, utilisateurdata, clientdata, statutdata]);

  useEffect(() => {
    fetchstockmp();
  }, [lazyState, utilisateurdata, clientdata, statutdata]);
  const handleManualRefresh = () => {
    fetchstockmp();
  };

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



  // const exportPdf = () => {
  //   const pageWidth = 210; // largeur A4 en mm
  //   const pageHeight = 297;

  //   const doc = new jsPDF({
  //     orientation: "landscape", // pour bien afficher les colonnes
  //     unit: "mm",
  //     format: "a4",
  //   });

  //   // === EN-TÊTE ===
  //   doc.setFont("helvetica", "bold");
  //   doc.setFontSize(16);
  //   doc.text("LISTE DES VENTES CLIENTS", pageWidth / 2, 20, { align: "center" });

  //   doc.setFont("helvetica", "normal");
  //   doc.setFontSize(10);
  //   doc.text(`Date d'export : ${moment().format("DD/MM/YYYY HH:mm")}`, 10, 30);
  //   doc.text(`Utilisateur : ${user?.NOM || ''} ${user?.PRENOM || ''}`, 10, 36);

  //   // === FORMATAGE MONÉTAIRE ===
  //   const formatFrancs = (montant) => {
  //     return parseFloat(montant || 0).toLocaleString("fr-FR") + " Fbu";
  //   };

  //   // === CORPS DU TABLEAU ===
  //   const body = cmdClient?.map((item, index) => [
  //     index + 1,
  //     item.NUMERO_VENTE || "-",
  //     item.utilisateur?.USERNAME || "-",
  //     item.clients?.NOM_CLIENT || "-",
  //     formatFrancs(item.TOTAL_VENTE),
  //     formatFrancs(item.MONTANT_PAYE),
  //     formatFrancs(item.MONTANT_REM),
  //     formatFrancs(item.RESTE_A_PAYE),
  //     item.statVente?.DESCRIPTION || "-",
  //     moment(item.DATE_INSERTION).format("DD/MM/YYYY HH:mm"),
  //   ]);

  //   // === TABLEAU AUTO-TABLE ===
  //   doc.autoTable({
  //     startY: 50,
  //     head: [
  //       [
  //         "#",
  //         "Réf. Vente",
  //         "Auteur",
  //         "Client",
  //         "Total Vente",
  //         "Montant Payé",
  //         "Remise",
  //         "Dette",
  //         "Statut",
  //         "Date Vente",
  //       ],
  //     ],
  //     body,
  //     styles: {
  //       fontSize: 9,
  //       cellPadding: 3,
  //       halign: "center",
  //       valign: "middle",
  //     },
  //     headStyles: {
  //       fillColor: [0, 0, 128],
  //       textColor: 255,
  //       fontStyle: "bold",
  //       halign: "center",
  //     },
  //     columnStyles: {
  //       0: { cellWidth: 10 },
  //       1: { cellWidth: 25 },
  //       2: { cellWidth: 25 },
  //       3: { cellWidth: 30 },
  //       4: { cellWidth: 25, halign: "right" },
  //       5: { cellWidth: 25, halign: "right" },
  //       6: { cellWidth: 25, halign: "right" },
  //       7: { cellWidth: 25, halign: "right" },
  //       8: { cellWidth: 25 },
  //       9: { cellWidth: 30 },
  //     },
  //     theme: "grid",
  //   });

  //   // === CALCULS DES TOTAUX ===
  //   const totalVente = cmdClient.reduce(
  //     (sum, item) => sum + parseFloat(item.TOTAL_VENTE || 0),
  //     0
  //   );
  //   const totalPaye = cmdClient.reduce(
  //     (sum, item) => sum + parseFloat(item.MONTANT_PAYE || 0),
  //     0
  //   );
  //   const totalRem = cmdClient.reduce(
  //     (sum, item) => sum + parseFloat(item.MONTANT_REM || 0),
  //     0
  //   );
  //   const totalDette = cmdClient.reduce(
  //     (sum, item) => sum + parseFloat(item.RESTE_A_PAYE || 0),
  //     0
  //   );

  //   const finalY = doc.autoTable.previous.finalY + 10;

  //   doc.setFont("helvetica", "bold");
  //   doc.text("RÉCAPITULATIF", 10, finalY + 5);
  //   doc.setFontSize(10);
  //   doc.text(`Total des ventes : ${formatFrancs(totalVente)}`, 10, finalY + 12);
  //   doc.text(`Montant payé : ${formatFrancs(totalPaye)}`, 10, finalY + 18);
  //   doc.text(`Montant remis : ${formatFrancs(totalRem)}`, 10, finalY + 24);
  //   doc.text(`Dette totale : ${formatFrancs(totalDette)}`, 10, finalY + 30);

  //   // === PIED DE PAGE ===
  //   const footerY = pageHeight - 10;
  //   doc.setFontSize(8);
  //   doc.setTextColor(120);
  //   doc.text(
  //     `Document généré le ${moment().format("DD/MM/YYYY à HH:mm")}`,
  //     pageWidth / 2,
  //     footerY,
  //     { align: "center" }
  //   );

  //   // === SORTIE ===
  //   // doc.save(`Liste_Ventes_${moment().format("YYYYMMDD_HHmm")}.pdf`);

  //   return doc.output("blob");
  // };
const exportPdf = () => {
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: 'a4' });
    
    const pageWidth = 210;
    const pageHeight = 297;
    let entete = `/images/logo.jpg`;
    let piedFact = "/images/footertwizere.png";
    
    // ✅ Ajouter l'en-tête (comme dans le premier code)
    try {
        doc.addImage(entete, "JPEG", 0, 0, 50, 40);
    } catch (error) {
        console.warn("Image d'en-tête non trouvée");
        doc.setFontSize(16);
        doc.setFont("helvetica", "bold");
        doc.text("LOGO", 25, 20);
    }

    // ✅ Ajouter le titre
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(`Liste des ventes clients`, 100, 33, { align: "center" });

    // ✅ Fonction pour formater avec des espaces
    const formatMontant = (montant) => {
        return parseInt(montant || 0)
            .toLocaleString("fr-FR")
            .replace(/\u202F/g, ' ')  // Remplace les espaces insécables
            .replace(/\s/g, ' ') + ' Fbu';
    };

    // ✅ Préparer les données
    const body = cmdClient.map((item) => [
        // Numéro de vente
        item?.NUMERO_VENTE || '-',
        
        // Auteur
        item?.utilisateur?.USERNAME || '-',
        
        // Client
        item?.clients?.NOM_CLIENT || '-',
        
        // Total vente
        formatMontant(item?.TOTAL_VENTE || 0),
        
        // Montant payé
        formatMontant(item?.MONTANT_PAYE || 0),
        
        // Remise
        formatMontant(item?.MONTANT_REM || 0),
        
        // Dette
        formatMontant(item?.RESTE_A_PAYE || 0),
        
        // Statut
        item?.statVente?.DESCRIPTION || '-',
        
        // Date de vente
        moment(item?.DATE_INSERTION).format("DD/MM/YYYY HH:mm"),
    ]);

    // ✅ Créer le tableau
    doc.autoTable({
        startY: 37,
        head: [["Réf. Vente", "Auteur", "Client", "Total Vente", "Montant Payé", "Remise", "Dette", "Statut", "Date Vente"]],
        body: body,
        margin: { top: 3, left: 10, right: 10 },
        styles: {
            fontSize: 8,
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
        // ✅ Définir les largeurs de colonnes pour un meilleur affichage
        columnStyles: {
            0: { cellWidth: 25 },
            1: { cellWidth: 20 },
            2: { cellWidth: 25 },
            3: { cellWidth: 25, halign: 'right' },
            4: { cellWidth: 25, halign: 'right' },
            5: { cellWidth: 20, halign: 'right' },
            6: { cellWidth: 20, halign: 'right' },
            7: { cellWidth: 20 },
            8: { cellWidth: 25 },
        },
    });

    // ✅ Calcul des totaux
    const finalY = doc.autoTable.previous.finalY || 100;
    const obsY = finalY + 10;

    const totalVente = cmdClient.reduce((sum, item) => sum + parseInt(item?.TOTAL_VENTE || 0), 0);
    const totalPaye = cmdClient.reduce((sum, item) => sum + parseInt(item?.MONTANT_PAYE || 0), 0);
    const totalRemise = cmdClient.reduce((sum, item) => sum + parseInt(item?.MONTANT_REM || 0), 0);
    const totalDette = cmdClient.reduce((sum, item) => sum + parseInt(item?.RESTE_A_PAYE || 0), 0);
    const totalVentes = cmdClient.length;

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`Nombre de ventes: ${totalVentes}`, 10, obsY);
    
    // ✅ Formater les montants totaux
    const formatTotal = (montant) => {
        return montant
            .toLocaleString("fr-FR")
            .replace(/\u202F/g, ' ')
            .replace(/\s/g, ' ');
    };
    
    doc.text(`Total des ventes: ${formatTotal(totalVente)} Fbu`, 10, obsY + 5);
    doc.text(`Total payé: ${formatTotal(totalPaye)} Fbu`, 10, obsY + 10);
    doc.text(`Total remise: ${formatTotal(totalRemise)} Fbu`, 10, obsY + 15);
    doc.text(`Total dette: ${formatTotal(totalDette)} Fbu`, 10, obsY + 20);

    // ✅ Signatures
    const signY = obsY + 30;
    doc.text(`Effectué par : ${user?.NOM ? user.NOM : '-'} ${user?.PRENOM ? user.PRENOM : '-'}`, 10, signY);
    doc.text(`Vue par : _________________________________________`, 10, signY + 10);

    const currentDateTime = moment().format("DD/MM/YYYY HH:mm");
    doc.text(`Date et heure : ${currentDateTime}`, 10, signY + 20);

    // ✅ Gestion du footer
    const footerHeight = 20;
    const footerYPosition = pageHeight - footerHeight;

    // Si contenu trop bas, ajoute une page
    if (signY + 20 > footerYPosition) {
        doc.addPage();
    }

    try {
        doc.addImage(piedFact, "JPEG", 0, footerYPosition, pageWidth, footerHeight);
    } catch (error) {
        console.warn("Image de pied de page non trouvée");
    }

    return doc.output("blob");
};

  // const exportExcel = () => {
  //   const titre = "Détail des ventes produits";

  //   // Fonction pour formater les francs
  //   const formatFrancsExcel = (montant) => {
  //     return parseFloat(montant || 0);
  //   };

  //   // Préparation des données basées sur la DataTable
  //   const data = cmdClient.map((item, index) => ({
  //     "#": index + 1,
  //     "Produit": item?.produit?.NOM || '-',
  //     "Quantité": item.QUANTITE !== 0 ? parseFloat(item.QUANTITE) : 0,
  //     "Unité": item?.produit?.uniteMesure?.LIBELLE || '-',
  //     "P.V U sans TVA": item.PRIX_UNIT_HTVA ? formatFrancsExcel(item.PRIX_UNIT_HTVA) : 0,
  //     "P.V U avec TVA": item.PRIX_UNIT_TVA ? formatFrancsExcel(item.PRIX_UNIT_TVA) : 0,
  //     "TVA": item?.QUANTITE
  //       ? (parseFloat(item.PRIX_UNIT_TVA || 0) - parseFloat(item.PRIX_UNIT_HTVA || 0)) * parseFloat(item.QUANTITE)
  //       : 0,
  //     "P.V Total": item.PRIX_TOTAL_TVA ? formatFrancsExcel(item.PRIX_TOTAL_TVA) : 0,
  //     "Date de vente": item.DATE_INSERTION ? moment(item.DATE_INSERTION).format("DD/MM/YYYY HH:mm") : '-',
  //   }));

  //   // Création de la feuille
  //   const worksheet = XLSX.utils.json_to_sheet(data, { origin: 1 });

  //   // Fusion du titre sur toute la largeur
  //   worksheet["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 8 } }];
  //   XLSX.utils.sheet_add_aoa(worksheet, [[titre]], { origin: "A1" });

  //   // Largeur personnalisée des colonnes
  //   worksheet["!cols"] = [
  //     { wch: 5 },   // #
  //     { wch: 25 },  // Produit
  //     { wch: 10 },  // Quantité
  //     { wch: 10 },  // Unité
  //     { wch: 15 },  // P.V U sans TVA
  //     { wch: 15 },  // P.V U avec TVA
  //     { wch: 12 },  // TVA
  //     { wch: 15 },  // P.V Total
  //     { wch: 18 },  // Date de vente
  //   ];

  //   // Style du titre
  //   if (worksheet["A1"]) {
  //     worksheet["A1"].s = {
  //       font: { bold: true, sz: 12, color: { rgb: "FFFFFF" } },
  //       alignment: { horizontal: "center", vertical: "center" },
  //       fill: { fgColor: { rgb: "43A047" } }
  //     };
  //   }

  //   // Appliquer les styles aux en-têtes
  //   const headerRange = XLSX.utils.decode_range(worksheet['!ref']);
  //   for (let C = headerRange.s.c; C <= headerRange.e.c; ++C) {
  //     const cellAddress = XLSX.utils.encode_cell({ r: 1, c: C });
  //     if (worksheet[cellAddress]) {
  //       worksheet[cellAddress].s = {
  //         font: { bold: true, color: { rgb: "FFFFFF" } },
  //         fill: { fgColor: { rgb: "3498DB" } },
  //         alignment: { horizontal: "center" },
  //         border: {
  //           top: { style: "thin" },
  //           left: { style: "thin" },
  //           bottom: { style: "thin" },
  //           right: { style: "thin" }
  //         }
  //       };
  //     }
  //   }

  //   // Formater les colonnes numériques
  //   const dataRange = XLSX.utils.decode_range(worksheet['!ref']);
  //   for (let R = 2; R <= dataRange.e.r; ++R) {
  //     // Colonnes montants (E, F, G, H - indices 4,5,6,7)
  //     for (let C = 4; C <= 7; C++) {
  //       const montantCell = XLSX.utils.encode_cell({ r: R, c: C });
  //       if (worksheet[montantCell]) {
  //         worksheet[montantCell].s = {
  //           numFmt: '#,##0.00',
  //           alignment: { horizontal: "right" }
  //         };
  //       }
  //     }

  //     // Colonne quantité (C - index 2)
  //     const quantiteCell = XLSX.utils.encode_cell({ r: R, c: 2 });
  //     if (worksheet[quantiteCell]) {
  //       worksheet[quantiteCell].s = {
  //         numFmt: '#,##0',
  //         alignment: { horizontal: "right" }
  //       };
  //     }
  //   }

  //   // Ajouter les totaux
  //   const lastRow = dataRange.e.r + 2;
  //   const totals = [
  //     { v: "TOTAUX:", s: { font: { bold: true } } },
  //     { v: "", s: {} },
  //     { v: data.reduce((sum, item) => sum + item.Quantité, 0), s: { font: { bold: true }, numFmt: '#,##0' } },
  //     { v: "", s: {} },
  //     { v: data.reduce((sum, item) => sum + item["P.V U sans TVA"] * item.Quantité, 0), s: { font: { bold: true }, numFmt: '#,##0.00' } },
  //     { v: data.reduce((sum, item) => sum + item["P.V U avec TVA"] * item.Quantité, 0), s: { font: { bold: true }, numFmt: '#,##0.00' } },
  //     { v: data.reduce((sum, item) => sum + item.TVA, 0), s: { font: { bold: true }, numFmt: '#,##0.00' } },
  //     { v: data.reduce((sum, item) => sum + item["P.V Total"], 0), s: { font: { bold: true }, numFmt: '#,##0.00' } },
  //     { v: "", s: {} }
  //   ];

  //   XLSX.utils.sheet_add_aoa(worksheet, [totals.map(t => t.v)], { origin: XLSX.utils.encode_cell({ r: lastRow, c: 0 }) });

  //   // Appliquer les styles aux totaux
  //   for (let C = 0; C < totals.length; C++) {
  //     const cellAddress = XLSX.utils.encode_cell({ r: lastRow, c: C });
  //     if (worksheet[cellAddress] && totals[C].s) {
  //       worksheet[cellAddress].s = { ...worksheet[cellAddress].s, ...totals[C].s };
  //     }
  //   }

  //   // Création du classeur
  //   const workbook = XLSX.utils.book_new();
  //   XLSX.utils.book_append_sheet(workbook, worksheet, "Ventes Produits");

  //   // Génération du fichier et téléchargement
  //   XLSX.writeFile(workbook, `Ventes_Produits_${moment().format("YYYYMMDD_HHmmss")}.xlsx`);
  // };
const exportExcel = () => {
    const titre = "Liste des ventes clients";

    // ✅ Préparation des données basées sur la DataTable principale
    const data = cmdClient.map((item, index) => ({
        "#": index + 1,
        "Référence Vente": item?.NUMERO_VENTE || '-',
        "Auteur": item?.utilisateur?.USERNAME || '-',
        "Client": item?.clients?.NOM_CLIENT || '-',
        "Total Vente": parseInt(item?.TOTAL_VENTE || 0),
        "Montant Payé": parseInt(item?.MONTANT_PAYE || 0),
        "Remise": parseInt(item?.MONTANT_REM || 0),
        "Dette": parseInt(item?.RESTE_A_PAYE || 0),
        "Statut": item?.statVente?.DESCRIPTION || '-',
        "Date Vente": item?.DATE_INSERTION ? moment(item.DATE_INSERTION).format("DD/MM/YYYY HH:mm") : '-',
    }));

    // ✅ Création de la feuille
    const worksheet = XLSX.utils.json_to_sheet(data, { origin: 1 });

    // ✅ Fusion du titre sur toute la largeur
    const colCount = 9; // Nombre de colonnes
    worksheet["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: colCount - 1 } }];
    XLSX.utils.sheet_add_aoa(worksheet, [[titre]], { origin: "A1" });

    // ✅ Largeur personnalisée des colonnes
    worksheet["!cols"] = [
        { wch: 5 },   // #
        { wch: 20 },  // Référence Vente
        { wch: 20 },  // Auteur
        { wch: 25 },  // Client
        { wch: 20 },  // Total Vente
        { wch: 20 },  // Montant Payé
        { wch: 15 },  // Remise
        { wch: 15 },  // Dette
        { wch: 15 },  // Statut
        { wch: 20 },  // Date Vente
    ];

    // ✅ Style du titre
    if (worksheet["A1"]) {
        worksheet["A1"].s = {
            font: { bold: true, sz: 12, color: { rgb: "FFFFFF" } },
            alignment: { horizontal: "center", vertical: "center" },
            fill: { fgColor: { rgb: "43A047" } }
        };
    }

    // ✅ Appliquer les styles aux en-têtes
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

    // ✅ Formater les colonnes numériques
    const dataRange = XLSX.utils.decode_range(worksheet['!ref']);
    for (let R = 2; R <= dataRange.e.r; ++R) {
        // Colonnes montants (E, F, G, H - indices 4,5,6,7)
        for (let C = 4; C <= 7; C++) {
            const montantCell = XLSX.utils.encode_cell({ r: R, c: C });
            if (worksheet[montantCell]) {
                worksheet[montantCell].s = {
                    numFmt: '#,##0',
                    alignment: { horizontal: "right" }
                };
            }
        }
    }

    // ✅ Ajouter les totaux
    const lastRow = dataRange.e.r + 2;
    
    const totalVente = data.reduce((sum, item) => sum + (item["Total Vente"] || 0), 0);
    const totalPaye = data.reduce((sum, item) => sum + (item["Montant Payé"] || 0), 0);
    const totalRemise = data.reduce((sum, item) => sum + (item["Remise"] || 0), 0);
    const totalDette = data.reduce((sum, item) => sum + (item["Dette"] || 0), 0);
    
    const totals = [
        { v: "TOTAUX:", s: { font: { bold: true } } },
        { v: "", s: {} },
        { v: "", s: {} },
        { v: "", s: {} },
        { v: totalVente, s: { font: { bold: true }, numFmt: '#,##0' } },
        { v: totalPaye, s: { font: { bold: true }, numFmt: '#,##0' } },
        { v: totalRemise, s: { font: { bold: true }, numFmt: '#,##0' } },
        { v: totalDette, s: { font: { bold: true }, numFmt: '#,##0' } },
        { v: "", s: {} },
        { v: "", s: {} }
    ];

    XLSX.utils.sheet_add_aoa(worksheet, [totals.map(t => t.v)], { 
        origin: XLSX.utils.encode_cell({ r: lastRow, c: 0 }) 
    });

    // ✅ Appliquer les styles aux totaux
    for (let C = 0; C < totals.length; C++) {
        const cellAddress = XLSX.utils.encode_cell({ r: lastRow, c: C });
        if (worksheet[cellAddress] && totals[C].s) {
            worksheet[cellAddress].s = { ...worksheet[cellAddress].s, ...totals[C].s };
        }
    }

    // ✅ Création du classeur
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Ventes Clients");

    // ✅ Génération du fichier et téléchargement
    XLSX.writeFile(workbook, `Ventes_Clients_${moment().format("YYYYMMDD_HHmmss")}.xlsx`);
};
  useEffect(() => {
    document.title = "Ventes";
    dispacth(
      setBreadCrumbItemsAction([
        {
          path: "Ventes",
          name: "Ventes",
        },
      ])
    );
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);

  return (
    <>
      {/* <ConfirmDialog closable dismissableMask={true} /> */}
      {globalLoading && <Loading />}
      <div className="px-4 py-3 main_content" style={{ fontFamily: 'Poppins, sans-serif' }}>
        <div className="d-flex align-items-center justify-content-between">
          <h3 className="text-900 font-bold mb-3">Ventes des produits </h3>
          <div className="d-flex align-items-center">
            <Button
              size="small"
              className=" mt-3s ml-3 button-mobile "
              onClick={handleManualRefresh}
              disabled={globalLoading}
              data-pr-tooltip="Actualiser" tooltip tooltipOptions={{ position: 'bottom' }}
            ><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-arrow-clockwise" viewBox="0 0 16 16">
                <path fill-rule="evenodd" d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z" />
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466" />
              </svg>
            </Button>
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

            <Button
              className="mt-3s ml-3 button-mobile"
              size="small"
              onClick={() => {
                navigate("/Vente/New");
              }}
              data-pr-tooltip="Nouveau" tooltip tooltipOptions={{ position: 'bottom' }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="20"
                height="20"
                fill="white"
                class="bi bi-plus-lg"
                viewBox="0 0 16 16"
              >
                <path
                  fill-rule="evenodd"
                  d="M8 2a.5.5 0 0 1 .5.5v5h5a.5.5 0 0 1 0 1h-5v5a.5.5 0 0 1-1 0v-5h-5a.5.5 0 0 1 0-1h5v-5A.5.5 0 0 1 8 2"
                />
              </svg>

            </Button>

          </div>

        </div>
        {/* Section PDF preview */}
{pdfUrl ? (
    <>
        <div className="mt-4">
            <iframe
                src={pdfUrl}
                width="100%"
                height="800px"
                style={{ border: "1px solid #ccc" }}
                title="Ventes PDF"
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
) : null}
        <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
          <div className="d-flex  align-items-center">
            <div className=" p-input-icon-left ">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="black"
                className="bi bi-search"
                viewBox="0 0 16 16"
              >
                <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001q.044.06.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1 1 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0" />
              </svg>
              <InputText
                type="search"
                placeholder="Recherche"
                className="p-inputtext-sm"
                style={{ minWidth: 30 }}
                onInput={(e) =>
                  setlazyState((s) => ({ ...s, search: e.target.value }))
                }
              />
            </div>

            {user.ID_PROFIL == 1 || user.ID_PROFIL == 4 ? (
              <div className="p-input-icon-left ml-1">
                <Dropdown
                  value={utilisateurdata}
                  onChange={(e) => UtilisateurSelected(e.value)}
                  options={utilisateurs}
                  filter
                  filterBy="name"
                  optionLabel="name"
                  placeholder="Utilisateur"
                  className="w-full md:w-10rem mx-3 no-p"
                  showClear
                />
              </div>
            ) : null}

            <div className="p-input-icon-left ml-1">
              <Dropdown
                value={clientdata}
                onChange={(e) => ClientSelected(e.value)}
                options={client}
                filter
                filterBy="name"
                optionLabel="name"
                placeholder="Client"
                className="w-full md:w-10rem mx-3 no-p"
                showClear
              />
            </div>

            <div className="p-input-icon-left ml-1">
              <Dropdown
                value={statutdata}
                onChange={(e) => statutSelected(e.value)}
                options={statutvente}
                filter
                filterBy="name"
                optionLabel="name"
                placeholder="Statut"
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
              size={"small"}
              value={cmdClient}
              tableStyle={{ minWidth: "5rem" }}
              // className="px-2 py-7"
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
              style={{ fontFamily: 'Poppins, sans-serif' }}
            // size="normal"
            >
              <Column
                field="IMAGE"
                header="Réf.vente"
                // frozen
                sortable
                body={(item) => {
                  const css = `
                            .round-indicator .p-image-preview-indicator {
                            border-radius: 50%
                            }`;
                  return (
                    <>
                      <Link
                        id={`Nocmnde-${item.ID_VENTE}`}
                        className="text-decoration-none d-flex round-indicator"
                        style={{ color: "#399af2" }}
                        to={`/vent/details/${encodeId(item.ID_VENTE)}`}
                        onClick={(e) => {
                          e.stopPropagation();
                        }}
                        data-pr-position="bottom"
                      >
                        <span>{item.NUMERO_VENTE}</span>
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
                        id={`custom-tooltip-btn_demd-${item.ID_VENTE}`}
                        className=" text-decoration-none d-flex round-indicator"
                        style={{ color: "#399af2" }}
                        to={`/utilisateurs/${encodeId(
                          item?.utilisateur?.ID_UTILISATEUR
                        )}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          console.log("Lien cliqué");
                        }}
                        data-pr-position="bottom"
                      >
                        <div className="d-flex round-indicator">
                          {item?.utilisateur?.IMAGE ? (
                            <Image
                              src={item?.utilisateur?.IMAGE}
                              alt="Image"
                              className="rounded-5"
                              imageClassName="rounded-5 object-fit-cover"
                              imageStyle={{ width: "25px", height: "25px" }}
                              style={{ width: "25px", height: "25px" }}
                              preview
                            />
                          ) : (
                            <div
                              style={{
                                width: "25px",
                                height: "25px",
                                borderRadius: "50%",
                                backgroundColor: "#ccc",
                                display: "flex",
                                justifyContent: "center",
                                alignItems: "center",
                                color: "black",
                                fontWeight: "bold",
                              }}
                            >
                              {item?.clients?.NOM_CLIENT.charAt(0)}
                            </div>
                          )}

                          <div className="ml-2 mt-1">
                            <div className="font-bold">
                              {item?.utilisateur?.USERNAME}
                            </div>
                          </div>
                        </div>
                      </Link>
                      <style>{css}</style>
                    </>
                  );
                }}
              />

              <Column
                field="IMAGE"
                header="Client"
                // frozen
                sortable
                body={(item) => {
                  const css = `
                                .round-indicator .p-image-preview-indicator {
                                    border-radius: 50%;
                                }`;
                  return (
                    <>
                      {item?.clients ? (
                        <Link
                          id={`custom-tooltip-btn-${item.ID_VENTE}`}
                          className=" text-decoration-none d-flex round-indicator"
                          style={{ color: "#399af2" }}
                          // to={`/clients/update1/${item?.clients?.ID_CLIENT}`}
                          to={`/clients/${encodeId(item?.clients?.ID_CLIENT)}`}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          data-pr-position="bottom"
                        >
                          {item?.clients ? (
                            <div className="d-flex round-indicator">
                              <div
                                style={{
                                  width: "25px",
                                  height: "25px",
                                  borderRadius: "50%",
                                  backgroundColor: "#ccc",
                                  display: "flex",
                                  justifyContent: "center",
                                  alignItems: "center",
                                  color: "black",
                                  fontWeight: "bold",
                                }}
                              >
                                {item?.clients?.NOM_CLIENT.charAt(0)}
                              </div>

                              <div className="ml-2 mt-1">
                                <div className="font-bold">
                                  {item?.clients?.NOM_CLIENT
                                    ? item?.clients?.NOM_CLIENT
                                    : "-"}
                                </div>
                              </div>
                            </div>
                          ) : (
                            "-"
                          )}
                        </Link>
                      ) : (
                        "-"
                      )}

                      <style>{css}</style>
                    </>
                  );
                }}
              />

              <Column
                field="TOTAL_VENTE"
                header="Total vente"
                sortable
                body={(item) => {
                  return (
                    <span>
                      {item.TOTAL_VENTE
                        ? parseFloat(item.TOTAL_VENTE).toLocaleString("fr-FR")
                        : 0}{" "}
                      Fbu
                    </span>
                  );
                }}
              />
              <Column
                field="MONTANT_PAYE"
                header="M. payé"
                sortable
                body={(item) => {
                  return (
                    <span>
                      {item.MONTANT_PAYE
                        ? parseFloat(item.MONTANT_PAYE).toLocaleString("fr-FR")
                        : 0}{" "}
                      Fbu
                    </span>
                  );
                }}
              />
              <Column
                field="MONTANT_REM"
                header="M. rem"
                sortable
                body={(item) => {
                  return (
                    <span>
                      {item.MONTANT_REM
                        ? parseFloat(item.MONTANT_REM).toLocaleString("fr-FR")
                        : 0}{" "}
                      Fbu
                    </span>
                  );
                }}
              />
              <Column
                field="RESTE_A_PAYE"
                header="Dette "
                sortable
                body={(item) => {
                  return (
                    <span>
                      {item.RESTE_A_PAYE
                        ? parseFloat(item.RESTE_A_PAYE).toLocaleString("fr-FR")
                        : 0}{" "}
                      Fbu
                    </span>
                  );
                }}
              />

              <Column
                field="Statut "
                header="Statut "
                sortable
                body={(item) => {
                  return item.statVente ? (
                    <Button
                      className="btn-sm"
                      data-pr-tooltip={
                        item.statVente ? item.statVente?.DESCRIPTION : "-"
                      }
                      tooltip
                      tooltipOptions={{ position: "top" }}
                      style={{
                        width: 25,
                        height: 25,
                        backgroundColor: statutVenteColor(
                          item.statVente?.ID_STATUT_VENTE
                        ).backgroundColor,
                        color: statutVenteColor(item.statVente.ID_STATUT_VENTE)
                          .textColor,
                        border: "none",
                      }}
                      icon={(options) => {
                        return (
                          <span
                            className="mb-1"
                            dangerouslySetInnerHTML={{
                              __html: statutVenteColor(
                                item.statVente?.ID_STATUT_VENTE
                              ).icon,
                            }}
                          />
                        );
                      }}
                    />
                  ) : (
                    "-"
                  );
                }}
              />
              <Column
                field="DATE_VENTE "
                header="Date "
                sortable
                body={(item) => {
                  return moment(item.DATE_INSERTION).format("DD/MM/YYYY HH:mm");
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
