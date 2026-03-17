import { Link, Outlet, useNavigate, useNavigation } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setBreadCrumbItemsAction,
  setToastAction,
} from "../../../store/actions/appActions";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import moment from "moment";
import fetchApi from "../../../helpers/fetchApi";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import Loading from "../../../components/app/Loading";
import { Image } from "primereact/image";
import { Tooltip } from "primereact/tooltip";
import statutPayementColor from "../../../helpers/statutPayementColor";
import { encodeId } from "../../../utils/IdEncryption";
import etatPaiementDetailColor from "../../../helpers/etatPaiementDetailColor";
import { Dropdown } from "primereact/dropdown";
import { userSelector } from "../../../store/selectors/userSelector";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx-js-style";
// avatar2

export default function Detail_paiement() {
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
  const [visibleStatut, setVisibleStatut] = useState(false);
  const [statutpaiement, setStatutpaiement] = useState(null);
  const [statutdata, setStatutdata] = useState(null);
  const [refpaiement, setRefpaiement] = useState([]);
  const [refpaiementdata, setRefpaiementdata] = useState(null);
  const [etatpaeiment, setEtatpaeiment] = useState(null);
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
  const statutSelected = async (statut) => {
    setStatutdata(statut);
  };
  const refPaiementSelected = async (statut) => {
    setRefpaiementdata(statut);
  }
  const EtatSelected = async (statut) => {
    setEtatpaeiment(statut);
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

  const fetchStatutPaiement = useCallback(async () => {
    try {
      var url = `/parametre/statutpaiement/fetchstatutpaiement?&rows=100000&`;
      const res = await fetchApi(url);
      setStatutpaiement(
        res.result.data.map((util) => {
          return {
            name: util.DESCRIPTION,
            code: util.ID_STATUT_PAIEMENT,
          };
        })
      );
    } catch (error) {
      console.log(error);
    }
  }, []);
  useEffect(() => {
    fetchStatutPaiement();
  }, []);
  const fetchRefPaiement = useCallback(async () => {
    try {
      var url = `/comptabilite/paiement/fetch?userid=${user.ID_UTILISATEUR}&rows=100000&`;
      const res = await fetchApi(url);


      setRefpaiement(
        res.result.data.map((util) => {
          return {
            name: util.REF_PAIEMENT,
            code: util.ID_PAIEMENT,
          };
        })
      );
    } catch (error) {
      console.log(error);
    }
  }, []);
  useEffect(() => {
    fetchRefPaiement();
  }, []);

  // fonction pour lister les etats de paiement
  const [etatpeiement, setEtatpeiement] = useState([
    { code: 2, name: "Tous" },
    { code: 0, name: "Vente directe" },
    { code: 1, name: "Recouvrement" },
  ]);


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
      const baseurl = `/ventes/paiements/fetchDetailPaiements?idUser=${idUser}&`;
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
    document.title = "Détail des paiements";
    dispacth(
      setBreadCrumbItemsAction([
        {
          path: "detail_facturation",
          name: "Détail des paiements",
        },
      ])
    );
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);

  useEffect(() => {
    fetchstockmp();
  }, [lazyState, refpaiementdata, etatpaeiment, statutdata]);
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
    doc.text(`Détail des paiements`, 100, 33, { align: "center" });

    // Définir les colonnes basées sur la DataTable
    const columns = [
      { title: "DATE DE PAIEMENT", dataKey: "DatePaiement" },
      { title: "RÉF. PAIEMENT", dataKey: "RefPaiement" },
      { title: "MONTANT PAYÉ", dataKey: "MontantPaye" },
      { title: "ETAT", dataKey: "Etat" },
      { title: "STATUT", dataKey: "Statut" },
    ];

    // Préparer les données
    const body = cmdClient.map((item) => [
      // Date de paiement
      item?.DATE_PAIEMENT
        ? moment(item.DATE_PAIEMENT).format("DD/MM/YYYY HH:mm:ss")
        : '-',

      // Référence paiement
      item.paiem?.REF_PAIEMENT || '-',

      // Montant payé
      item.MONTANT_PAYE ? `${parseFloat(item.MONTANT_PAYE).toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu` : "0 Fbu",

      // État
      item?.ETAT == "0" ? "Cash" : item?.ETAT == "1" ? "Recouvrement" : '-',

      // Statut
      item.paiem?.statut_paiement?.DESCRIPTION || '-',
    ]);

    doc.autoTable({
      startY: 37,
      head: [columns.map(col => col.title)],
      body: body,
      margin: { top: 3, left: 10, right: 10 },
      styles: {
        fontSize: 9,
        cellPadding: 2,
        overflow: 'linebreak',
        halign: 'left',
        valign: 'middle',
        lineWidth: 0.5,
        lineColor: [0, 0, 128],
      },
      headStyles: {
        fillColor: [0, 0, 128],
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
      },
    });

    const finalY = doc.autoTable.previous.finalY || 100;
    const obsY = finalY + 10;

    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    // doc.text(
    //     `Cash: ${formattedVentesDirectes.replace(/\s/g, ' ')}, Recouvrement : ${formattedRecouvrements.replace(/\s/g, ' ')}`,
    //     10,
    //     obsY
    // );

    const signY = obsY + 10;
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
    const titre = "Détail des paiements des médicaments";

    // Préparation des données basées sur la DataTable
    const data = cmdClient.map((item, index) => ({
      "#": index + 1,
      "Date de paiement": item?.DATE_PAIEMENT
        ? moment(item.DATE_PAIEMENT).format("DD/MM/YYYY HH:mm:ss")
        : '-',
      "Réf. Paiement": item.paiem?.REF_PAIEMENT || '-',
      "Montant payé": item.MONTANT_PAYE ? parseFloat(item.MONTANT_PAYE) : 0,
      "Etat": item?.ETAT == "0" ? "Cash" : item?.ETAT == "1" ? "Recouvrement" : '-',
      "Statut": item.paiem?.statut_paiement?.DESCRIPTION || '-',
    }));


    // Création de la feuille
    const worksheet = XLSX.utils.json_to_sheet(data, { origin: 1 });

    // Fusion du titre sur toute la largeur
    worksheet["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 5 } }];
    XLSX.utils.sheet_add_aoa(worksheet, [[titre]], { origin: "A1" });

    // Largeur personnalisée des colonnes
    worksheet["!cols"] = [
      { wch: 5 },   // #
      { wch: 20 },  // Date de paiement
      { wch: 15 },  // Réf. Paiement
      { wch: 15 },  // Montant payé
      { wch: 12 },  // Etat
      { wch: 20 },  // Statut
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

    // Formater la colonne Montant payé
    const dataRange = XLSX.utils.decode_range(worksheet['!ref']);
    for (let R = 2; R <= dataRange.e.r; ++R) {
      const montantCell = XLSX.utils.encode_cell({ r: R, c: 3 }); // Colonne D (index 3)
      if (worksheet[montantCell]) {
        worksheet[montantCell].s = {
          numFmt: '#,##0.00',
          alignment: { horizontal: "right" }
        };
      }
    }

    // Création du classeur
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Paiements");

    // Génération du fichier et téléchargement
    XLSX.writeFile(workbook, `Detail_Paiements_${moment().format("YYYYMMDD_HHmmss")}.xlsx`);
  };
  return (
    <>
      {/* <ConfirmDialog closable dismissableMask={true} /> */}
      {globalLoading && <Loading />}
      <div className="px-4 py-3 main_content" style={{ fontFamily: 'Poppins, sans-serif' }}>
        <div className="d-flex align-items-center justify-content-between">
          <h3 className="text-900 font-bold mb-3">Détail des paiements</h3>

          <div className="row">
            <div className="selection-actions d-flex align-items-center ml-3 col">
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
            </div>

            <div className="selection-actions d-flex align-items-center ml-3 col">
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
        </div>
        <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
          <div className="d-flex  align-items-center">
            <div className="p-input-icon-left">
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
                style={{ minWidth: 300 }}
                onInput={(e) =>
                  setlazyState((s) => ({ ...s, search: e.target.value }))
                }
              />
            </div>
            <div className="p-input-icon-left ml-1">
              <Dropdown
                value={refpaiementdata}
                onChange={(e) => refPaiementSelected(e.value)}
                options={refpaiement}
                filter
                filterBy="name"
                optionLabel="name"
                placeholder="Réf.paiement"
                className="w-full md:w-12rem mx-3 no-p"
                showClear
              />
            </div>


            <div className="p-input-icon-left ml-1">
              <Dropdown
                value={etatpaeiment}
                onChange={(e) => EtatSelected(e.value)}
                options={etatpeiement}
                filter
                filterBy="name"
                optionLabel="name"
                placeholder="Etat"
                className="w-full md:w-12rem mx-3 no-p"
                showClear
              />
            </div>
            <div className="p-input-icon-left ml-1">
              <Dropdown
                value={statutdata}
                onChange={(e) => statutSelected(e.value)}
                options={statutpaiement}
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
                style={{ fontFamily: 'Poppins, sans-serif' }}
              // size="normal"
              >
                <Column
                  field="DATE_INSERTION "
                  header="Date de paiement"
                  sortable
                  body={(item) => {
                    return moment(item?.DATE_PAIEMENT).format("DD/MM/YYYY HH:mm:ss");
                  }}
                />

                <Column
                  field="IMAGE"
                  header="Réf.paiement"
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
                          id={`Nocmnde-${item.paiem?.ID_PAIEMENT}`}
                          className="text-decoration-none d-flex round-indicator"
                          style={{ color: "#399af2" }}
                          to={`/paiement/aprrouv/${encodeId(
                            item?.paiem?.ID_PAIEMENT
                          )}`}
                          onClick={(e) => {
                            e.stopPropagation();
                          }}
                          data-pr-position="bottom"
                        >
                          <span>{item.paiem?.REF_PAIEMENT}</span>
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
                  field="ETAT "
                  header="Etat"
                  sortable
                  body={(item) => {
                    return item?.ETAT == "0" ? (
                      <Button
                        className="btn-sm"
                        data-pr-tooltip="Vente direct"
                        tooltip
                        tooltipOptions={{ position: "top" }}
                        style={{
                          width: 25,
                          height: 25,
                          backgroundColor: etatPaiementDetailColor(item.ETAT)
                            .backgroundColor,
                          color: etatPaiementDetailColor(item.ETAT).textColor,
                          border: "none",
                        }}
                        icon={(options) => {
                          return (
                            <span
                              className="mb-1"
                              dangerouslySetInnerHTML={{
                                __html: etatPaiementDetailColor(item.ETAT).icon,
                              }}
                            />
                          );
                        }}
                      />
                    ) : (
                      <Button
                        className="btn-sm"
                        data-pr-tooltip="Recouvrement"
                        tooltip
                        tooltipOptions={{ position: "top" }}
                        style={{
                          width: 25,
                          height: 25,
                          backgroundColor: etatPaiementDetailColor(item.ETAT)
                            .backgroundColor,
                          color: etatPaiementDetailColor(item.ETAT).textColor,
                          border: "none",
                        }}
                        icon={(options) => {
                          return (
                            <span
                              className="mb-1"
                              dangerouslySetInnerHTML={{
                                __html: etatPaiementDetailColor(item.ETAT).icon,
                              }}
                            />
                          );
                        }}
                      />
                    );
                  }}
                />

                <Column
                  field="Statut "
                  header="Statut "
                  sortable
                  body={(item) => {
                    return item.paiem?.statut_paiement ? (
                      <Button
                        className="btn-sm"
                        data-pr-tooltip={
                          item.paiem?.statut_paiement
                            ? item.paiem?.statut_paiement.DESCRIPTION
                            : "-"
                        }
                        tooltip
                        tooltipOptions={{ position: "top" }}
                        style={{
                          width: 25,
                          height: 25,
                          backgroundColor: statutPayementColor(
                            item.paiem?.statut_paiement?.ID_STATUT_PAIEMENT
                          ).backgroundColor,
                          color: statutPayementColor(
                            item.paiem?.statut_paiement.ID_STATUT_PAIEMENT
                          ).textColor,
                          border: "none",
                        }}
                        icon={(options) => {
                          return (
                            <span
                              className="mb-1"
                              dangerouslySetInnerHTML={{
                                __html: statutPayementColor(
                                  item.paiem?.statut_paiement?.ID_STATUT_PAIEMENT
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
              </DataTable>
            )}
          </div>
          {/* <div style={{ position: "absolute", bottom: 0, right: 0 }} className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white">
                        <div className="mb-7">

                        </div>
                    </div> */}
        </div>
      </div>
      <Outlet />
    </>
  );
}
