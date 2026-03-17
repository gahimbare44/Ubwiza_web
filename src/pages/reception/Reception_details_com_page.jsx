import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { useForm } from "../../hooks/useForm";
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle";
import moment from "moment";
import fetchApi from "../../helpers/fetchApi";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { FileUpload } from "primereact/fileupload";
import wait from "../../helpers/wait";
import Loading from "../../components/app/Loading";
import { useNavigate, useParams } from "react-router-dom";
import { InputMask } from "primereact/inputmask";
import { Tooltip } from 'primereact/tooltip';
import { Image } from "primereact/image";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx-js-style";
import reception from '../../../public/images/reception.png'
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { userSelector } from "../../store/selectors/userSelector";
import { decodeId } from "../../utils/IdEncryption";
import statutReceptionColor from "../../helpers/statutReceptionColor";
import STATUT_RECEPTION from "../../constants/STATUT_RECEPTION";


const initialForm = {

  QUANTITE: "",
  unitPrice: "",
  selectAccessoire: "",
  REF_RECEPTION: '',
};

export default function Reception_details_com_page() {
  const dispacth = useDispatch();
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');
  const idrls = decodeId(id)
  const { ID_RECEPTION: encodedStr } = useParams();
  const ID_RECEPTION = decodeId(encodedStr)
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const user = useSelector(userSelector)
  const [selectMedicament_stock, setSelectMedicament_stock] = useState([]);
  const [selectMedicament_stockEdit, setSelectMedicament_stockEdit] = useState([]);
  const [selectAccessoire_stock, setSelectAccessoire_stock] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [selectedItems, setSelectedItems] = useState(null);

  const [selectAll, setSelectAll] = useState(false);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [modes, setModes] = useState([])
  const [iconVisibledate, setIconVisibledate] = useState(true);
  const [iconVisibleFactureProf, setIconVisibleFactureProf] = useState(true);
  const [loading, setLoading] = useState(true);
  const [ldetails, setLdetails] = useState([])
  const [visible, setVisible] = useState(false);
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [visibleRejet, setVisibleRejet] = useState(true);
  const [iconVisible, setIconVisible] = useState(true);
  const [dropdownVisibleFourni, setDropdownVisibleFourni] = useState(false);
  const [selectAccessoire, setSelectAccessoire] = useState(null);
  const [unitPrice, setUnitPrice] = useState(null);
  const [qteDisponile, setQteDisponile] = useState(null);
  const [unitAchat, setUnitAchat] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedPrixUnitaire, setSelectedPrixUnitaire] = useState(null);
  const [selectedQuantite, setSelectedQuantite] = useState(null);
  const [selectedPrixVente, setSelectedPrixVente] = useState(null);
  const [selectedPrixVenteUnitaire, setSelectedPrixVenteUnitaire] = useState(null);

  const [pdfUrl, setPdfUrl] = useState(null);


  // APRÈS - Corrigé
  const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(
    { ...data, selectAccessoire },
    {
      selectAccessoire: { required: true, },
      QUANTITE: { required: false },
      PRIX_UNIT_ACHAT: { required: false }
    },
    {
      selectAccessoire: { required: "Le produit est obligatoire", },
      QUANTITE: { required: "La quantité est obligatoire" },
      // PRIX_UNIT_ACHAT: { required: "Le prix d'achat unitaire est obligatoire" }
    }
  );



  const [dateRec, setDateRec] = useState([]);
  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      console.log('selectAccessoire:', selectAccessoire);
      console.log('data.QUANTITE:', data.QUANTITE);
      console.log('selectedPrixUnitaire:', selectedPrixUnitaire);
      console.log('selectedPrixVenteUnitaire:', selectedPrixVenteUnitaire);
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("ID_RECEPTION", ID_RECEPTION);
        form.append("ID_PRODUIT", selectAccessoire?.code);
        form.append("QUANTITE", data.QUANTITE);
        form.append("PRIX_UNIT_ACHAT", selectedPrixUnitaire);
        form.append("PRIX_VENTE_UNITAIRE", selectedPrixVenteUnitaire);


        const res = await fetchApi(`/produit/reception/InsertMedicdetailsReception`, {
          method: "POST",
          body: form,
        });
        dispacth(
          setToastAction({
            severity: "success",
            summary: "Produit ajoutée",
            detail: "Produit  a bien été  ajoutée dans une reception ",
            life: 3000,
          })
        );
        FindListeDetailsReceptions()
        FindOneReceptions()
        // fetchAccessoires()

        setData({

          PRIX_VENTE_UNITAIRE: "",
        });

        setSelectedPrixVenteUnitaire("");
        setSelectedPrixUnitaire("");
        setSelectedProduct(null);
        setSelectedQuantite("")
        setSelectedPrixVente("")
      } else {
        console.log(getErrors());
        setErrors(getErrors());
        dispacth(
          setToastAction({
            severity: "error",
            summary: "La validation des données a échouée",
            detail: "Veuillez corriger les erreurs mentionnées pour continuer",
            life: 3000,
          })
        );
        await wait(500);
        const header = document.querySelector("header");
        const nav = document.querySelector("nav");
        const firstErrorElement = document.querySelector(".p-invalid");
        if (firstErrorElement) {
          var headerHeight = 0;
          if (header) headerHeight += header.offsetHeight;
          if (nav) headerHeight += nav.offsetHeight;
          const scrollPosition =
            firstErrorElement.getBoundingClientRect().top +
            window.scrollY -
            headerHeight;
          window.scrollTo({
            top: scrollPosition,
            behavior: "smooth",
          });
        }
      }
    } catch (error) {
      console.log(error);
      if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
        setErrors(error.result);
        dispacth(
          setToastAction({
            severity: "error",
            summary: "Erreur du système",
            detail: "Erreur du système, réessayez plus tard",
            life: 3000,
          })
        );
        await wait(500);
        const header = document.querySelector("header");
        const nav = document.querySelector("nav");
        const firstErrorElement = document.querySelector(".p-invalid");
        if (firstErrorElement) {
          var headerHeight = 0;
          if (header) headerHeight += header.offsetHeight;
          if (nav) headerHeight += nav.offsetHeight;
          const scrollPosition =
            firstErrorElement.getBoundingClientRect().top +
            window.scrollY -
            headerHeight;
          window.scrollTo({
            top: scrollPosition,
            behavior: "smooth",
          });
        }
      } else {
        dispacth(
          setToastAction({
            severity: "error",
            summary: "Erreur du système",
            detail: "Erreur du système, réessayez plus tard",
            life: 3000,
          })
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // console.log(modes);
  useEffect(() => {
    document.title = "Détail reception"
    dispacth(setBreadCrumbItemsAction([
      {
        path: 'reception',
        name: 'Liste'
      },
      {
        path: 'reception_details_page',
        name: 'Détail reception'
      },
    ]));
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);


  //liste les data listes receprions des accessoires
  const FindOneReceptions = useCallback(async () => {
    try {
      const baseurl = idrls ? `/produit/reception/FindlReceptionById/${idrls}` : `/produit/reception/FindlReceptionById/${ID_RECEPTION}`;
      var url = await fetchApi(baseurl);

      const res = url
      const cmde = res.result;
      //console.log(cmde);

      setModes(cmde);

      setData({
        REF_RECEPTION: cmde.REF_RECEPTION
      });
    } catch (error) {
      console.log(error);
    }
    finally {
      setLoading(false);
    }
  }, [idrls, ID_RECEPTION]);

  useEffect(() => {
    FindOneReceptions()
  }, [idrls, ID_RECEPTION])


  //liste les data details de receptions
  const FindListeDetailsReceptions = useCallback(async () => {
    try {
      const baseurl = idrls ? `/produit/reception/FindListedetailTreception/${idrls}` : `/produit/reception/FindListedetailTreception/${ID_RECEPTION}`;
      var url = await fetchApi(baseurl);
      const res = url
      setLdetails(res.result);
      setSelectedItems(res.result)
      setSelectAll(true)

    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    FindListeDetailsReceptions()
  }, [])



  const fetchAccessoireNew = useCallback(async () => {
    try {

      const idUser =
        user?.ID_PROPRIETAIRE ??
        user?.proprietaire?.ID_PROPRIETAIRE ??
        user?.PROPRIETAIRE?.ID_PROPRIETAIRE;
      if (!idUser) {
        setSelectAccessoire_stock([]);
        return;
      }
      const res = await fetchApi(
        "/produit/produits/fetch?idUser=" + idUser
      );
      // console.log("results", res);
      const updatedAccessoire = res.result.data.reduce((acc, Access) => {
        // eviter les redoublons ici
        const existingAccessoire = acc.find(
          (item) => item.name === Access.NOM
        );
        if (!existingAccessoire) {
          acc.push({
            name: Access.NOM,
            code: Access.ID_PRODUITS,
            price: Access.PRIX_VENTE,
            priceTVA: Access.PRIX_VENTE * 1.18,
            qteDisp: Access.STOCK_DISPONIBLE,
            priceAchat: Access.PRIX_ACHAT,
          });
        }
        return acc;
      }, []);

      setSelectAccessoire_stock(updatedAccessoire);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchAccessoireNew();
  }, []);



  const fetchAccessoireDateRec = useCallback(async () => {
    try {
      const idUser =
        user?.ID_PROPRIETAIRE ??
        user?.proprietaire?.ID_PROPRIETAIRE ??
        user?.PROPRIETAIRE?.ID_PROPRIETAIRE;
      if (!idUser) {
        setDateRec([]);
        return;
      }
      const baseurl = `/produit/produits/fetch?idUser=${idUser}&`;
      var url = baseurl;
      const res = await fetchApi(url);

      const updatedDateRec = res.result.data.map((clt) => ({
        name: `${clt?.NOM} al`,
        code: clt.ID_PRODUITS,
        price: clt.PRIX_VENTE,
        qteDisp: clt.STOCK_DISPONIBLE,
        priceAchat: clt.PRIX_ACHAT,
        datec: `${clt.accessoires?.NOM_ACCESSOIRE} du ${clt.DATE_PEREMPTION}`,
      }));

      setDateRec(updatedDateRec);
      //console.log(updatedDateRec,"DataRec")
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchAccessoireDateRec();
  }, []);

  // console.log(selectAccessoire_stock);

  // CORRIGER la fonction handleProductChange
  const handleProductChange = (e) => {
    setSelectAccessoire(e.value);

    const product = e.value
      ? selectAccessoire_stock.find((prod) => prod.code === e.value.code)
      : null;

    setSelectedPrixVenteUnitaire(product ? product.price : "");
    setSelectedPrixUnitaire(product ? product.priceAchat : "");
    setUnitAchat(product ? product.priceAchat : "");
    setQteDisponile(product ? product.qteDisp : "");
  };


  //Fonction pour supprimer la ligne de commande
  const handleDeleteItems = async (itemsIds) => {
    try {
      const form = new FormData();
      form.append("ids", JSON.stringify(itemsIds));
      const res = await fetchApi("/produit/reception/deleteItems", {
        method: "POST",
        body: form,
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Supprimé',
          detail: "La ligne du détail reception a été supprimé avec succès",
          life: 3000,
        })
      );
      FindListeDetailsReceptions()
      FindOneReceptions()
      // fetchAccessoires()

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

    }
  };

  const handleDeletePress = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Supprimer ?",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment supprimer ?
          </div>
        </div>
      ),
      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleDeleteItems(itemsIds);
      },
    });
  };

  //Validation de la commande
  const handleEnvoyerCommdes = (e, itemsIds) => {

    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Reception de la commande.",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment receptionner la commande  ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleEnvoyerCommdesItems(itemsIds);
      },
    });
  };


  // Cette fonction doit être comme dans votre autre code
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
        // Générer le PDF quand l'utilisateur clique sur "Oui"
        const blob = exportPdf();
        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
      },
    });
  };

  const exportPdf = () => {
    const pageWidth = 210;
    const pageHeight = 297;
    const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

    let enteteImage = `/images/logo.jpg`;
    let piedFactImage = "/images/footertwizere.png";

    try {
      doc.addImage(enteteImage, "JPEG", 0, 2, 50, 20);
    } catch (error) {
      console.warn("Image d'en-tête non trouvée");
      doc.setFontSize(16);
      doc.setFont("helvetica", "bold");
      doc.text("LOGO", 25, 10);
    }

    const refReception = data.REF_RECEPTION || modes?.REF_RECEPTION || "-";
    doc.setFontSize(13);
    doc.setFont("helvetica", "bold");
    doc.text(`RÉCEPTION N° : ${refReception}`, 125, 10, { align: "center" });

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text(`A. Identification du vendeur :`, 10, 25);

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    doc.setLineWidth(0.2);
    doc.setDrawColor(0);
    doc.setFillColor(250, 250, 250);
    doc.rect(8, 26, 97, 26, "FD");

    const fournisseur = modes?.fournisseur || {};
    const utilisateur = modes?.utilisateur || {};
    const statutreception = modes?.statutreception || {};

    doc.text(`Nom et prénom ou Raison social : ${fournisseur?.NOM_COMPLET || '-'}`, 10, 30);
    doc.text(`NIF : ${fournisseur?.NIF || '-'}`, 10, 35);
    doc.text(`Assujetti à la TVA: ${fournisseur?.IS_ASSIJESTI == 1 ? "Oui" : 'Non'}`, 10, 40);
    doc.text(`N° Compte : ${fournisseur?.NUMERO_COMPTE || 'Non spécifié'}`, 10, 45);
    doc.text(`Agent: ${utilisateur?.NOM || ''} ${utilisateur?.PRENOM || ''}`, 10, 50);

    const currentDate = moment().format("DD/MM/YYYY");
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    doc.text(`Date d'édition : ${currentDate}`, 10, 60);

    const columns = [
      { header: "#", dataKey: "index" },
      { header: "Produit", dataKey: "produit" },
      { header: "Quantité", dataKey: "quantite" },
      { header: "P.A.U", dataKey: "prix_achat" },
      { header: "P.V.U", dataKey: "prix_vente" },
      { header: "Prix total", dataKey: "prix_total" },
    ];

    const montantTotalAchat = parseFloat(modes?.MONTANT_TOTAL_ACHAT || 0);
    const totalQuantite = ldetails.reduce((sum, item) => sum + parseFloat(item.QUANTITE || 0), 0);
    const totalPrixAchat = ldetails.reduce((sum, item) => sum + (parseFloat(item.PRIX_UNIT_ACHAT || 0) * parseFloat(item.QUANTITE || 0)), 0);
    const totalPrixVente = ldetails.reduce((sum, item) => sum + (parseFloat(item.PRIX_VENTE_UNITAIRE || 0) * parseFloat(item.QUANTITE || 0)), 0);
    const margePotentielle = totalPrixVente - totalPrixAchat;

    const rows = [
      ...ldetails.map((item, index) => ({
        index: index + 1,
        produit: item?.produit?.NOM || item?.detailscommandes?.accessoiresrequis?.stockaccessoires?.accessoires?.NOM_ACCESSOIRE || '-',
        quantite: `${parseFloat(item.QUANTITE || 0).toLocaleString('fr-FR').replace(/\s/g, ' ')} ${item?.produit?.uniteMesure?.SYMBOLE || item?.produit?.CONDITIONNEMENT || ''}`,
        prix_achat: `${parseFloat(item.PRIX_UNIT_ACHAT || 0).toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu`,
        prix_vente: `${parseFloat(item.PRIX_VENTE_UNITAIRE || 0).toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu`,
        prix_total: `${(parseFloat(item.QUANTITE || 0) * parseFloat(item.PRIX_UNIT_ACHAT || 0)).toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu`,
      })),

      {
        index: "", produit: "", quantite: "", prix_achat: "", prix_vente: "", prix_total: ""
      },

      {
        index: "", produit: "QUANTITÉ TOTALE", quantite: "", prix_achat: "", prix_vente: "",
        prix_total: `${totalQuantite.toLocaleString('fr-FR').replace(/\s/g, ' ')}`
      },
      {
        index: "", produit: "PRIX ACHAT TOTAL (PAT)", quantite: "", prix_achat: "", prix_vente: "",
        prix_total: `${totalPrixAchat.toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu`
      },
      {
        index: "", produit: "PRIX VENTE TOTAL (PVT)", quantite: "", prix_achat: "", prix_vente: "",
        prix_total: `${totalPrixVente.toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu`
      },
      {
        index: "", produit: "MARGE POTENTIELLE", quantite: "", prix_achat: "", prix_vente: "",
        prix_total: `${margePotentielle.toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu`
      },
      {
        index: "", produit: "MONTANT TOTAL", quantite: "", prix_achat: "", prix_vente: "",
        prix_total: `${montantTotalAchat.toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu`
      }
    ];

    doc.autoTable({
      startY: 70,
      head: [columns.map(col => col.header)],
      body: rows,
      columns: columns,
      margin: { top: 3, left: 10, right: 10 },
      styles: {
        fontSize: 8,
        cellPadding: 1,
        overflow: "linebreak",
        halign: "left",
        valign: "middle",
        lineWidth: 0.1,
        lineColor: [0, 0, 0],
      },
      columnStyles: {
        index: { cellWidth: 10, halign: "center" },
        produit: { cellWidth: 55 },
        quantite: { cellWidth: 25, halign: "center" },
        prix_achat: { cellWidth: 25, halign: "right" },
        prix_vente: { cellWidth: 25, halign: "right" },
        prix_total: { cellWidth: 55, }
      },
    });

    const finalY = doc.autoTable.previous.finalY || 100;
    const signY = finalY + 10;

    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Effectué par  : ${user?.NOM || '-'} ${user?.PRENOM || '-'}`, 10, signY);
    doc.text(`Vu par  : _________________________________________`, 10, signY + 10);

    const footerHeight = 20;
    const footerYPosition = pageHeight - footerHeight;
    if (finalY + 30 > footerYPosition) {
      doc.addPage();
    }

    try {
      doc.addImage(piedFactImage, "JPEG", 0, footerYPosition, pageWidth, footerHeight);
    } catch (error) {
      console.warn("Image de pied de page non trouvée");
    }

    return doc.output("blob");
  };


  const handleEnvoyerCommdesItems = async (id) => {
    try {
      const res = await fetchApi(`/produit/reception/receptionnerStock/${id}`, {
        method: "get",
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Commande receptionner.',
          detail: "La commande a bien a été receptionne avec succès.",
          life: 3000,
        })
      );
      FindOneReceptions()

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
    }
  };


  const toggleDropdown = () => {
    setDropdownVisible(!dropdownVisible);
    setVisibleRejet(!visibleRejet);
  };

  const toggleDropdownFourni = () => {
    setDropdownVisibleFourni(!dropdownVisibleFourni);
    setIconVisible(false);
  };
  const annuler = () => {
    setDropdownVisibleFourni(false);
    setIconVisible(true);
  };



  // Liste déroulante des fournisseurs
  const fetchFournisseurs = useCallback(async () => {
    try {
      const res = await fetchApi("/produit/fournisseurs/fetchfourni?rows=1000000&");
      const updatedFournisseurs = res.result.data.map((catg) => ({
        name: catg.NOM_COMPLET,
        code: catg.ID_FOURNISSEUR,
      }));
      setFournisseurs(updatedFournisseurs);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchFournisseurs();
  }, []);


  // fonction pour l'annulation de la commande
  const handleAnnuler = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Annuler la récéption",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment annuler la récéption ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleAnnulerItems(itemsIds);
      },
    });
  };



  const handleAnnulerItems = async (id) => {
    try {
      const res = await fetchApi(`/produit/reception/AnnulationReception/${id}`, {
        method: "get",
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Annuler la récéption',
          detail: "L'annulation de la récéption a bien été fait succès",
          life: 3000,
        })
      );
      FindOneReceptions()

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
    }
  };


  //fonction pour mettre a jour l'une des liste commandes 
  const saveModifiedDataToDatabase = async (modifiedData) => {
    const form = new FormData();
    form.append("dataliste", JSON.stringify(modifiedData));
    const url = `/produit/reception/EditListeDetailsReception/${modifiedData.ID_DETAIL_RECEPTION}`;
    try {
      const res = await fetchApi(url, {
        method: "PUT",
        body: form,
      });
      FindListeDetailsReceptions()
      FindOneReceptions()
      // fetchAccessoires()

    } catch (error) {
      console.error(error);
    }
  };

  const onRowEditComplete = (e) => {
    const { newData } = e;
    //  console.log('ehehhe',e);

    if (!newData || typeof newData !== "object") {
      console.error("newData is undefined or not an object");
      return;
    }

    const modifiedData = {
      ID_DETAIL_RECEPTION: newData.ID_DETAIL_RECEPTION,
      ID_PRODUIT: newData.ID_PRODUIT,
      QUANTITE: newData.QUANTITE,
      PRIX_UNIT_ACHAT: newData.PRIX_UNIT_ACHAT,
      PRIX_VENTE_UNITAIRE: newData.PRIX_VENTE_UNITAIRE,
    };

    // Update selectedItems and ldetails arrays
    const newSelectedItems = selectedItems.map((c) => {
      if (c.ID_DETAIL_RECEPTION === newData.ID_DETAIL_RECEPTION) {
        return {
          ...c,
          ID_PRODUIT: newData.ID_PRODUIT,
          PRIX_UNIT_ACHAT: newData.PRIX_UNIT_ACHAT,
          PRIX_VENTE_UNITAIRE: newData.PRIX_VENTE_UNITAIRE,
          QUANTITE: newData.QUANTITE,
        };
      }
      return c;
    });

    const newLdetails = ldetails.map((c) => {
      if (c.ID_DETAIL_RECEPTION === newData.ID_DETAIL_RECEPTION) {
        return {
          ...c,
          ID_PRODUIT: newData.ID_PRODUIT,
          PRIX_UNIT_ACHAT: newData.PRIX_UNIT_ACHAT,
          PRIX_VENTE_UNITAIRE: newData.PRIX_VENTE_UNITAIRE,
          QUANTITE: newData.QUANTITE,
        };
      }
      return c;
    });

    setSelectedItems(newSelectedItems);
    setLdetails(newLdetails);
    saveModifiedDataToDatabase(modifiedData);
  };
  const handleProductListChange = (options) => (e) => {
    const value = e.value; // Valeur sélectionnée du Dropdown
    setSelectAccessoire(value);

    // Trouver le produit sélectionné dans selectAccessoire_stock
    const selectedProduct = selectAccessoire_stock.find(
      (product) => product.code === value
    );

    // Mettre à jour l'ID_PRODUIT
    options.rowData.ID_PRODUIT = value;

    if (selectedProduct) {
      // Mettre à jour les prix dans les données de la ligne
      options.rowData.PRIX_VENTE_UNITAIRE = selectedProduct.price;
      options.rowData.PRIX_UNIT_ACHAT = selectedProduct.priceAchat;

      // Appeler editorCallback avec la nouvelle valeur
      options.editorCallback(value);
    }
  };

  const onRowEditInit = (options) => (e) => {
    const { rowData } = e;
    // Initialiser les valeurs si nécessaire
    setSelectedProduct(rowData);
    setSelectedPrixUnitaire(options.rowData?.PRIX_UNIT_ACHAT);
    setSelectedPrixVenteUnitaire(options.rowData?.PRIX_VENTE_UNITAIRE);
  };

  const categoriesEditor = (options) => {
    // console.log(options);

    const isSelected = selectedItems
      ? selectedItems.find(
        (c) => c.ID_DETAIL_RECEPTION === options.rowData.ID_DETAIL_RECEPTION
      )
      : false;
    if (!isSelected) {
      return <span>-</span>;
    } else {
      return (
        <div className="d-flex align-items-center">

          <>
            <Dropdown
              value={options.rowData.ID_PRODUIT}
              options={selectAccessoire_stock}
              onChange={handleProductListChange(options)}
              optionLabel="name"
              optionValue="code"
              placeholder="Sélectionner une catégorie"
              className="w-100"
            />
          </>

        </div>
      );
    }
  };

  const priceEditor = (options) => {
    const isSelected = selectedItems
      ? selectedItems.find(
        (c) => c.ID_DETAIL_RECEPTION == options.rowData.ID_DETAIL_RECEPTION
      )
      : false;

    if (!isSelected) {
      return <span>-</span>;
    }

    return (
      <div className="d-flex align-items-center">
        <InputText
          value={options.rowData.PRIX_UNIT_ACHAT}
          onChange={(e) => {
            const value = e.target.value;
            options.rowData.PRIX_UNIT_ACHAT = value;
            options.editorCallback(value);
          }}
          className="w-100"
        />
      </div>
    );
  };
  const priceVenteEditor = (options) => {
    const isSelected = selectedItems
      ? selectedItems.find(
        (c) => c.ID_DETAIL_RECEPTION == options.rowData.ID_DETAIL_RECEPTION
      )
      : false;

    if (!isSelected) {
      return <span>-</span>;
    }

    return (
      <div className="d-flex align-items-center">
        <InputText
          value={options.rowData.PRIX_VENTE_UNITAIRE}
          onChange={(e) => {
            const value = e.target.value;
            options.rowData.PRIX_VENTE_UNITAIRE = value;
            options.editorCallback(value);
          }}
          className="w-100"
        />
      </div>
    );
  };


  const textEditor = (options) => {
    //console.log(options.rowData.ID_LIST_BON_COMAND_APROV);
    const isSelected = selectedItems
      ? selectedItems.find(
        (c) => c.ID_DETAIL_VENTE === options.rowData.ID_DETAIL_VENTE
      )
      : false;

    if (!isSelected) {
      return <span>-</span>;
    } else {
      return (
        <div className="d-flex align-items-center">

          <>
            <InputText
              type="text"
              value={options.rowData.QUANTITE}
              onChange={(e) => {
                const value = e.target.value;
                options.rowData.QUANTITE = value;
                options.editorCallback(value);
              }}
              className="w-100"
            />
          </>

        </div>
      );
    }
  };


  const onSelectionChange = (event) => {
    const value = event.value;
    setSelectedItems(value);
    setSelectAll(ldetails ? value.length === ldetails.length : false);
  };


  const onSelectAllChange = (event) => {
    const selectAll = event.checked;
    if (selectAll) {
      setSelectAll(true);
      setSelectedItems(ldetails);
    } else {
      setSelectAll(false);
      setSelectedItems([]);
    }
  };



  const invalidClass = (name) => (hasError(name) ? "is-invalid" : "");

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center h-100 w-100" id="loadingmobile">
        <div className="spinner-border" role="status" />
      </div>
    );
  }

  return (
    <>
      {/* <ConfirmDialog />  */}

      {/* Cette partie doit déjà être présente dans votre return */}
      {isSubmitting ? <Loading /> : null}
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
        <div className="px-4 py-3 main_content bg-white has_footer">
          <div className="row">
            <div className="d-flex align-items-center justify-content-between w-100">
              <div className="row">
                <div className="d-flex align-items-center justify-content-between ">
                  <div className="card  is-mobile d-flex round-indicator hide-on-mobile " style={{ padding: 0 }} >
                    <Image
                      src={reception}
                      alt="Image"
                      imageClassName="rounded-4 object-fit-cover hide-on-mobile"
                      imageStyle={{ width: "150px", height: "150px" }}

                    />
                  </div>


                  <div className=" ml-2 mb-5 " id="no-margin-left">
                    <div className="row ">
                      <div className="d-flex ">
                        <label className="label mb-1 ">Réf.Réc</label>
                        <div className=""></div>
                        <span className="font-bold px-6">
                          :{modes?.REF_RECEPTION ? modes?.REF_RECEPTION : "-"}
                        </span>
                      </div>
                    </div>

                    <div className="row">
                      <div className="d-flex ">
                        <label className="label mb-1">Fournisseur </label>
                        <div className=""> </div>
                        <span className="font-bold px-2 ml-2">
                          :{" "}
                          {modes?.fournisseur?.NOM_COMPLET
                            ? modes?.fournisseur?.NOM_COMPLET
                            : "-"}
                        </span>
                      </div>
                    </div>
                  </div>

                </div>

              </div>

              <Button
                // className="p-button-text mr-2 p-button-rounded p-button-outlined  button-mobile"
                className=" mt-3 ml-3 button-mobile  px-2 py-1 "
                label="Retour"
                size="small"
                onClick={() => {
                  navigate("/reception");
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-code" viewBox="0 0 16 16">
                  <path d="M5.854 4.854a.5.5 0 1 0-.708-.708l-3.5 3.5a.5.5 0 0 0 0 .708l3.5 3.5a.5.5 0 0 0 .708-.708L2.707 8zm4.292 0a.5.5 0 0 1 .708-.708l3.5 3.5a.5.5 0 0 1 0 .708l-3.5 3.5a.5.5 0 0 1-.708-.708L13.293 8z" />
                </svg>
              </Button>
            </div>
          </div>



          <div className="row">
            <div className="d-flex align-items-center justify-content-between w-100">
              <div> </div>
              {modes?.statutreception ?
                <div
                  className="d-flex align-items-center py-1 px-2 rounded  text-center w-max"
                  style={{
                    backgroundColor: statutReceptionColor(
                      modes.statutreception?.IDSTATUT_RECEPTION
                    ).backgroundColor,
                    color: statutReceptionColor(
                      modes.statutreception?.IDSTATUT_RECEPTION
                    ).textColor,
                  }}
                >
                  <span
                    className="mb-1"
                    dangerouslySetInnerHTML={{
                      __html: statutReceptionColor(
                        modes.statutreception?.IDSTATUT_RECEPTION
                      ).icon,
                    }}
                  />
                  <span className="ml-1" style={{ fontSize: 13 }}>
                    {modes.statutreception
                      ? modes.statutreception.DESCRIPTION
                      : "-"}
                  </span>
                </div>
                : '-'
              }
            </div>
          </div>


          <div className="row ">

            <div className="column w-50 mt-3">
              <div className="form-group col-sm">
                <div className="row">
                  <div className="col-md-3">
                    <label className="label mb-1"> Agent  </label>
                  </div>
                  <div className="col-sm d-flex align-items-center">:<span className="font-bold">{modes?.utilisateur?.NOM}&nbsp;{modes?.utilisateur?.PRENOM}</span> </div>



                </div>
              </div>
              <hr className="mt-1" />


            </div>

            <div className="column w-50 mt-3 ">
              <div className="form-group col-sm">
                <div className="row">
                  <div className="col-md-4">
                    <label className="label mb-1"> Montant Total </label>
                  </div>
                  <div className="col-sm">: <span className="font-bold">
                    {modes?.MONTANT_TOTAL_ACHAT ? parseInt(modes?.MONTANT_TOTAL_ACHAT).toLocaleString('fr-FR') : 0} Fbu
                  </span> </div>
                </div>
              </div>
              <hr className="mt-1" />

              <div className="form-group col-sm">
                <div className="row">
                  <div className="col-md-4">
                    <label className="label mb-1"> Date </label>
                  </div>
                  <div className="col-sm">:
                    {iconVisibledate && (
                      <>
                        <span className="font-bold"> {moment(modes?.DATE_RECEPTION).format("DD/MM/YYYY ")}</span>
                      </>
                    )}

                  </div>

                </div>
              </div>
              <hr className="mt-1" />
            </div>

          </div>





          <div className=" rounded my-2 pr-1 bg-white">
            <h6>Détails du récéption</h6>
            <>


              <DataTable
                value={ldetails}
                editMode="row"
                size="small"
                dataKey="ID_DETAIL_VENTE"
                onRowEditComplete={onRowEditComplete}
                onRowEditInit={onRowEditInit}
                selection={selectedItems}
                onSelectionChange={onSelectionChange}

                selectAll={selectAll}
                style={{ padding: 2, paddingRight: 0 }}
                onSelectAllChange={onSelectAllChange}
                emptyMessage="Aucun élément trouvé"
                resizableColumns
              >
                <Column
                  field=""
                  header="#"
                  headerStyle={{ fontSize: 14 }}
                  body={(rowData, rowIndex) => {
                    const index = ldetails.indexOf(rowData) + 1;
                    return <span>{index}</span>;
                  }}
                />

                <Column
                  field="PRODUITS"
                  header="Produits"
                  editor={(options) => categoriesEditor(options)}
                  headerStyle={{ fontSize: 14 }}
                  body={(item) => (
                    <span>{item.
                      produit
                      .NOM}</span>
                  )}
                />

                <Column
                  field="QUANTITE"
                  header="Quantité"
                  editor={(options) => textEditor(options)}
                  headerStyle={{ fontSize: 14 }}
                  body={(item) => {
                    return item.QUANTITE !== 0 ? (
                      <span>
                        {item?.QUANTITE
                          ? parseFloat(item?.QUANTITE).toLocaleString("fr")
                          : 0}{" "}
                        {item.produit?.uniteMesure?.SYMBOLE || ""}
                      </span>
                    ) : (
                      "-"
                    );
                  }}
                />
                <Column
                  field="PRIX_VENTE_UNITAIRE"
                  header="P.V.U"
                  editor={(options) => priceVenteEditor(options)}
                  headerStyle={{ fontSize: 14 }}
                  body={(item) => {
                    return item.PRIX_VENTE_UNITAIRE !== 0 ? (
                      <span>
                        {item?.PRIX_VENTE_UNITAIRE
                          ? parseFloat(item.PRIX_VENTE_UNITAIRE).toLocaleString("fr")
                          : 0}{" "}
                        Fbu
                      </span>
                    ) : (
                      "-"
                    );
                  }}
                />
                <Column
                  field="PRIX_UNIT_ACHAT"
                  header="T.A.U"
                  editor={(options) => priceEditor(options)}
                  headerStyle={{ fontSize: 14 }}
                  body={(item) => {
                    return item.PRIX_UNIT_ACHAT !== 0 ? (
                      <span>
                        {item?.PRIX_UNIT_ACHAT
                          ? parseFloat(item.PRIX_UNIT_ACHAT).toLocaleString("fr")
                          : 0}{" "}
                        Fbu
                      </span>
                    ) : (
                      "-"
                    );
                  }}
                />


                <Column
                  field="MONTANT_MINUTE"
                  header="Prix total"
                  body={(item) => {
                    return (
                      <span>
                        {item?.QUANTITE && item?.PRIX_UNIT_ACHAT
                          ? (parseFloat(item.QUANTITE) * parseFloat(item.PRIX_UNIT_ACHAT)).toLocaleString("fr")
                          : ""} Fbu
                      </span>
                    )
                  }

                  }
                />
                {modes.statutreception &&
                  modes.statutreception?.IDSTATUT_RECEPTION ===
                  STATUT_RECEPTION.EN_BROUILLON ? (
                  <Column
                    header="Actions"
                    rowEditor
                    headerStyle={{ width: "1%", minWidth: "8rem" }}
                    bodyStyle={{ textAlign: "center" }}
                    body={(rowData, options) => (
                      <>
                        {options.rowEditor?.editing ? (
                          <>
                            <Button
                              style={{
                                backgroundColor: "transparent",
                                border: "none",
                                padding: 5,
                              }}
                              onClick={(e) =>
                                options.rowEditor?.onSaveClick &&
                                options.rowEditor?.onSaveClick(e)
                              }
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                fill="black"
                                class="bi bi-floppy"
                                viewBox="0 0 16 16"
                              >
                                <path d="M11 2H9v3h2z" />
                                <path d="M1.5 0h11.586a1.5 1.5 0 0 1 1.06.44l1.415 1.414A1.5 1.5 0 0 1 16 2.914V14.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 0 14.5v-13A1.5 1.5 0 0 1 1.5 0M1 1.5v13a.5.5 0 0 0 .5.5H2v-4.5A1.5 1.5 0 0 1 3.5 9h9a1.5 1.5 0 0 1 1.5 1.5V15h.5a.5.5 0 0 0 .5-.5V2.914a.5.5 0 0 0-.146-.353l-1.415-1.415A.5.5 0 0 0 13.086 1H13v4.5A1.5 1.5 0 0 1 11.5 7h-7A1.5 1.5 0 0 1 3 5.5V1H1.5a.5.5 0 0 0-.5.5m3 4a.5.5 0 0 0 .5.5h7a.5.5 0 0 0 .5-.5V1H4zM3 15h10v-4.5a.5.5 0 0 0-.5-.5h-9a.5.5 0 0 0-.5.5z" />
                              </svg>
                            </Button>

                            <Button
                              style={{
                                backgroundColor: "transparent",
                                border: "none",
                                padding: 5,
                              }}
                              onClick={(e) =>
                                options.rowEditor?.onCancelClick &&
                                options.rowEditor?.onCancelClick(e)
                              }
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                fill="red"
                                class="bi bi-x-lg"
                                viewBox="0 0 16 16"
                              >
                                <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
                              </svg>
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              style={{
                                backgroundColor: "transparent",
                                border: "none",
                                padding: 5,
                              }}
                              onClick={(e) =>
                                options.rowEditor?.onInitClick &&
                                options.rowEditor?.onInitClick(e)
                              }
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                fill="black"
                                class="bi bi-pen"
                                viewBox="0 0 16 16"
                              >
                                <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z" />
                              </svg>
                            </Button>

                            <Button
                              style={{
                                backgroundColor: "transparent",
                                border: "none",
                                padding: 5,
                              }}
                              onClick={(e) =>
                                handleDeletePress(e, [rowData.ID_DETAIL_RECEPTION])
                              }
                            >
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="16"
                                height="16"
                                fill="red"
                                class="bi bi-trash3"
                                viewBox="0 0 16 16 "
                              >
                                <path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5M11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1zm1.958 1-.846 10.58a1 1 0 0 1-.997.92h-6.23a1 1 0 0 1-.997-.92L3.042 3.5zm-7.487 1a.5.5 0 0 1 .528.47l.5 8.5a.5.5 0 0 1-.998.06L5 5.03a.5.5 0 0 1 .47-.53Zm5.058 0a.5.5 0 0 1 .47.53l-.5 8.5a.5.5 0 1 1-.998-.06l.5-8.5a.5.5 0 0 1 .528-.47M8 4.5a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-1 0V5a.5.5 0 0 1 .5-.5" />
                              </svg>
                            </Button>
                          </>
                        )}
                      </>
                    )}
                  />
                ) : null}
              </DataTable>
            </>

          </div>



          <form className="form w-100 mt-5 mb-5" onSubmit={handleSubmit}>
            {modes.IDSTATUT_RECEPTION == STATUT_RECEPTION.EN_BROUILLON ?
              (
                <>
                  <h6>Formulaire de détail de récéption</h6>
                  <div className="form-group mt-5 ">
                    <div className="row ">
                      <div className="col-sm col-sm " style={{ display: "none" }}>
                        <label htmlFor="REF_RECEPTION" className="label mb-0">
                          Référence
                        </label>
                        <InputText
                          type="text"
                          placeholder="Ecrire la numero commande"
                          id="REF_RECEPTION"
                          name="REF_RECEPTION"
                          value={data.REF_RECEPTION}
                          onChange={handleChange}
                          onBlur={checkFieldData}
                          className={`w-100 ${hasError("REF_RECEPTION") ? "p-invalid" : ""}`}
                          readOnly
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                          {hasError("REF_RECEPTION") ? getError("REF_RECEPTION") : ""}
                        </div>
                      </div>

                      <div className="col-sm  mb-3 " id="">
                        <label htmlFor="selectAccessoire" className="label mb-0">
                          Produit
                        </label>
                        <Dropdown
                          value={selectAccessoire}
                          options={selectAccessoire_stock}
                          onChange={handleProductChange}
                          optionLabel="name"
                          id="selectAccessoire"
                          filter
                          filterBy="name"
                          placeholder="Sélectionner le produit"
                          emptyFilterMessage="Aucun élément trouvé"
                          emptyMessage="Aucun élément trouvé"
                          name="selectAccessoire"
                          onHide={() => {
                            checkFieldData({
                              target: { name: "selectAccessoire" },
                            });
                          }}
                          className={`w-100 ${hasError("selectAccessoire") ? "p-invalid" : ""
                            }`}
                          showClear
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                          {hasError("selectAccessoire") ? getError("selectAccessoire") : ""}
                        </div>
                      </div>


                      <div className="col-sm">
                        <label htmlFor="QUANTITE" className="label mb-0">
                          Quantité
                        </label>
                        <InputText
                          type="text"
                          placeholder="Ecrire la quantite"
                          id="QUANTITE"
                          name="QUANTITE"
                          value={data.QUANTITE}
                          onChange={handleChange}
                          onBlur={() => checkFieldData({ target: { name: "QUANTITE" } })}
                          className={`w-100 ${hasError("QUANTITE") ? "p-invalid" : ""}`}
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                          {hasError("QUANTITE") ? getError("QUANTITE") : ""}
                        </div>
                      </div>
                      <div className="row ">



                        <div className="col-sm">
                          <label htmlFor="PRIX_UNIT_ACHAT" className="label mb-0">
                            Prix unitaire
                          </label>
                          <InputText
                            type="text"
                            placeholder="Ecrire la prix unitaire"
                            id="selectAccessoire"
                            name="selectAccessoire"
                            value={selectedPrixVenteUnitaire}
                            onChange={handleChange}
                            onBlur={checkFieldData}
                            className={`w-100 ${hasError("selectAccessoire") ? "p-invalid" : ""
                              }`}
                          />
                          <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                            {hasError("unitPrice") ? getError("unitPrice") : ""}
                          </div>
                        </div>
                        <div className=" col-sm">
                          <label className="label mb-2"></label>
                          <Button
                            label="Ajouter"
                            type="submit"
                            className="w-100  d-flex justify-content-center "
                            size="small"
                            disabled={isSubmitting}

                          />

                        </div>
                      </div>


                    </div>
                  </div>

                </>

              ) : null}



          </form >



          {/* ... le reste du code ... */}

          <div style={{ position: "absolute", bottom: 0, right: 0 }} className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white">
            {/* BOUTONS POUR STATUT EN_BROUILLON */}
            {modes.IDSTATUT_RECEPTION === STATUT_RECEPTION.EN_BROUILLON
              ?
              (<>
                {ldetails.length > 0 ? (
                  <Button
                    className=" mt-3 ml-3 button-mobile "
                    size="small"
                    onClick={(e) => {
                      handleEnvoyerCommdes(e, ID_RECEPTION ? ID_RECEPTION : idrls)
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-send" viewBox="0 0 16 16">
                      <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
                    </svg>
                    <span className="ml-1" style={{ fontWeight: 'bold' }}>Envoyer</span>
                  </Button>
                ) : (
                  <Button
                    className=" mt-3 ml-3 button-mobile "
                    size="small"
                    disabled
                    onClick={(e) => {
                      handleEnvoyerCommdes(e, ID_RECEPTION ? ID_RECEPTION : idrls)
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-send" viewBox="0 0 16 16">
                      <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
                    </svg>
                    <span className="ml-1" style={{ fontWeight: 'bold' }}>Envoyer</span>
                  </Button>
                )}

                <Button
                  className=" mt-3 ml-3 button-mobile "
                  size="small"
                  onClick={(e) => {
                    handleAnnuler(e, ID_RECEPTION ? ID_RECEPTION : idrls)
                  }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-x-circle" viewBox="0 0 16 16">
                    <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                    <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                  </svg>
                  <span className="ml-1" style={{ fontWeight: 'bold' }}>Annuler</span>
                </Button>
              </>) :
              null}

            {/* BOUTON PDF POUR STATUT RECEPTION_COMPLETE OU RECEPTION_PARTIELLE */}
            {(modes.IDSTATUT_RECEPTION === STATUT_RECEPTION.RECEPTION_COMPLETE ||
              modes.IDSTATUT_RECEPTION === STATUT_RECEPTION.RECEPTION_PARTIELLE)
              ?
              (<>
                <Button
                  className="mt-3 ml-3 button-mobile"
                  size="small"
                  onClick={(e) => handleGenerateFacture(e)}
                // data-pr-tooltip="Générer le PDF"
                // tooltip
                // tooltipOptions={{ position: 'top' }}
                >
                  {/* Icône PDF */}
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 20 20"
                    style={{ marginRight: '8px' }}
                  >
                    <path fill="currentColor" d="M17.924 7.154h-.514l.027-1.89a.46.46 0 0 0-.12-.298L12.901.134A.4.4 0 0 0 12.618 0h-9.24a.8.8 0 0 0-.787.784v6.37h-.515c-.285 0-.56.118-.76.328A1.14 1.14 0 0 0 1 8.275v5.83c0 .618.482 1.12 1.076 1.12h.515v3.99A.8.8 0 0 0 3.38 20h13.278c.415 0 .78-.352.78-.784v-3.99h.487c.594 0 1.076-.503 1.076-1.122v-5.83c0-.296-.113-.582-.315-.792a1.05 1.05 0 0 0-.76-.328M3.95 1.378h6.956v4.577a.4.4 0 0 0 .11.277a.37.37 0 0 0 .267.115h4.759v.807H3.95zm0 17.244v-3.397h12.092v3.397zM12.291 1.52l.385.434l2.58 2.853l.143.173h-2.637q-.3 0-.378-.1q-.08-.098-.093-.313zM3 14.232v-6h1.918q1.09 0 1.42.09q.51.135.853.588q.343.451.343 1.168q0 .552-.198.93q-.198.375-.503.59a1.7 1.7 0 0 1-.62.285q-.428.086-1.239.086h-.779v2.263zm1.195-4.985v1.703h.654q.707 0 .945-.094a.79.79 0 0 0 .508-.762a.78.78 0 0 0-.19-.54a.82.82 0 0 0-.48-.266q-.213-.04-.86-.04zm4.04-1.015h2.184q.739 0 1.127.115q.52.155.892.552q.371.398.565.972q.195.576.194 1.418q0 .741-.182 1.277q-.223.655-.634 1.06q-.31.308-.84.48q-.395.126-1.057.126H8.235zM9.43 9.247v3.974h.892q.501 0 .723-.057q.291-.074.482-.25q.193-.176.313-.579q.121-.403.121-1.099t-.12-1.068a1.4 1.4 0 0 0-.34-.581a1.13 1.13 0 0 0-.553-.283q-.25-.057-.98-.057zm4.513 4.985v-6H18v1.015h-2.862v1.42h2.47v1.015h-2.47v2.55z" />
                  </svg>

                  {/* Texte "Générer le PDF" */}
                  <span style={{ fontWeight: 'bold' }}>Générer le PDF</span>
                </Button>
              </>) :
              null}
          </div>


          {/* <div style={{ position: "absolute", bottom: 0, right: 0 }} className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white">
          {modes.IDSTATUT_RECEPTION === STATUT_RECEPTION.EN_BROUILLON
            ?
            (<>
              {ldetails.length > 0 ? (
                <Button
                  className=" mt-3 ml-3 button-mobile "
                  size="small"
                  onClick={(e) => {
                    handleEnvoyerCommdes(e, ID_RECEPTION ? ID_RECEPTION : idrls)
                  }}

                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-send" viewBox="0 0 16 16">
                    <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
                  </svg>
                  <span className="ml-1" style={{ fontWeight: 'bold' }}>Envoyer</span>
                </Button>
              ) : (
                <Button
                  className=" mt-3 ml-3 button-mobile "
                  size="small"
                  disabled
                  onClick={(e) => {
                    handleEnvoyerCommdes(e, ID_RECEPTION ? ID_RECEPTION : idrls)
                  }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-send" viewBox="0 0 16 16">
                    <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
                  </svg>
                  <span className="ml-1" style={{ fontWeight: 'bold' }}>Envoyer</span>
                </Button>
              )}


              <Button
                className=" mt-3 ml-3 button-mobile "
                size="small"
                onClick={(e) => {
                  handleAnnuler(e, ID_RECEPTION ? ID_RECEPTION : idrls)
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-x-circle" viewBox="0 0 16 16">
                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                  <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                </svg>
                <span className="ml-1" style={{ fontWeight: 'bold' }}>Annuler</span>
              </Button>

            </>) :
            (<>
              <div className="" style={{ marginTop: '55px' }}></div>
            </>
            )}

        </div> */}
        </div >
      )}
    </>
  );
}