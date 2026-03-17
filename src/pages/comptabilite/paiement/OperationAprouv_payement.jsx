import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { setBreadCrumbItemsAction, setToastAction } from "../../../store/actions/appActions";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { useForm } from "../../../hooks/useForm";
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle";
import fetchApi from "../../../helpers/fetchApi";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { FileUpload } from "primereact/fileupload";
import wait from "../../../helpers/wait";
import Loading from "../../../components/app/Loading";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Image } from "primereact/image";
import paiement from '../../../../public/images/payement2.png'
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import statutPayementColor from "../../../helpers/statutPayementColor";
import { InputTextarea } from "primereact/inputtextarea";
// import piedFact from "../../../../public/images/footer.jpg";
// import entete from "../../../../public/images/logoExode.png";
// import '../../../styles/app/commande.css'
import STATUT_PAYEMENT from "../../../constants/STATUT_PAYEMENT";
import STATUT_VENTE from "../../../constants/STATUT_VENTE";
import { DataTable } from "primereact/datatable";
import { Column } from "primereact/column";
import moment from "moment/moment";
import { decodeId, encodeId } from "../../../utils/IdEncryption";
import { jsPDF } from "jspdf";
import "jspdf-autotable";


const modePaiementOptions = [
  { code: 1, name: 'Espèce' },
  { code: 2, name: 'Bancaire' },
  { code: 3, name: 'Virement' }
];

const initialForm = {
  MONTANT_PAYE: '',
  DATE_ECHEANCE: '',
  NUMERO_CHEQUE: '',
  CHEQUE: '',
  MODE_PAIEMENT: "",
};


export default function OperationAprouv_payement() {
  const dispacth = useDispatch();
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');
  const Idrls = decodeId(id);
  const { ID_PAIEMENT: encodedStr } = useParams();
  const ID_PAIEMENT = decodeId(encodedStr)
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [loadingpaiements, setLoadingpaiements] = useState(true);
  const [modes, setModes] = useState([])
  const [typepaiement, setTypepaiement] = useState([])
  const [modepaiement, setModepaiement] = useState([])
  const [comptes, setComptes] = useState([])
  const [responsable, setResponsable] = useState([])
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [loading, setLoading] = useState(true);
  const [ldetails, setLdetails] = useState([])
  const [inViewMenuItem, setInViewMenuItem] = useState(null);
  const [showTextarea, setShowTextarea] = useState(false);
  const [errorNote, setErrorNote] = useState("");
  const [pdfUrl, setPdfUrl] = useState(null);

  let motantTotal = modes?.venteP?.TOTAL_VENTE ? parseFloat(modes?.venteP?.TOTAL_VENTE) : 0







  let motantPay = modes?.venteP?.MONTANT_PAYE ? parseFloat(modes?.venteP?.MONTANT_PAYE) : 0;


  let mtotal = motantPay + (parseFloat(data.MONTANT_PAYE) || 0);

  const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError, } = useFormErrorsHandle({ ...data, },
    {
      MONTANT_PAYE: {
        required: true,
        alpha: true,
        decimal: true
      },
      NUMERO_CHEQUE: {
        alpha: true,
        length: [1, 50],
      },
      CHEQUE: {
        image: 4000000
      },

      DATE_ECHEANCE: {
        required: motantTotal > mtotal ? true : false
      },

    },
    {
      MONTANT_PAYE: {
        required: 'Ce champ est obligatoire',
        alpha: 'Le montant paye est invalide',
        decimal: 'Le montant a paye doit etre un nombre réel',
        valid_quantite: 'Le montant payé doit etre superieur a 0 et inferieur ou egal au montant total'
      },
      NUMERO_CHEQUE: {
        length: 'Le Numéro de cheque  ne doit pas depasser max(50 caracteres)',
        alpha: 'Le montant paye est invalide',
      },
      CHEQUE: {
        image: "L'image ne doit pas depasser 4Mo "
      },



    }, {
    MONTANT_PAYE: [
      {
        validationName: "valid_quantite",
        isValid: data => {
          if (parseFloat(data.MONTANT_PAYE) >= 0 && parseFloat(data.MONTANT_PAYE) <= parseFloat(modes?.venteP?.TOTAL_VENTE)) {
            return true
          }
          return false;
        }
      }
    ],
  }
  );

  const [modePaiement, setModePaiement] = useState([
    {
      code: 1,
      name: 'Espèce'
    },
    {
      code: 2,
      name: 'Bancaire'
    },
    {
      code: 3,
      name: 'Virement'
    },

  ]);




  const handleSubmit = async (e) => {


    try {
      e.preventDefault();
      e.isPropagationStopped()
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("MONTANT_PAYE", data.MONTANT_PAYE.trim());
        form.append("DATE_PAIEMENT", moment(data.DATE_PAIEMENT).format("YYYY-MM-DD"));
        form.append("DATE_ECHEANCE", moment(data.DATE_ECHEANCE).format("YYYY-MM-DD"));
        form.append("NUMERO_CHEQUE", data.NUMERO_CHEQUE?.trim?.() || "null");

        form.append("MODE_PAIEMENT", data.MODE_PAIEMENT.code)

        if (data?.CHEQUE) {
          form.append("CHEQUE", data?.CHEQUE);
        }



        const res = await fetchApi(`/ventes/paiements/PayerVentes/${ID_PAIEMENT}`, {
          method: "put",
          body: form,
        });


        dispacth(
          setToastAction({
            severity: "success",
            summary: "Paiement effectue",
            detail: "Le paiement de la commande est effectue avec successe ",
            life: 3000,
          })
        );
        findPaiement()
        FindListeDetailsCommdeMp()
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
      }
      else if (error.httpStatus == "BAD_REQUEST") {
        setErrors(getErrors());
        dispacth(
          setToastAction({
            severity: "warn",
            summary: "Erreur lors de paiement",
            detail: 'Le montant paye non doit pas depasse le montat total',

            life: 5000,
          })
        )
        await wait(500);
        const header = document.querySelector("header");
        const nav = document.querySelector("nav");
        const firstErrorElement = document.querySelector(".p-invalid");
        const mainContent = document.querySelector(".main_content")
        if (firstErrorElement) {
          var headerHeight = 0;
          if (header) headerHeight += header.offsetHeight;
          if (nav) headerHeight += nav.offsetHeight;
          const scrollPosition =
            firstErrorElement.getBoundingClientRect().top +
            mainContent.scrollY -
            headerHeight;
          mainContent.scrollTo({
            top: scrollPosition,
            behavior: "smooth",
          });
        }

      } else if (error.httpStatus == "BAD_REQUEST") {
        setErrors(getErrors());
        dispacth(
          setToastAction({
            severity: "warn",
            summary: "Erreur lors de paiement",
            detail: 'Le solde disponible insuffisant ',

            life: 5000,
          })
        )
        await wait(500);
        const header = document.querySelector("header");
        const nav = document.querySelector("nav");
        const firstErrorElement = document.querySelector(".p-invalid");
        const mainContent = document.querySelector(".main_content")
        if (firstErrorElement) {
          var headerHeight = 0;
          if (header) headerHeight += header.offsetHeight;
          if (nav) headerHeight += nav.offsetHeight;
          const scrollPosition =
            firstErrorElement.getBoundingClientRect().top +
            mainContent.scrollY -
            headerHeight;
          mainContent.scrollTo({
            top: scrollPosition,
            behavior: "smooth",
          });
        }

      } else if (error.httpStatus == "BAD_REQUEST") {
        setErrors(getErrors());
        dispacth(
          setToastAction({
            severity: "warn",
            summary: "Erreur lors de paiement",
            detail: 'Pas assez de stock disponible pour satisfaire la commande.',

            life: 5000,
          })
        )
        await wait(500);
        const header = document.querySelector("header");
        const nav = document.querySelector("nav");
        const firstErrorElement = document.querySelector(".p-invalid");
        const mainContent = document.querySelector(".main_content")
        if (firstErrorElement) {
          var headerHeight = 0;
          if (header) headerHeight += header.offsetHeight;
          if (nav) headerHeight += nav.offsetHeight;
          const scrollPosition =
            firstErrorElement.getBoundingClientRect().top +
            mainContent.scrollY -
            headerHeight;
          mainContent.scrollTo({
            top: scrollPosition,
            behavior: "smooth",
          });
        }

      }

      else {
        dispacth(
          setToastAction({
            severity: "error",
            summary: "Erreur du système",
            detail: "Erreur du système, réessayez plus tard",
            life: 3000,
          })
        );
      }
    }
    finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (data.CHEQUE) {
      checkFieldData({ target: { name: "CHEQUE" } });
    }
  }, [data.IMAGE]);

  useEffect(() => {
    document.title = "Paiement"
    dispacth(setBreadCrumbItemsAction([
      {
        path: 'paiement',
        name: 'Paiement'
      },
      {
        path: 'paiement/aprrouv/',
        name: 'Paiement'
      },
    ]));
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);


  //liste les data listes des paiements

  const findPaiement = useCallback(async () => {
    try {
      setLoadingpaiements(true);
      const baseurl = `/ventes/paiements/fetchOnePaiements/${ID_PAIEMENT}`;
      var url = await fetchApi(baseurl);
      const res = url

      const cmde = res.result;
      setModes(cmde)


      setData({
        MONTANT_PAYE: cmde.MONTANT_PAYE,
        //ID_COMPTE: {name:cmde.compte?.NUMERO_DE_COMPTE,code:cmde.compte?.ID_COMPTE },
        MONTANT_REN: cmde.MONTANT_REN,
        DATE_PAIEMENT: cmde.DATE_PAIEMENT ? new Date(cmde.DATE_PAIEMENT) : null,
        ID_COMPTE: {
          name: cmde?.compte?.NUMERO_DE_COMPTE,
          code: cmde?.compte?.ID_COMPTE
        }
      });

    } catch (error) {
      console.log(error);
    }
    finally {
      setLoading(false);
    }
  }, [ID_PAIEMENT])

  useEffect(() => {
    findPaiement()
  }, [ID_PAIEMENT])

  const handleValiderAnnulation = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Annuler le paiement ",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment annuler le paiement  ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleValiderAnnulationItems(itemsIds);
      },
    });
  };

  const idVente = modes.ID_VENTE






  const handleGenerateFacture = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();

    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Reçu de paiement",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment générer la reçu ?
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
  //   const pageWidth = 210;
  //   const pageHeight = 297;
  //   const doc = new jsPDF({ orientation: "portrait", unit: "mm", format: 'a4' });

  //   // Ajouter l'image importée
  //   // Ajouter l'image importée
  //   doc.addImage(entete, "JPEG", 0, 2, 50, 20);
  //   // Titre sous l'image
  //   doc.setFontSize(13);
  //   doc.setFont("helvetica", "bold");
  //   doc.text(`Reçu N° : ${modes.venteP.NUMERO_VENTE}`, 125, 10, { align: "center" });

  //   // Informations de vente - Identification vendeur
  //   doc.setFontSize(11);
  //   doc.setFont("helvetica", "bold");
  //   doc.text(`A. Identification du vendeur :`, 10, 25);
  //   doc.setFontSize(10);
  //   doc.setFont("helvetica", "normal");

  //   doc.setLineWidth(0.2);
  //   doc.setDrawColor(0);
  //   doc.setFillColor(250, 250, 250);

  //   // Bloc gauche
  //   doc.rect(8, 26, 97, 26, 'FD');
  //   // Bloc droite
  //   doc.rect(106, 26, 95, 26, 'FD');

  //   // Texte bloc gauche
  //   doc.text(`Nom et prénom ou Raison social : ${modes.venteP.proprietaire?.NOM_PRENOM_RESAUSOCIAUX || '-'}`, 10, 30);
  //   doc.text(`NIF : ${modes.venteP.proprietaire?.NIF || '-'}`, 10, 35);
  //   doc.text(`RC : ${modes.venteP.proprietaire?.RC || '-'}`, 10, 40);
  //   doc.text(`Tél : ${modes.venteP.proprietaire?.TELEPHONE || '-'}`, 10, 45);
  //   doc.text(`Commune : ${modes.venteP.proprietaire?.COMMUNE || '-'}`, 37, 45);
  //   doc.text(`Quartier : ${modes.venteP.proprietaire?.QUARTIER || '-'}`, 71, 45);
  //   doc.text(`Av: ${modes.venteP.proprietaire?.AVENUE || '-'}`, 10, 50);
  //   doc.text(`N°: ${modes.venteP.proprietaire?.NUMERO_RUE || '-'}`, 71, 50);

  //   // Texte bloc droite
  //   doc.text(`Assujetti à la TVA: ${modes.venteP.proprietaire?.IS_ASSIJESTI == 1 ? "Oui" : 'Non'}`, 108, 45);
  //   doc.text(`N° Compte : 21568530007-63 BIF BANK BCB`, 108, 50);
  //   doc.text(`Centre fiscal : ${modes.venteP.proprietaire?.IS_CENTRE_FISCAL || '-'}`, 108, 30);
  //   doc.text(`Secteur d'activités : ${modes.venteP.proprietaire?.SECTEUR_ACTIVITES || '-'}`, 108, 35);
  //   doc.text(`Forme juridique : ${modes.venteP.proprietaire?.FORME_JURDIQUE || '-'}`, 108, 40);

  //   // Identification client
  //   doc.setFontSize(11);
  //   doc.setFont("helvetica", "bold");
  //   doc.text(`B. Identification du client :`, 10, 58);
  //   doc.setFontSize(10);
  //   doc.setFont("helvetica", "normal");
  //   doc.setLineWidth(0.2);
  //   doc.setDrawColor(0);
  //   doc.setFillColor(250, 250, 250);
  //   doc.rect(8, 60, 193, 20, 'FD');

  //   doc.text(`NIF : ${modes.venteP.clients?.NIF || '-'}`, 10, 65);
  //   doc.text(`Client : ${modes.venteP.clients?.NOM_CLIENT || '-'}`, 108, 65);
  //   doc.text(`Résident à : ${modes.venteP.clients?.ADRESSE_CLIENT || '-'}`, 10, 70);
  //   doc.text(`Tél : ${modes.venteP.clients?.TEL || '-'}`, 108, 70);
  //   doc.text(`Assujetti à la TVA : ${modes.venteP.clients?.IS_ASSIJESTI == 1 ? "Oui" : 'Non'}`, 10, 75);
  //   const date = new Date();
  //   doc.text(`Date : ${moment(date).format("DD/MM/YYYY HH:mm:ss")}`, 150, 88);

  //   doc.text(`doit pour ce qui suit :`, 10, 88)
  //   // Définir les colonnes
  //   const columns = [
  //     { title: "#", dataKey: "NUMERO" },
  //     { title: "Médicament", dataKey: "MEDICAMENT_NAME" },
  //     { title: "Qté", dataKey: "QUANTITE" },
  //     { title: "P.U", dataKey: "PRIX_UNIT" },
  //     { title: "P.Total", dataKey: "MONTANT_TOTAL" },
  //   ];

  //   // Génération du tableau PDF avec fusion de cellules et centrage
  //   const montatTotal = modes.venteP?.TOTAL_VENTE ? parseFloat(modes.venteP?.TOTAL_VENTE) : 0;
  //   const montatTotalReduct = modes.venteP?.TOTAL_VENTE_RED ? parseFloat(modes.venteP?.TOTAL_VENTE_RED) : 0;
  //   const tva = modes.venteP?.TVA ? parseFloat(modes.venteP?.TVA) : 0;
  //   const montatPaye = montatTotal + tva; // TOTAL TVAC est HTVA + TVA
  //   const cashPaye = (modes.venteP?.MONTANT_PAYE ? parseFloat(modes.venteP?.MONTANT_PAYE).toLocaleString('fr-FR').replace(/\s/g, ' ') : 0);
  //   const restPaye = (modes.venteP?.RESTE_A_PAYE ? parseFloat(modes.venteP?.RESTE_A_PAYE).toLocaleString('fr-FR').replace(/\s/g, ' ') : 0);

  //   doc.autoTable({
  //     startY: 93,
  //     head: [columns.map(col => col.title)],
  //     body: [
  //       ...ldetailsVente.map((item, index) => [
  //         index + 1,
  //         item.stockV?.medicaments?.NOM ? item.stockV.medicaments.NOM : "-",
  //         item.QUANTITE ? `${parseFloat(item.QUANTITE).toLocaleString('fr-FR').replace(/\s/g, ' ')} ${item.stockV?.medicaments?.CONDITIONNEMENT}` : "0",
  //         item.PRIX_UNIT_RED ? `${parseFloat(item.PRIX_UNIT_RED).toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu` : "0 Fbu",
  //         `${(parseFloat(item.QUANTITE) * parseFloat(item.PRIX_UNIT_RED)).toLocaleString('fr-FR').replace(/\s/g, '')} Fbu`,
  //       ]),
  //       // Ajouter les lignes pour les totaux
  //       ["PVT. HTVA", "", "", "", `${montatTotal.toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu`,],
  //       ["TVA", "", "", "", `${tva.toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu`,],
  //       ["TOTAL TVAC", "", "", "", `${montatPaye.toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu`,],
  //       ["TOTAL AVEC REDUCTION", "", "", "", `${montatTotalReduct.toLocaleString('fr-FR').replace(/\s/g, ' ')} Fbu`,],
  //       ["MONTANT PAYE", "", "", "", `${cashPaye} Fbu`,],
  //       ["RESTE A PAYE", "", "", "", `${restPaye} Fbu`,],
  //       ["PAIEMENT PAR ", "", "", "", `${is_paiement}`,]
  //     ],
  //     margin: { top: 3, left: 10, right: 10 },
  //     styles: {
  //       fontSize: 8,
  //       cellPadding: 1,
  //       overflow: 'linebreak',
  //       halign: 'left',
  //       valign: 'middle',
  //       lineWidth: 0.1,
  //       lineColor: [0, 0, 0],
  //     },
  //     columnStyles: {
  //       1: { cellWidth: 80 },
  //     },
  //   });


  //   // Vérifier la position finale
  //   const finalY = doc.autoTable.previous.finalY || 0;

  //   // Définir la hauteur et la position du footer
  //   const footerHeight = 20;
  //   const footerYPosition = pageHeight - footerHeight;

  //   // Ajouter une nouvelle page si le contenu dépasse la zone
  //   if (finalY + 20 > footerYPosition) {
  //     doc.addPage();
  //   }
  //   doc.addImage(piedFact, "JPEG", 0, footerYPosition, pageWidth, footerHeight);

  //   return doc.output("blob");
  // };



  const handleValiderAnnulationFact = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Annuler le paiement ",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment annuler le paiement  ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleValiderAnnulationFactItems(itemsIds);
      },
    });
  };


  const handleValiderAnnulationFactItems = async (id) => {
    try {
      const form = new FormData();
      form.append("MOTIF_ANNULATION", data.MOTIF_ANNULATION);
      const response = await fetchApi(`/administration/paiement/annulerPaiementfact/${id}`, {
        method: "PUT",
        body: form,
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Paiement annuler',
          detail: "Le paiement a bien été annule  avec succes",
          life: 3000,
        })
      );
      findPaiement()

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


  const handleValiderAnnulationItems = async (id) => {
    try {
      const form = new FormData();
      form.append("MOTIF_ANNULATION", data.MOTIF_ANNULATION);
      const response = await fetchApi(`/comptabilite/paiement/annulerPaiement/${id}`, {
        method: "PUT",
        body: form,
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Paiement annuler',
          detail: "Le paiement a bien été annule  avec succes",
          life: 3000,
        })
      );
      findPaiement()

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



  // Valider le paiement de la commande des matieres premeieres

  const handleValidePaiementCommende = (e, itemsIds) => {

    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Valider le paiement de la commande",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment valider le paiement d'une facture ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {

        handleSubmit(e)
      },
    });
  };


  const invalidClass = (name) => (hasError(name) ? "is-invalid" : "");







  const FindListeDetailsCommdeMp = useCallback(async () => {
    try {
      setLoading(true);
      let baseurl;
      if (id) {
        baseurl = await fetchApi(`/ventes/paiements/fetchDetailsByPaiements/${id}`);
      } else {
        baseurl = await fetchApi(`/ventes/paiements/fetchDetailsByPaiements/${ID_PAIEMENT}`);
      }
      var url = baseurl;
      const res = url
      setLdetails(res.result);
      setInViewMenuItem(res.result)
      findPaiement()
    } catch (error) {
      console.log(error);
    }
    finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    FindListeDetailsCommdeMp()
  }, [])

  const handleChangeNote = (e) => {
    const value = e.target.value;
    setData({ ...data, COMMANTAIRE: value }); // Mettez à jour l'état data avec la nouvelle valeur
    setErrorNote("");
  };

  const modifierNote = async () => {
    if (!data.COMMANTAIRE || data.COMMANTAIRE.trim() === "") {
      setErrorNote("La note ne peut pas être vide.");
      return;
    } else {
      setErrorNote(""); // Réinitialiser l'erreur si la note est valide
    }
    const form = new FormData();
    form.append("COMMANTAIRE", data.COMMANTAIRE);
    const url = id ? `/comptabilite/paiement/annulation/${id}` : `/comptabilite/paiement/annulation/${ID_PAIEMENT}`;
    try {
      const res = await fetchApi(url, {
        method: "put",
        body: form,
      });
      const updatedModes = {
        ...modes,
        COMMANTAIRE: data.COMMANTAIRE,
      };
      setModes(updatedModes);
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Annulation',
          detail: "L'annulation  été envoyée avec succès",
          life: 3000,
        })
      );

      FindListeDetailsCommdeMp()
      findonecommandClient();
      annulerDate()
      setShowTextarea(false)
    } catch (error) {
      console.error("Error occurred:", error);

    }
  };
  const handleRemboursementItms = async (id) => {
    try {
      const form = new FormData();
      form.append("MONTANT_PAYE", data.MONTANT_PAYE);
      const res = await fetchApi(`/comptabilite/paiement/RemboursementPaiement/${id}`, {
        method: 'PUT',
        body: form
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: "Remboursement effectue",
          detail: "Le remboursement a ete bien effectue",
          life: 3000
        })
      )
      findPaiement()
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
      }
      else if (error.httpStatus == "BAD_REQUEST") {
        setErrors(getErrors());
        dispacth(
          setToastAction({
            severity: "warn",
            summary: "Erreur lors de paiement",
            detail: 'Le montant disponible est insuffisant',

            life: 5000,
          })
        )
        await wait(500);
        const header = document.querySelector("header");
        const nav = document.querySelector("nav");
        const firstErrorElement = document.querySelector(".p-invalid");
        const mainContent = document.querySelector(".main_content")
        if (firstErrorElement) {
          var headerHeight = 0;
          if (header) headerHeight += header.offsetHeight;
          if (nav) headerHeight += nav.offsetHeight;
          const scrollPosition =
            firstErrorElement.getBoundingClientRect().top +
            mainContent.scrollY -
            headerHeight;
          mainContent.scrollTo({
            top: scrollPosition,
            behavior: "smooth",
          });
        }

      } else if (error.httpStatus == "BAD_REQUEST") {
        setErrors(getErrors());
        dispacth(
          setToastAction({
            severity: "warn",
            summary: "Erreur lors de paiement",
            detail: "Le remboursement n'est pas autorisé pour type de vente service",

            life: 5000,
          })
        )
        await wait(500);
        const header = document.querySelector("header");
        const nav = document.querySelector("nav");
        const firstErrorElement = document.querySelector(".p-invalid");
        const mainContent = document.querySelector(".main_content")
        if (firstErrorElement) {
          var headerHeight = 0;
          if (header) headerHeight += header.offsetHeight;
          if (nav) headerHeight += nav.offsetHeight;
          const scrollPosition =
            firstErrorElement.getBoundingClientRect().top +
            mainContent.scrollY -
            headerHeight;
          mainContent.scrollTo({
            top: scrollPosition,
            behavior: "smooth",
          });
        }
      }

      else {
        dispacth(
          setToastAction({
            severity: "error",
            summary: "Erreur du système",
            detail: "Erreur du système, réessayez plus tard",
            life: 3000,
          })
        );
      }
    }
  }

  const handleRemboursement = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Annuler le paiement ",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment rembourser le paiement  ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleRemboursementItms(itemsIds);
      },
    });
  };


  const handleAnnule = (e) => {
    e.preventDefault();
    setShowTextarea(true); // Afficher le textarea
  };
  const handleRetour = () => {
    setShowTextarea(false); // Masquer le textarea
  };



  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center h-100 w-100" id="loadingmobile">
        <div className="spinner-border" role="status" />
      </div>
    );
  }




  return (
    <>
      {/* {isSubmitting ? <Loading /> : null}
      <ConfirmDialog /> */}
      <div className="px-4 py-3 main_content bg-white has_footer">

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
                <span className="ml-1" style={{ fontWeight: 'bold' }}>Fermer reçu</span>
              </Button>
            </div>
          </>

        ) : (
          <>
            <div className="row ">
              <div className="d-flex align-items-center justify-content-between w-100">

                <div className=" row  ">
                  <div className="d-flex align-items-center justify-content-between ">
                    <div className="is-mobile d-flex round-indicator hide-on-mobile " style={{ padding: 0 }} >
                      <Image
                        src={paiement}
                        alt="Image"
                        imageClassName="rounded-4 object-fit-cover hide-on-mobile"
                        imageStyle={{ width: "150px", height: "150px" }}

                      />
                    </div>

                    <div className=" ml-2 mb-5 " id="no-margin-left">
                      <div className="row">
                        <div className="d-flex  ">
                          <label className="label mb-1"> Réf.paiement </label>
                          <div className=""> </div>
                          <span className="font-bold px-5 ml-2">: {modes?.REF_PAIEMENT}</span>
                        </div>
                      </div>
                      <div className="row">
                        <div className="d-flex  ">
                          <label className="label mb-1"> Réf.vente </label>
                          <div className=""> </div>
                          <span className="font-bold px-7 ml-1">: {modes?.venteP?.NUMERO_VENTE ? modes?.venteP
                            ?.NUMERO_VENTE : '-'}
                          </span>
                        </div>
                      </div>

                      <div className="row">
                        <div className="d-flex  ">
                          <label className="label mb-1">Montant total </label>
                          <div className=""> </div>
                          <span className="font-bold px-5 ml-1">: {modes?.venteP?.
                            TOTAL_VENTE ? parseFloat(modes?.venteP?.TOTAL_VENTE).toLocaleString('fr-FR') : 0} Fbu
                          </span>
                        </div>
                      </div>
                      {/* <div className="row">
                    <div className="d-flex  ">
                      <label className="label mb-1">M. avec réduction </label>
                      <div className=""> </div>
                      <span className="font-bold px-1 ml-1">: {modes?.venteP?.
                        TOTAL_VENTE_RED ? parseFloat(modes?.venteP?.TOTAL_VENTE_RED).toLocaleString('fr-FR') : 0} Fbu
                      </span>
                    </div>
                  </div> */}
                      {modes.statut_paiement && modes.statut_paiement?.ID_STATUT_PAIEMENT == STATUT_PAYEMENT.PARTIELLEMENT_PAYEE ? (
                        <>

                          <div className="row ">
                            <div className="d-flex ">
                              <label className="label mb-1 ">Dette</label>
                              <div className=""></div>
                              <span className="font-bold px-6 ml-6">: {modes.statut_paiement && modes.statut_paiement?.ID_STATUT_PAIEMENT == STATUT_PAYEMENT.PARTIELLEMENT_PAYEE ? (
                                <>

                                  {modes?.venteP?.RESTE_A_PAYE ? parseFloat(modes?.venteP?.RESTE_A_PAYE).toLocaleString('fr-FR') : 0} Fbu

                                </>
                              ) : null}
                              </span>
                            </div>
                          </div>
                        </>
                      ) : null}

                      <div className="row ">
                        <div className="d-flex ">
                          <label className="label mb-1 ">Comptable</label>
                          <div className=""></div>
                          <span className="font-bold px-6 ml-2 ">: {modes?.utilisateurcompt ? modes?.utilisateurcompt?.NOM + ` ` + modes?.utilisateurcompt?.PRENOM : '-'}
                          </span>
                        </div>
                      </div>
                    </div>


                  </div>
                </div>

                <Button
                  className=" mt-3 ml-3 button-mobile  px-2 py-1 "
                  label="Retour"
                  size="small"
                  onClick={() => {
                    navigate("/paiement");
                  }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-code" viewBox="0 0 16 16">
                    <path d="M5.854 4.854a.5.5 0 1 0-.708-.708l-3.5 3.5a.5.5 0 0 0 0 .708l3.5 3.5a.5.5 0 0 0 .708-.708L2.707 8zm4.292 0a.5.5 0 0 1 .708-.708l3.5 3.5a.5.5 0 0 1 0 .708l-3.5 3.5a.5.5 0 0 1-.708-.708L13.293 8z" />
                  </svg>
                </Button>

              </div>
            </div>

            <div className="row">
              <div className="d-flex align-items-center justify-content-between w-100 " style={{ flexDirection: 'row-reverse' }}>
                {/* <div> </div> */}
                {modes?.statut_paiement ?
                  <div
                    className="d-flex align-items-center py-1 px-2 rounded  text-center w-max"
                    style={{
                      backgroundColor: statutPayementColor(
                        modes.statut_paiement?.ID_STATUT_PAIEMENT
                      ).backgroundColor,
                      color: statutPayementColor(
                        modes.statut_paiement?.ID_STATUT_PAIEMENT
                      ).textColor,
                    }}
                  >
                    <span
                      className="mb-1"
                      dangerouslySetInnerHTML={{
                        __html: statutPayementColor(
                          modes.statut_paiement?.ID_STATUT_PAIEMENT
                        ).icon,
                      }}
                    />
                    <span className="ml-1" style={{ fontSize: 13 }}>
                      {modes.statut_paiement
                        ? modes.statut_paiement.DESCRIPTION
                        : "-"}
                    </span>
                  </div>
                  : '-'
                }
              </div>
            </div>

            <div className="form-group col-sm mt-5">

              <div className="row mt-5">
                <div className="col-12 md:col-6 ">



                  <form className="col-sm " onSubmit={handleSubmit}>
                    {!dropdownVisible ? (

                      <>
                        {modes.statut_paiement?.ID_STATUT_PAIEMENT == STATUT_PAYEMENT.ANNULER ? (
                          <>
                            <div className="form-group col-sm">
                              <div className="row">
                                <div className="col-md-3">
                                  <label htmlFor="NOM_ENTITE" className="label mb-1">
                                    Montant paye
                                  </label>
                                </div>
                                <div className="col-sm">
                                  <InputText
                                    type="text"
                                    placeholder="Ecrire le montant a paye"
                                    id="MONTANT_PAYE"
                                    name="MONTANT_PAYE"
                                    value={data.MONTANT_PAYE}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 ${hasError("MONTANT_PAYE") ? "p-invalid" : ""}`}
                                    disabled
                                  />
                                  <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                    {hasError("MONTANT_PAYE") ? getError("MONTANT_PAYE") : ""}
                                  </div>
                                </div>
                              </div>
                            </div>


                          </>
                        ) : (
                          <>
                            <div className="form-group col-sm">
                              <div className="row">
                                <div className="col-md-3">
                                  <label htmlFor="NOM_ENTITE" className="label mb-1">
                                    Montant paye
                                  </label>
                                </div>
                                <div className="col-sm">
                                  <InputText
                                    type="text"
                                    placeholder="Ecrire le montant a paye"
                                    id="MONTANT_PAYE"
                                    name="MONTANT_PAYE"
                                    value={data.MONTANT_PAYE}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 ${hasError("MONTANT_PAYE") ? "p-invalid" : ""}`}

                                  />
                                  <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                    {hasError("MONTANT_PAYE") ? getError("MONTANT_PAYE") : ""}
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="form-group col-sm">
                              <div className="row">
                                <div className="col-md-3">
                                  <label htmlFor="NOM_ENTITE" className="label mb-1">
                                    Mode de paiement
                                  </label>
                                </div>
                                <div className="col-sm">
                                  <Dropdown
                                    value={data.MODE_PAIEMENT}
                                    options={modePaiement}
                                    // onChange={handleClientChange}
                                    onChange={(e) => setValue("MODE_PAIEMENT", e.value)}
                                    optionLabel="name"
                                    id="MODE_PAIEMENT"
                                    filter
                                    filterBy="name"
                                    placeholder="Sélectionner le mode de paiement"
                                    emptyFilterMessage="Aucun element trouvee"
                                    emptyMessage="Aucun element trouvee"
                                    name="MODE_PAIEMENT"
                                    onHide={() => {
                                      checkFieldData({ target: { name: "MODE_PAIEMENT" } });
                                    }}
                                    className={`w-100 ${hasError("MODE_PAIEMENT") ? "p-invalid" : ""}`}
                                    showClear

                                  />
                                  <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                    {hasError("MODE_PAIEMENT") ? getError("MODE_PAIEMENT") : ""}
                                  </div>
                                </div>
                              </div>
                            </div>

                            {data?.MODE_PAIEMENT?.code === 2 ? (
                              <>
                                <div className="form-group col-sm">
                                  <div className="row">
                                    <div className="col-md-3">
                                      <label htmlFor="NOM_ENTITE" className="label mb-1">
                                        Numéro de chèque
                                      </label>
                                    </div>


                                    <div className="col-sm">
                                      <InputText
                                        type="text"
                                        placeholder="Ecrire le numéro de chèque"
                                        id="NUMERO_CHEQUE"
                                        name="NUMERO_CHEQUE"
                                        value={data.NUMERO_CHEQUE}
                                        onChange={handleChange}
                                        onBlur={checkFieldData}
                                        className={`w-100 ${hasError("NUMERO_CHEQUE") ? "p-invalid" : ""}`}
                                      />
                                      <div
                                        className="invalid-feedback"
                                        style={{ minHeight: 21, display: "block" }}
                                      >
                                        {hasError("NUMERO_CHEQUE") ? getError("NUMERO_CHEQUE") : ""}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                                <div className="form-group col-sm">
                                  <div className="row">
                                    <div className="col-md-3">
                                      <label htmlFor="CHEQUE" className="label mb-1">
                                        Chèque
                                      </label>
                                    </div>
                                    <div className="col-sm">
                                      <FileUpload
                                        chooseLabel="Choisir l'image"
                                        cancelLabel="Annuler"
                                        name="image"
                                        uploadOptions={{
                                          style: { display: "none" },
                                        }}
                                        // className="p-invalid"
                                        accept="image/*"
                                        maxFileSize={4000000}
                                        invalidFileSizeMessageDetail="Image est trop lourd"
                                        emptyTemplate={
                                          <p className="m-0">Glisser et déposez l'image ici.</p>
                                        }
                                        onSelect={async (e) => {
                                          const file = e.files[0];
                                          setValue("CHEQUE", file);
                                        }}
                                        onClear={() => {
                                          setError("CHEQUE", {});
                                        }}
                                        className={`${hasError("CHEQUE") ? "p-invalid" : ""}`}
                                      />
                                      <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                        {hasError("CHEQUE") ? getError("CHEQUE") : ""}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </>
                            ) : null}
                            <div className="form-group col-sm">
                              <div className="row">
                                <div className="col-md-3">
                                  <label htmlFor="DATE_PAIEMENT" className="label mb-1">
                                    Date de paiement
                                  </label>
                                </div>
                                <div className="col-sm">
                                  <Calendar
                                    value={data.DATE_PAIEMENT}
                                    name="DATE_PAIEMENT"
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={(e) => {
                                      setValue("DATE_PAIEMENT", e.value);
                                      setError("DATE_PAIEMENT", {});
                                    }}
                                    // minDate={new Date()}
                                    placeholder="Choisir la date"
                                    inputClassName="w-100"
                                    onHide={() => {
                                      checkFieldData({ target: { name: "DATE_PAIEMENT" } });
                                    }}

                                    className={`d-block w-100 ${hasError("DATE_PAIEMENT") ? "p-invalid" : ""
                                      }`}
                                  />
                                  <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                  >
                                    {hasError("DATE_PAIEMENT") ? getError("DATE_PAIEMENT") : ""}
                                  </div>
                                </div>

                              </div>
                            </div>
                            {motantTotal > mtotal ? (
                              <>
                                <div className="form-group col-sm">
                                  <div className="row">
                                    <div className="col-md-3">
                                      <label htmlFor="DATE_ECHEANCE" className="label mb-1">
                                        Date d'échéance
                                      </label>
                                    </div>
                                    <div className="col-sm">
                                      <Calendar
                                        value={data.DATE_ECHEANCE}
                                        name="DATE_ECHEANCE"
                                        onClick={(e) => e.stopPropagation()}
                                        onChange={(e) => {
                                          setValue("DATE_ECHEANCE", e.value);
                                          setError("DATE_ECHEANCE", {});
                                        }}
                                        minDate={new Date()}
                                        placeholder="Choisir la date échéance"
                                        inputClassName="w-100"
                                        onHide={() => {
                                          checkFieldData({ target: { name: "DATE_ECHEANCE" } });
                                        }}
                                        className={`d-block w-100 ${hasError("DATE_ECHEANCE") ? "p-invalid" : ""}`}
                                      />
                                      <div
                                        className="invalid-feedback"
                                        style={{ minHeight: 21, display: "block" }}
                                      >
                                        {hasError("DATE_ECHEANCE") ? getError("DATE_ECHEANCE") : ""}
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </>
                            ) : null}
                          </>
                        )}
                      </>

                    ) : ''}

                    {dropdownVisible && (
                      <div className="form-group row">
                        <>
                          <div className="col-md-3">
                            <label htmlFor="MOTIF_ANNULATION" className="label mb-1">
                              Motif d'annulation
                            </label>
                          </div>
                          <div className="col-sm">
                            <InputTextarea
                              type="text"
                              placeholder="Taper votre commenteur ici"
                              id="MOTIF_ANNULATION"
                              name="MOTIF_ANNULATION"
                              value={data.MOTIF_ANNULATION}
                              onChange={handleChange}
                              onBlur={checkFieldData}
                              rows={5}
                              cols={30}
                              className={`w-100 ${hasError("MOTIF_ANNULATION") ? "p-invalid" : ""}`}
                            />
                            <div
                              className="invalid-feedback"
                              style={{ minHeight: 21, display: "block" }}
                            >
                              {hasError("MOTIF_ANNULATION") ? getError("MOTIF_ANNULATION") : ""}

                            </div>
                          </div>
                        </>
                      </div>
                    )}
                  </form>


                </div>
                {modes.MONTANT_PAYE !== null ? (
                  <>
                    <div className="col-sm">
                      <div className="rounded my-2 pr-1">
                        <h6>Détails paiement</h6>

                        <DataTable
                          value={ldetails}
                          editMode="row"
                          size="small"
                          dataKey="ID_DETAIL_VENTE"
                          style={{ padding: 2, paddingRight: 0 }}
                          emptyMessage="Aucun détail de commande trouvé"
                          resizableColumns
                        >
                          {/* Colonne index */}
                          <Column
                            field=""
                            header="#"
                            headerStyle={{ fontSize: 14 }}
                            body={(rowData) => {
                              const index = ldetails.indexOf(rowData) + 1;
                              return <span>{index}</span>;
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
                                    id={`custom-tooltip-btn_demd-${item.ID_DETAILS_PAIEM}`}
                                    className=" text-decoration-none d-flex round-indicator"
                                    style={{ color: '#399af2' }}
                                    to={`/utilisateurs/${encodeId(item?.utilisateur?.ID_UTILISATEUR)}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                    }}
                                    data-pr-position="bottom"
                                  >
                                    <div className="d-flex round-indicator">

                                      <div className="ml-2 mt-1">
                                        <div className="font-bold">
                                          {item?.utilisateur ? item?.utilisateur?.USERNAME : '-'}
                                        </div>
                                      </div>
                                    </div>
                                  </Link>
                                  <style>{css}</style>
                                </>
                              );
                            }}
                          />


                          {/* Colonne Date */}
                          <Column
                            field="DATE_PAIEMENT"
                            header="Date"
                            sortable
                            body={(item) => moment(item.DATE_PAIEMENT).format("DD/MM/YYYY")}
                          />

                          {/* Colonne Montant payé */}
                          <Column
                            field="MONTANT_PAYE"
                            header="M. payé"
                            sortable
                            body={(item) => (
                              <span style={{ display: "block" }}>
                                {item.MONTANT_PAYE ? parseFloat(item.MONTANT_PAYE).toLocaleString('fr-FR') : "0"} Fbu
                              </span>
                            )}
                          />
                          <Column
                            field="NUMERO_CHEQUE"
                            header="No chèque"
                            sortable
                            body={(item) => (
                              <span style={{ display: "block" }}>
                                {item.NUMERO_CHEQUE ? item.NUMERO_CHEQUE : "-"}
                              </span>
                            )}
                          />


                          <Column
                            field="CHEQUE"
                            header="Chèque"
                            frozen
                            body={(item) => {
                              if (!item.CHEQUE) return null;

                              return (
                                <div className="d-flex round-indicator">
                                  <Image
                                    src={item.CHEQUE}
                                    alt="Image"
                                    className="rounded-5"
                                    imageClassName="rounded-5 object-fit-cover"
                                    imageStyle={{ width: "50px", height: "50px" }}
                                    style={{ width: "50px", height: "50px" }}
                                    preview
                                  />
                                </div>
                              );
                            }}
                          />




                        </DataTable>

                      </div>
                    </div>
                  </>
                ) : (<div className="col-sm"> <div className="rounded my-2 pr-1"> </div> </div>)}

              </div>
              {showTextarea ? (
                <>
                  <div className="col-sm-8 mt-5 w-100">
                    <InputTextarea
                      type="text"
                      placeholder="Écrire le motif d'annulation"
                      id="NOTE"
                      name="NOTE"
                      value={data.NOTE}
                      onChange={handleChangeNote}
                      rows={5}
                      cols={30}
                      className={`w-100 ${errorNote ? "p-invalid" : ""}`}
                    />
                    <div
                      className="invalid-feedback"
                      style={{ minHeight: 21, display: "block" }}
                    >
                      {errorNote}
                    </div>
                  </div>
                </>
              ) : null}

            </div>
            <div style={{ position: "absolute", bottom: 0, right: 0 }}
              className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white">
              {!dropdownVisible ?
                <>
                  {modes.statut_paiement?.ID_STATUT_PAIEMENT == STATUT_PAYEMENT.ANNULER ? (
                    <>
                      <Button
                        className="mt-3 ml-3 button-mobile"
                        size="small"
                        type="submit"
                        onClick={(e) => {
                          handleRemboursement(e, ID_PAIEMENT)

                        }}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-arrow-bar-right" viewBox="0 0 16 16">
                          <path fill-rule="evenodd" d="M6 8a.5.5 0 0 0 .5.5h5.793l-2.147 2.146a.5.5 0 0 0 .708.708l3-3a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L12.293 7.5H6.5A.5.5 0 0 0 6 8m-2.5 7a.5.5 0 0 1-.5-.5v-13a.5.5 0 0 1 1 0v13a.5.5 0 0 1-.5.5" />
                        </svg>
                        <span className="ml-1" style={{ fontWeight: 'bold' }}>Remboursement</span>
                      </Button>
                    </>
                  ) : (
                    <>
                      {
                        modes.statut_paiement?.ID_STATUT_PAIEMENT == STATUT_PAYEMENT.EN_BROUILLON ||
                          modes.statut_paiement?.ID_STATUT_PAIEMENT == STATUT_PAYEMENT.PARTIELLEMENT_PAYEE ?
                          (
                            <>
                              {modes.statut_paiement?.ID_STATUT_PAIEMENT == STATUT_PAYEMENT.EN_BROUILLON ? (

                                <>
                                  {!showTextarea ? (
                                    <>
                                      <Button
                                        className="mt-3 ml-3 button-mobile"
                                        size="small"
                                        type="submit"
                                        onClick={(e) => {
                                          handleValidePaiementCommende(e, ID_PAIEMENT)

                                        }}
                                      >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-currency-exchange" viewBox="0 0 16 16">
                                          <path d="M0 5a5 5 0 0 0 4.027 4.905 6.5 6.5 0 0 1 .544-2.073C3.695 7.536 3.132 6.864 3 5.91h-.5v-.426h.466V5.05q-.001-.07.004-.135H2.5v-.427h.511C3.236 3.24 4.213 2.5 5.681 2.5c.316 0 .59.031.819.085v.733a3.5 3.5 0 0 0-.815-.082c-.919 0-1.538.466-1.734 1.252h1.917v.427h-1.98q-.004.07-.003.147v.422h1.983v.427H3.93c.118.602.468 1.03 1.005 1.229a6.5 6.5 0 0 1 4.97-3.113A5.002 5.002 0 0 0 0 5m16 5.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0m-7.75 1.322c.069.835.746 1.485 1.964 1.562V14h.54v-.62c1.259-.086 1.996-.74 1.996-1.69 0-.865-.563-1.31-1.57-1.54l-.426-.1V8.374c.54.06.884.347.966.745h.948c-.07-.804-.779-1.433-1.914-1.502V7h-.54v.629c-1.076.103-1.808.732-1.808 1.622 0 .787.544 1.288 1.45 1.493l.358.085v1.78c-.554-.08-.92-.376-1.003-.787zm1.96-1.895c-.532-.12-.82-.364-.82-.732 0-.41.311-.719.824-.809v1.54h-.005zm.622 1.044c.645.145.943.38.943.796 0 .474-.37.8-1.02.86v-1.674z" />
                                        </svg>
                                        <span className="ml-1" style={{ fontWeight: 'bold' }}>Payer</span>
                                      </Button>


                                      <Button
                                        className="mt-3 ml-3 button-mobile"
                                        size="small"
                                        onClick={handleAnnule}
                                      >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x-circle" viewBox="0 0 16 16">
                                          <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                                          <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                                        </svg>
                                        <span className="ml-1" style={{ fontWeight: 'bold' }}>Annuler</span>

                                      </Button>
                                    </>
                                  ) : (
                                    <>
                                      <Button
                                        className=" mt-3 ml-3 button-mobile "
                                        size="small"
                                        type="submit"
                                        onClick={modifierNote}
                                      >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-send-fill" viewBox="0 0 16 16">
                                          <path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 3.178 4.995.002.002.26.41a.5.5 0 0 0 .886-.083zm-1.833 1.89L6.637 10.07l-.215-.338a.5.5 0 0 0-.154-.154l-.338-.215 7.494-7.494 1.178-.471z" />
                                        </svg>
                                        <span className="ml-1" style={{ fontWeight: 'bold' }}>Envoyer</span>
                                      </Button>

                                      <Button
                                        className=" mt-3 ml-3 button-mobile "
                                        size="small"
                                        onClick={handleRetour}
                                      >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-caret-left-fill" viewBox="0 0 16 16">
                                          <path d="m3.86 8.753 5.482 4.796c.646.566 1.658.106 1.658-.753V3.204a1 1 0 0 0-1.659-.753l-5.48 4.796a1 1 0 0 0 0 1.506z" />
                                        </svg>
                                        <span className="ml-1" style={{ fontWeight: 'bold' }}>Retour</span>
                                      </Button>
                                    </>
                                  )}
                                </>
                              ) : (
                                <>
                                  {/* <Button
                        className="mt-3 ml-3 button-mobile"
                        size="small"
                        type="submit"
                        onClick={(e) => {
                          handleGenerateRecu(e, ID_PAIEMENT)

                        }}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-receipt-cutoff" viewBox="0 0 16 16">
                          <path d="M3 4.5a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5M11.5 4a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1zm0 2a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1zm0 2a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1zm0 2a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1zm0 2a.5.5 0 0 0 0 1h1a.5.5 0 0 0 0-1z" />
                          <path d="M2.354.646a.5.5 0 0 0-.801.13l-.5 1A.5.5 0 0 0 1 2v13H.5a.5.5 0 0 0 0 1h15a.5.5 0 0 0 0-1H15V2a.5.5 0 0 0-.053-.224l-.5-1a.5.5 0 0 0-.8-.13L13 1.293l-.646-.647a.5.5 0 0 0-.708 0L11 1.293l-.646-.647a.5.5 0 0 0-.708 0L9 1.293 8.354.646a.5.5 0 0 0-.708 0L7 1.293 6.354.646a.5.5 0 0 0-.708 0L5 1.293 4.354.646a.5.5 0 0 0-.708 0L3 1.293zm-.217 1.198.51.51a.5.5 0 0 0 .707 0L4 1.707l.646.647a.5.5 0 0 0 .708 0L6 1.707l.646.647a.5.5 0 0 0 .708 0L8 1.707l.646.647a.5.5 0 0 0 .708 0L10 1.707l.646.647a.5.5 0 0 0 .708 0L12 1.707l.646.647a.5.5 0 0 0 .708 0l.509-.51.137.274V15H2V2.118z" />
                        </svg>
                        <span className="ml-1" style={{ fontWeight: 'bold' }}>Reçu de paiement </span>
                      </Button> */}
                                  <Button
                                    className="mt-3 ml-3 button-mobile"
                                    size="small"
                                    type="submit"
                                    onClick={(e) => {
                                      handleGenerateFacture(e, ID_PAIEMENT)

                                    }}
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-file-earmark-text" viewBox="0 0 16 16">
                                      <path d="M9.293 0H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V5.707L9.293 0zM5 1h4a1 1 0 0 1 1 1v3H5V1zm0 4h5v1H5V5zm0 2h5v1H5V7zm0 2h5v1H5v-1zm0 2h5v1H5v-1z" />
                                    </svg>
                                    <span className="ml-1" style={{ fontWeight: 'bold' }}>Générer reçu</span>
                                  </Button>
                                  <Button
                                    className="mt-3 ml-3 button-mobile"
                                    size="small"
                                    type="submit"
                                    onClick={(e) => {
                                      handleValidePaiementCommende(e, ID_PAIEMENT)

                                    }}
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-currency-exchange" viewBox="0 0 16 16">
                                      <path d="M0 5a5 5 0 0 0 4.027 4.905 6.5 6.5 0 0 1 .544-2.073C3.695 7.536 3.132 6.864 3 5.91h-.5v-.426h.466V5.05q-.001-.07.004-.135H2.5v-.427h.511C3.236 3.24 4.213 2.5 5.681 2.5c.316 0 .59.031.819.085v.733a3.5 3.5 0 0 0-.815-.082c-.919 0-1.538.466-1.734 1.252h1.917v.427h-1.98q-.004.07-.003.147v.422h1.983v.427H3.93c.118.602.468 1.03 1.005 1.229a6.5 6.5 0 0 1 4.97-3.113A5.002 5.002 0 0 0 0 5m16 5.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0m-7.75 1.322c.069.835.746 1.485 1.964 1.562V14h.54v-.62c1.259-.086 1.996-.74 1.996-1.69 0-.865-.563-1.31-1.57-1.54l-.426-.1V8.374c.54.06.884.347.966.745h.948c-.07-.804-.779-1.433-1.914-1.502V7h-.54v.629c-1.076.103-1.808.732-1.808 1.622 0 .787.544 1.288 1.45 1.493l.358.085v1.78c-.554-.08-.92-.376-1.003-.787zm1.96-1.895c-.532-.12-.82-.364-.82-.732 0-.41.311-.719.824-.809v1.54h-.005zm.622 1.044c.645.145.943.38.943.796 0 .474-.37.8-1.02.86v-1.674z" />
                                    </svg>
                                    <span className="ml-1" style={{ fontWeight: 'bold' }}>Recouvrement</span>
                                  </Button>

                                </>
                              )}
                            </>

                          ) : (

                            <>
                              <Button
                                className="mt-3 ml-3 button-mobile"
                                size="small"
                                type="submit"
                                onClick={(e) => {
                                  handleGenerateFacture(e, ID_PAIEMENT)

                                }}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-file-earmark-text" viewBox="0 0 16 16">
                                  <path d="M9.293 0H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V5.707L9.293 0zM5 1h4a1 1 0 0 1 1 1v3H5V1zm0 4h5v1H5V5zm0 2h5v1H5V7zm0 2h5v1H5v-1zm0 2h5v1H5v-1z" />
                                </svg>
                                <span className="ml-1" style={{ fontWeight: 'bold' }}>Généner reçu</span>
                              </Button>
                            </>

                          )
                      }


                    </>
                  )}
                </>
                : ''}
            </div>

          </>)}


      </div >
    </>
  );
}