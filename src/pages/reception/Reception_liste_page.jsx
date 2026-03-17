import { Link, Outlet, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
    setBreadCrumbItemsAction,
    setToastAction,
} from "../../store/actions/appActions";
import { Button } from "primereact/button";
import { InputText } from "primereact/inputtext";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import { Dropdown } from "primereact/dropdown";
import moment from "moment";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import fetchApi from "../../helpers/fetchApi";
import Loading from "../../components/app/Loading";
import { Image } from "primereact/image";
import { encodeId } from "../../utils/IdEncryption";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx-js-style";
import statutReceptionColor from "../../helpers/statutReceptionColor";
import MySpinner from "../../components/app/MySpinner";
import { userSelector } from "../../store/selectors/userSelector";

export default function Reception_Liste_page() {
    const [loading, setLoading] = useState(true);
    const [selectAll, setSelectAll] = useState(false);
    const user = useSelector(userSelector);
    const [selectedItems, setSelectedItems] = useState([]);
    const [encours, setencours] = useState(true);
    const [globalLoading, setGlobalLoading] = useState(true);
    const [totalRecords, setTotalRecords] = useState(0);
    const [receptions, setReceptions] = useState([]);
    const [etatStatut, setEtatStatut] = useState(null);
    const [pdfUrl, setPdfUrl] = useState(null);
    const [selectedReceptions, setSelectedReceptions] = useState([]);
    const [statutdata, setStatutdata] = useState([]);
    const [lazyState, setLazyState] = useState({
        first: 0,
        rows: 10,
        page: 1,
        sortField: "DATE_RECEPTION",
        sortOrder: -1,
        search: "",
    });

    const navigate = useNavigate();
    const dispatch = useDispatch();
    const intervalRef = useRef(null);

    const onSelectAllChange = (e) => {
        setSelectedItems(e.value);
    };

    // ✅ Charger les statuts de réception
    const fetchStatutReception = useCallback(async () => {
        try {
            const res = await fetchApi("/parametre/statutreception/fetchstatutreception");
            setStatutdata(
                res.result.data.map((statut) => ({
                    name: statut.DESCRIPTION,
                    code: statut.IDSTATUT_RECEPTION,
                }))
            );
        } catch (error) {
            console.error("Erreur lors du chargement des statuts :", error);
        }
    }, []);

    // ✅ Charger les réceptions
    const fetchReceptions = useCallback(async () => {
        try {
            setencours(true);
            const idUser =
                user?.ID_PROPRIETAIRE ??
                user?.proprietaire?.ID_PROPRIETAIRE ??
                user?.PROPRIETAIRE?.ID_PROPRIETAIRE;
            if (!idUser) {
                setReceptions([]);
                setTotalRecords(0);
                return;
            }
            let url = `/produit/reception/fetchrecption?idUser=${idUser}&`;

            for (let key in lazyState) {
                const value = lazyState[key];
                if (value !== null && value !== undefined && value !== "") {
                    url += `${key}=${encodeURIComponent(value)}&`;
                }
            }

            if (etatStatut) {
                url += `etatstatut=${etatStatut.code}&`;
            }

            const res = await fetchApi(url);
            setReceptions(res.result.data);
            setTotalRecords(res.result.totalRecords);
        } catch (error) {
            console.error("Erreur lors du chargement des réceptions :", error);
        } finally {
            setencours(false);
            setLoading(false);
            setGlobalLoading(false);
        }
    }, [lazyState, etatStatut]);

    // ✅ Démarrer le polling automatique
    const startAutoRefresh = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
        }

        // Rafraîchir toutes les 30 secondes (ajustez selon vos besoins)
        intervalRef.current = setInterval(() => {
            fetchReceptions();
        }, 30000);
    }, [fetchReceptions]);

    // ✅ Arrêter le polling automatique
    const stopAutoRefresh = useCallback(() => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    }, []);

    useEffect(() => {
        fetchReceptions();
        startAutoRefresh();

        return () => {
            stopAutoRefresh();
        };
    }, [lazyState, etatStatut]);

    useEffect(() => {
        fetchStatutReception();
    }, []);

    // ✅ Initialisation du fil d'Ariane
    useEffect(() => {
        document.title = "Réceptions";
        dispatch(
            setBreadCrumbItemsAction([
                {
                    path: "reception",
                    name: "Réception",
                },
            ])
        );
        return () => {
            dispatch(setBreadCrumbItemsAction([]));
            stopAutoRefresh();
        };
    }, []);

    const statutSelected = (statut) => {
        setEtatStatut(statut);
    };

    // ✅ HandleManualRefresh
    const handleManualRefresh = (e) => {
        e?.preventDefault();
        fetchReceptions();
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


    const exportPdf = () => {
        const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: 'a4' });

        const pageWidth = 210;
        const pageHeight = 297;
        let entete = `/images/logo.jpg`;
        let piedFact = "/images/footertwizere.png";

        // Ajouter l'en-tête
        try {
            doc.addImage(entete, "JPEG", 0, 0, 50, 40);
        } catch (error) {
            console.warn("Image d'en-tête non trouvée");
            doc.setFontSize(16);
            doc.setFont("helvetica", "bold");
            doc.text("LOGO", 25, 20);
        }

        // Ajouter le titre
        doc.setFontSize(13);
        doc.setFont("helvetica", "bold");
        doc.text(`Liste des réceptions`, 100, 33, { align: "center" });

        // Définir les colonnes basées sur la DataTable
        const columns = [
            { title: "REFERENCE", dataKey: "Reference" },
            { title: "FOURNISSEUR", dataKey: "Fournisseur" },
            { title: "MONTANT TOTAL", dataKey: "MontantTotal" },
            { title: "STATUT", dataKey: "Statut" },
            { title: "DATE RECEPTION", dataKey: "DateReception" },
            { title: "AUTEUR", dataKey: "Auteur" },
        ];

        // Fonction pour formater avec des espaces
        const formatMontant = (montant) => {
            return parseInt(montant || 0)
                .toLocaleString("fr-FR")
                .replace(/\s/g, ' ') + ' Fbu';
        };

        // Préparer les données
        const body = receptions.map((item) => [
            // Référence
            item?.REF_RECEPTION || '-',

            // Fournisseur
            item?.fournisseur?.NOM_COMPLET || '-',

            // Montant total - CORRECTION ICI
            // Utiliser replace(/\s/g, ' ') pour remplacer les espaces insécables par des espaces normaux
            parseInt(item?.MONTANT_TOTAL_ACHAT || 0)
                .toLocaleString("fr-FR")
                .replace(/\u202F/g, ' ')  // Remplace les espaces insécables
                .replace(/\s/g, ' ') + ' Fbu',

            // Statut
            item?.statutreception?.DESCRIPTION || '-',

            // Date de réception
            moment(item?.DATE_RECEPTION).format("DD/MM/YYYY"),

            // Auteur
            item?.utilisateur?.USERNAME || '-',
        ]);

        doc.autoTable({
            startY: 37,
            head: [columns.map(col => col.title)],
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
        });

        const finalY = doc.autoTable.previous.finalY || 100;
        const obsY = finalY + 10;

        // Calcul des totaux
        const totalMontant = receptions.reduce((sum, item) => sum + parseInt(item?.MONTANT_TOTAL_ACHAT || 0), 0);
        const totalReceptions = receptions.length;

        doc.setFontSize(10);
        doc.setFont("helvetica", "bold");
        doc.text(`Nombre de réceptions: ${totalReceptions}`, 10, obsY);

        // CORRECTION : Formater le montant total avec des espaces
        const totalFormatted = totalMontant
            .toLocaleString("fr-FR")
            .replace(/\u202F/g, ' ')
            .replace(/\s/g, ' ');

        doc.text(`Montant total: ${totalFormatted} Fbu`, 10, obsY + 5);

        // Signatures
        const signY = obsY + 15;
        doc.text(`Effectué par : ${user?.NOM ? user.NOM : '-'} ${user?.PRENOM ? user.PRENOM : '-'}`, 10, signY);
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

        try {
            doc.addImage(piedFact, "JPEG", 0, footerYPosition, pageWidth, footerHeight);
        } catch (error) {
            console.warn("Image de pied de page non trouvée");
        }

        return doc.output("blob");
    };
    const exportExcel = () => {
        const titre = "Liste des réceptions";

        // Préparation des données basées sur la DataTable
        const data = receptions.map((item, index) => ({
            "#": index + 1,
            "Référence": item?.REF_RECEPTION || '-',
            "Fournisseur": item?.fournisseur?.NOM_COMPLET || '-',
            "Montant Total": parseInt(item?.MONTANT_TOTAL_ACHAT || 0),
            "Statut": item?.statutreception?.DESCRIPTION || '-',
            "Date Réception": item?.DATE_RECEPTION ? moment(item.DATE_RECEPTION).format("DD/MM/YYYY") : '-',
            "Auteur": item?.utilisateur?.USERNAME || '-',
        }));

        // Création de la feuille
        const worksheet = XLSX.utils.json_to_sheet(data, { origin: 1 });

        // Fusion du titre sur toute la largeur
        const colCount = 7; // Nombre de colonnes
        worksheet["!merges"] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: colCount - 1 } }];
        XLSX.utils.sheet_add_aoa(worksheet, [[titre]], { origin: "A1" });

        // Largeur personnalisée des colonnes
        worksheet["!cols"] = [
            { wch: 5 },   // #
            { wch: 20 },  // Référence
            { wch: 25 },  // Fournisseur
            { wch: 15 },  // Montant Total
            { wch: 15 },  // Statut
            { wch: 15 },  // Date Réception
            { wch: 15 },  // Auteur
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
            // Colonne montant (D - index 3)
            const montantCell = XLSX.utils.encode_cell({ r: R, c: 3 });
            if (worksheet[montantCell]) {
                worksheet[montantCell].s = {
                    numFmt: '#,##0',
                    alignment: { horizontal: "right" }
                };
            }
        }

        // Ajouter les totaux
        const lastRow = dataRange.e.r + 2;
        const totalMontant = data.reduce((sum, item) => sum + (item["Montant Total"] || 0), 0);

        const totals = [
            { v: "TOTAUX:", s: { font: { bold: true } } },
            { v: "", s: {} },
            { v: "", s: {} },
            { v: totalMontant, s: { font: { bold: true }, numFmt: '#,##0' } },
            { v: "", s: {} },
            { v: "", s: {} },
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
        XLSX.utils.book_append_sheet(workbook, worksheet, "Réceptions");

        // Génération du fichier et téléchargement
        XLSX.writeFile(workbook, `Receptions_${moment().format("YYYYMMDD_HHmmss")}.xlsx`);
    };

    return (
        <>
            {encours && <MySpinner />}
            <div className="px-4 py-3 main_content" style={{ fontFamily: 'Poppins, sans-serif' }}>
                <div className="d-flex align-items-center justify-content-between">
                    <h1 className="text-900 font-bold mb-3">Réceptions</h1>
                    <div className="row">
                        <div className="selection-actions d-flex align-items-center ml-2 col">
                            <Button
                                icon="pi pi-refresh"
                                size="small"
                                className="mt-3s ml-3 button-mobile"
                                onClick={(e) => handleManualRefresh(e)}
                                data-pr-tooltip="Actualiser"
                                tooltip
                                tooltipOptions={{ position: 'bottom' }}
                                disabled={encours}
                            />
                        </div>
                        <div className="selection-actions d-flex align-items-center ml-2 col">
                            <Button
                                className="mt-3s ml-3 button-mobile"
                                size="small"
                                type="submit"
                                onClick={(e) => handleGenerateFacture(e)}
                                data-pr-tooltip="Genere le pdf"
                                tooltip
                                tooltipOptions={{ position: 'bottom' }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 20 20">
                                    <path fill="currentColor" d="M17.924 7.154h-.514l.027-1.89a.46.46 0 0 0-.12-.298L12.901.134A.4.4 0 0 0 12.618 0h-9.24a.8.8 0 0 0-.787.784v6.37h-.515c-.285 0-.56.118-.76.328A1.14 1.14 0 0 0 1 8.275v5.83c0 .618.482 1.12 1.076 1.12h.515v3.99A.8.8 0 0 0 3.38 20h13.278c.415 0 .78-.352.78-.784v-3.99h.487c.594 0 1.076-.503 1.076-1.122v-5.83c0-.296-.113-.582-.315-.792a1.05 1.05 0 0 0-.76-.328M3.95 1.378h6.956v4.577a.4.4 0 0 0 .11.277a.37.37 0 0 0 .267.115h4.759v.807H3.95zm0 17.244v-3.397h12.092v3.397zM12.291 1.52l.385.434l2.58 2.853l.143.173h-2.637q-.3 0-.378-.1q-.08-.098-.093-.313zM3 14.232v-6h1.918q1.09 0 1.42.09q.51.135.853.588q.343.451.343 1.168q0 .552-.198.93q-.198.375-.503.59a1.7 1.7 0 0 1-.62.285q-.428.086-1.239.086h-.779v2.263zm1.195-4.985v1.703h.654q.707 0 .945-.094a.79.79 0 0 0 .508-.762a.78.78 0 0 0-.19-.54a.82.82 0 0 0-.48-.266q-.213-.04-.86-.04zm4.04-1.015h2.184q.739 0 1.127.115q.52.155.892.552q.371.398.565.972q.195.576.194 1.418q0 .741-.182 1.277q-.223.655-.634 1.06q-.31.308-.84.48q-.395.126-1.057.126H8.235zM9.43 9.247v3.974h.892q.501 0 .723-.057q.291-.074.482-.25q.193-.176.313-.579q.121-.403.121-1.099t-.12-1.068a1.4 1.4 0 0 0-.34-.581a1.13 1.13 0 0 0-.553-.283q-.25-.057-.98-.057zm4.513 4.985v-6H18v1.015h-2.862v1.42h2.47v1.015h-2.47v2.55z" />
                                </svg>
                            </Button>
                        </div>
                        <div className="selection-actions d-flex align-items-center ml-2 col">
                            <Button
                                className="mts-3 ml-3 button-mobile"
                                size="small"
                                type="submit"
                                onClick={(e) => handleGenerateExcel(e)}
                                data-pr-tooltip="Genere l'excel"
                                tooltip
                                tooltipOptions={{ position: 'bottom' }}
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 512 512">
                                    <path fill="currentColor" d="M453.547 273.449H372.12v-40.714h81.427zm0 23.264H372.12v40.714h81.427zm0-191.934H372.12v40.713h81.427zm0 63.978H372.12v40.713h81.427zm0 191.934H372.12v40.714h81.427zm56.242 80.264c-2.326 12.098-16.867 12.388-26.58 12.796H302.326v52.345h-36.119L0 459.566V52.492L267.778 5.904h34.548v46.355h174.66c9.83.407 20.648-.291 29.197 5.583c5.991 8.608 5.41 19.543 5.817 29.43l-.233 302.791c-.29 16.925 1.57 34.2-1.978 50.892m-296.51-91.256c-16.052-32.57-32.395-64.909-48.39-97.48c15.82-31.698 31.408-63.512 46.937-95.327c-13.203.64-26.406 1.454-39.55 2.385c-9.83 23.904-21.288 47.169-28.965 71.888c-7.154-23.323-16.634-45.774-25.3-68.515c-12.796.698-25.592 1.454-38.387 2.21c13.493 29.78 27.86 59.15 40.946 89.104c-15.413 29.081-29.837 58.57-44.785 87.825c12.737.523 25.475 1.047 38.212 1.221c9.074-23.148 20.357-45.424 28.267-69.038c7.096 25.359 19.135 48.798 29.023 73.051c14.017.99 27.976 1.862 41.993 2.676M484.26 79.882H302.326v24.897h46.53v40.713h-46.53v23.265h46.53v40.713h-46.53v23.265h46.53v40.714h-46.53v23.264h46.53v40.714h-46.53v23.264h46.53v40.714h-46.53v26.897H484.26z" />
                                </svg>
                            </Button>
                        </div>
                        <div className="selection-actions d-flex align-items-center ml-3 col">
                            <Button
                                icon="pi pi-plus"
                                size="small"
                                onClick={() => navigate("/reception/add")}
                                data-pr-tooltip="Créer"
                                tooltip
                                tooltipOptions={{ position: 'bottom' }}
                            />
                        </div>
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
                        {/* 🔍 Barre de recherche et filtres */}
                        <div className="shadow my-2 bg-white p-3 rounded d-flex align-items-center justify-content-between">
                            <div className="d-flex align-items-center">
                                <div className="p-input-icon-left">
                                    <i className="pi pi-search" />
                                    <InputText
                                        type="search"
                                        placeholder="Recherche"
                                        className="p-inputtext-sm"
                                        style={{ minWidth: 300 }}
                                        onInput={(e) =>
                                            setLazyState((s) => ({ ...s, search: e.target.value }))
                                        }
                                    />
                                </div>
                                <Dropdown
                                    value={etatStatut}
                                    onChange={(e) => statutSelected(e.value)}
                                    options={statutdata}
                                    filter
                                    filterBy="name"
                                    optionLabel="name"
                                    placeholder="Statut"
                                    className="w-full md:w-15rem mx-3"
                                    showClear
                                />
                            </div>
                        </div>

                        {/* 📋 Tableau des réceptions */}
                        <div className="content">
                            <div className="shadow rounded mt-3 pr-1 bg-white">
                                <DataTable
                                    lazy
                                    size="small"
                                    value={receptions}
                                    paginator
                                    rowsPerPageOptions={[10, 25, 50, 100]}
                                    paginatorTemplate="FirstPageLink PrevPageLink PageLinks NextPageLink LastPageLink CurrentPageReport RowsPerPageDropdown"
                                    currentPageReportTemplate={`{first} - {last} sur ${totalRecords} éléments`}
                                    emptyMessage="Aucune réception trouvée"
                                    first={lazyState.first}
                                    rows={lazyState.rows}
                                    totalRecords={totalRecords}
                                    onPage={(e) => setLazyState(e)}
                                    loading={encours}
                                    onSelectAllChange={onSelectAllChange}
                                    scrollable
                                    sortField={lazyState.sortField}
                                    sortOrder={lazyState.sortOrder}
                                    onSort={(e) => setLazyState(e)}
                                    style={{ fontFamily: 'Poppins, sans-serif' }}
                                >
                                    {/* Vos colonnes existantes */}
                                    <Column
                                        field="IMAGE"
                                        header="Ref"
                                        frozen
                                        sortable
                                        body={(item) => {
                                            return (
                                                <Link
                                                    id={`Nocmnde-${item.ID_RECEPTION}`}
                                                    className="text-decoration-none d-flex round-indicator"
                                                    style={{ color: '#399af2' }}
                                                    to={`/reception/detail/${encodeId(item?.ID_RECEPTION)}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                    }}
                                                    data-pr-position="bottom"
                                                >
                                                    <span>{item.REF_RECEPTION}</span>
                                                </Link>
                                            );
                                        }}
                                    />
                                    <Column
                                        field="IMAGE"
                                        header="Auteur"
                                        frozen
                                        sortable
                                        body={(item) => {
                                            return (
                                                <Link
                                                    id={`custom-tooltip-btn_demd-${item.ID_REQUISITION}`}
                                                    className="text-decoration-none d-flex round-indicator"
                                                    style={{ color: '#399af2' }}
                                                    to={`/utilisateurs/${encodeId(item?.utilisateur?.ID_UTILISATEUR)}`}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                    }}
                                                    data-pr-position="bottom"
                                                >
                                                    {item?.utilisateur ?
                                                        <div className="d-flex round-indicator">
                                                            {item?.utilisateur?.IMAGE ? (
                                                                <Image
                                                                    src={item?.utilisateur?.IMAGE}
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
                                                                    {item?.utilisateur?.NOM?.charAt(0)}{item?.utilisateur?.PRENOM?.charAt(0)}
                                                                </div>
                                                            )}
                                                            <div className="ml-2 mt-1">
                                                                <div className="font-bold">
                                                                    {item?.utilisateur?.USERNAME}
                                                                </div>
                                                            </div>
                                                        </div>
                                                        : '-'}
                                                </Link>
                                            );
                                        }}
                                    />
                                    <Column
                                        header="Fournisseur"
                                        sortable
                                        body={(item) => item.fournisseur?.NOM_COMPLET || "-"}
                                    />
                                    <Column
                                        header="Montant Total"
                                        sortable
                                        body={(item) => (
                                            <span>
                                                {parseInt(item.MONTANT_TOTAL_ACHAT || 0).toLocaleString(
                                                    "fr-FR"
                                                )}{" "}
                                                Fbu
                                            </span>
                                        )}
                                    />
                                    <Column
                                        field="STATUT "
                                        header="Statut "
                                        sortable
                                        body={(item) => {
                                            return (
                                                item.statutreception ?
                                                    <Button className="btn-sm"
                                                        data-pr-tooltip={item.statutreception ? item.statutreception.DESCRIPTION : "-"}
                                                        tooltip tooltipOptions={{ position: 'top' }}
                                                        style={{
                                                            width: 25, height: 25, backgroundColor: statutReceptionColor(
                                                                item.statutreception.IDSTATUT_RECEPTION).backgroundColor,
                                                            color: statutReceptionColor(item.statutreception.IDSTATUT_RECEPTION
                                                            ).textColor, border: "none"
                                                        }}
                                                        icon={options => {
                                                            return <span className="mb-1"
                                                                dangerouslySetInnerHTML={{
                                                                    __html: statutReceptionColor(
                                                                        item.statutreception.IDSTATUT_RECEPTION).icon
                                                                }} />
                                                        }} />
                                                    : '-'
                                            );
                                        }}
                                    />
                                    <Column
                                        field="DATE_RECEPTION"
                                        header="Date"
                                        sortable
                                        body={(item) =>
                                            moment(item.DATE_RECEPTION).format("DD/MM/YYYY")
                                        }
                                    />
                                </DataTable>
                            </div>
                        </div>
                    </>
                )}
            </div>
            <Outlet />
        </>
    );
}