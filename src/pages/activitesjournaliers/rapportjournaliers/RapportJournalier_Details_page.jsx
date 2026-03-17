
import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { setBreadCrumbItemsAction, setToastAction } from "../../../store/actions/appActions";
import { Button } from "primereact/button";
import { useForm } from "../../../hooks/useForm";
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle";
import moment from "moment";
import fetchApi from "../../../helpers/fetchApi";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import wait from "../../../helpers/wait";
import Loading from "../../../components/app/Loading";
import { useNavigate, useParams } from "react-router-dom";
import { Image } from "primereact/image";
import commande from '../../../../public/images/requisition.png'
import { Column } from "primereact/column";
import { ColumnGroup } from 'primereact/columngroup';
import { Row } from 'primereact/row';
import { DataTable } from "primereact/datatable";
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Dialog } from "primereact/dialog";
import { userSelector } from "../../../store/selectors/userSelector";
import { InputTextarea } from "primereact/inputtextarea";
import { decodeId } from "../../../utils/IdEncryption";
import ETAT_RAPPORT from "../../../constants/ETAT_RAPPORT";
import etatRapportjournalierColor from "../../../helpers/etatRapportjournalierColor";
import PROFILS from "../../../constants/PROFILS";


const initialForm = {
  CODE_RAPPORT: '',
  ID_SERVICES_TYPE_RAPPORT: null,
  COMMENTAIRES: '',
  CASH: '',
  EXCEDANT: '',
  COMMENTAIRE_VALID: ''

};
export default function RapportJournalier_Details_page() {
  const dispacth = useDispatch();
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');
  const idrls = decodeId(id)
  const { ID_RAPPORT_JOURNALIER: encodedStr } = useParams();
  const ID_RAPPORT_JOURNALIER = decodeId(encodedStr)
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const user = useSelector(userSelector)
  const [selectSericeRapport, setSelectSericeRapport] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [selectedItems, setSelectedItems] = useState(null);
  const [selectAll, setSelectAll] = useState(false);
  const [modes, setModes] = useState([])
  const [loading, setLoading] = useState(true);
  const [ldetails, setLdetails] = useState([])

  const [visible, setVisible] = useState(false);
  const [showTextarea, setShowTextarea] = useState(false);
  const [showTextareaOb, setShowTextareaOb] = useState(false);
  const [errorCommentaire, setErrorCommentaire] = useState("");
  const [errorCommentaireob, setErrorCommentaireob] = useState("");
  const [errorCash, setErrorCash] = useState("");
  const [errorExcedant, setErrorExcedant] = useState("");
  const [montantTotal, setMontantTotal] = useState([])



  const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError, } = useFormErrorsHandle(data,
    {

      ID_SERVICES_TYPE_RAPPORT: {
        required: true,
      },
      // EXCEDANT:{
      //   decimal:true,
      //   alpha:true
      // }

    },
    {

      ID_SERVICES_TYPE_RAPPORT: {
        required: "Ce champ est obligatoire",
      },
      // EXCEDANT:{
      //   decimal:'Nombre réel uniquement',
      //   alpha:"Excedant n'existe pas"
      // }

    }
  );




  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("CODE_RAPPORT", data.CODE_RAPPORT);
        form.append("ID_SERVICES_TYPE_RAPPORT", data.ID_SERVICES_TYPE_RAPPORT?.code);
        const res = await fetchApi(`/rapportjournalier/rapportjournalier/InsertServiceRapport`, {
          method: "POST",
          body: form,
        });
        dispacth(
          setToastAction({
            severity: "success",
            summary: "Service ajoutée",
            detail: "Le service a bien été ajouté au rapport.",
            life: 3000,
          })
        );
        FindListeDetailsrapportJournalier()
        FindOneRapportjournalier()
        fetchtypeserviceRapp()

        setData({
          ID_SERVICES_TYPE_RAPPORT: "",
        });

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


  useEffect(() => {
    document.title = "Détail du rapport journalier"
    dispacth(setBreadCrumbItemsAction([
      {
        path: 'journalier',
        name: 'Rapport journalier'
      },
      {
        path: 'journalier_detail_pagedetail',
        name: 'Détail du rapport journalier'
      },
    ]));
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);



  //liste des rapports journalier par rapport a l'identifiant Id
  const FindOneRapportjournalier = useCallback(async () => {
    try {
      const baseurl = idrls ? `/rapportjournalier/rapportjournalier/FindRapportJournalierById/${idrls}` : `/rapportjournalier/rapportjournalier/FindRapportJournalierById/${ID_RAPPORT_JOURNALIER}`;
      var url = await fetchApi(baseurl);
      const res = url
      const cmde = res.result;

      setMontantTotal(cmde.MontanttotalData)
      setModes(cmde.OneRapportJournalId);

      setData({
        CODE_RAPPORT: cmde.OneRapportJournalId.CODE_RAPPORT
      });
    } catch (error) {
      console.log(error);
    }
    finally {
      setLoading(false);
    }
  }, [idrls, ID_RAPPORT_JOURNALIER]);

  useEffect(() => {
    FindOneRapportjournalier()
  }, [idrls, ID_RAPPORT_JOURNALIER])


  //liste les  details des rapport journaliers
  const FindListeDetailsrapportJournalier = useCallback(async () => {
    try {
      // setLoading(true);
      const baseurl = idrls ? `/rapportjournalier/rapportjournalier/FindListedetailrapportjournalier/${idrls}` : `/rapportjournalier/rapportjournalier/FindListedetailrapportjournalier/${ID_RAPPORT_JOURNALIER}`;
      var url = await fetchApi(baseurl);
      const res = url

      setLdetails(res.result.Ldetail_rapport);
      setSelectedItems(res.result.Ldetail_rapport)
      setSelectAll(true)

    } catch (error) {
      console.log(error);
    }
  }, [idrls, ID_RAPPORT_JOURNALIER]);

  useEffect(() => {
    FindListeDetailsrapportJournalier()
  }, [idrls, ID_RAPPORT_JOURNALIER])


  // Liste déroulante des types de service rapports 
  const fetchtypeserviceRapp = useCallback(async () => {
    try {
      // const res = await fetchApi(`/rapportjournalier/typeserviceRapport/findAll?rows=100000&israpport=0&`);
      const res = await fetchApi(`/rapportjournalier/typeserviceRapport/findAll?rows=100000&`);
      const updatedtypeServRappp = res.result.data.map((medic) => ({
        name: medic?.DESCRIPTION,
        code: medic.ID_SERVICES_TYPE_RAPPORT,
      }));
      setSelectSericeRapport(updatedtypeServRappp);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchtypeserviceRapp();
  }, []);


  //Fonction pour supprimer la ligne de detail rapport
  const handleDeleteItems = async (itemsIds) => {
    try {
      const form = new FormData();
      form.append("ids", JSON.stringify(itemsIds));
      const res = await fetchApi("/rapportjournalier/rapportjournalier/deleteItems", {
        method: "POST",
        body: form,
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Supprimé',
          detail: "La ligne du détail de rapport a été supprimé avec succès",
          life: 3000,
        })
      );
      FindListeDetailsrapportJournalier()
      FindOneRapportjournalier()
      fetchtypeserviceRapp()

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

  const handleDelete = (e, itemsIds) => {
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




  const handleValiderRapport = (e) => {
    e.preventDefault();
    setShowTextarea(true); // Afficher le textarea
  };
  const handleRetour = () => {
    setShowTextarea(false); // Masquer le textarea
  };

  const handleValiderObservation = (e) => {
    e.preventDefault();
    setShowTextareaOb(true); // Afficher le textarea
  };
  const handleRetourOb = () => {
    setShowTextareaOb(false); // Masquer le textarea
  };


  // 🔹 Fonction de validation pour CASH (accepter uniquement les nombres)
  const isValidCashInput = (value) => {
    const regex = /^[0-9]*\.?[0-9]*$/; // Accepte uniquement les nombres avec une option de décimale
    return regex.test(value);
  };



  // 🔹 Gestion de la modification du champ COMMENTAIRE
  const handleChangeData = (e) => {
    setData({ ...data, COMMENTAIRES: e.target.value });
    setErrorCommentaire(""); // Réinitialiser l'erreur
  };

  // 🔹 Gestion de la modification du champ COMMENTAIRE_observation
  const handleChangeDataCommTOb = (e) => {
    setData({ ...data, COMMENTAIRE_VALID: e.target.value });
    setErrorCommentaireob(""); // Réinitialiser l'erreur
  };



  // 🔹 Gestion de la modification du champ CASH
  const handleChangeDataCash = (e) => {
    const value = e.target.value;
    if (isValidCashInput(value)) {
      setData({ ...data, CASH: value });
      setErrorCash(""); // Réinitialiser l'erreur si valide
    } else {
      setErrorCash("Seuls les nombres sont autorisés !");
    }
  };

  // 🔹 Gestion de la modification du champ Excedant
  const handleChangeDataExcedant = (e) => {
    const value = e.target.value;
    if (isValidCashInput(value)) {
      setData({ ...data, EXCEDANT: value });
      setErrorExcedant(""); // Réinitialiser l'erreur si valide
    } else {
      setErrorExcedant("Nombre réel uniquement !");
    }
  };

  // const [errorExcedant, setErrorExcedant] = useState("");

  // 🔹 Fonction de validation et soumission
  const modifierData = async (e, id) => {
    e.preventDefault(); // Empêcher le rechargement de la page

    let hasError = false;

    if (!data.COMMENTAIRES) {
      setErrorCommentaire("Le commentaire est obligatoire");
      hasError = true;
    }

    if (!data.CASH) {
      setErrorCash("Le cash est obligatoire");
      hasError = true;
    }

    if (!isValidCashInput(data.CASH)) {
      setErrorCash("Seuls les nombres sont autorisés !");
      hasError = true;
    }

    if (hasError) return; // 🔹 Stopper l'exécution si une erreur est détectée

    try {
      const form = new FormData();
      form.append("COMMENTAIRES", data.COMMENTAIRES);
      form.append("CASH", data.CASH);
      form.append("EXCEDANT", data.EXCEDANT);
      const res = await fetchApi(`/rapportjournalier/rapportjournalier/ValiderRapport/${id}`, {
        method: "PUT",
        body: form,
      });

      dispacth(
        setToastAction({
          severity: "success",
          summary: "Rapport validée",
          detail: "Le Rapport  a été validée avec succès",
          life: 3000,
        })
      );

      setData({ COMMENTAIRES: "", CASH: "" }); // Réinitialiser les champs après validation
      FindOneRapportjournalier()
    } catch (error) {
      console.error("Erreur lors de la modification :", error);
    }
  };


  const modifierDataob = async (e, id) => {
    e.preventDefault(); // Empêcher le rechargement de la page

    let hasError = false;

    if (!data.COMMENTAIRE_VALID) {
      setErrorCommentaireob("Le commentaire est obligatoire");
      hasError = true;
    }



    if (hasError) return; // 🔹 Stopper l'exécution si une erreur est détectée

    try {
      const form = new FormData();
      form.append("COMMENTAIRE_VALID", data.COMMENTAIRE_VALID);
      const res = await fetchApi(`/rapportjournalier/rapportjournalier/ValiderRapport/${id}`, {
        method: "PUT",
        body: form,
      });

      dispacth(
        setToastAction({
          severity: "success",
          summary: "Rapport validée",
          detail: "Le Rapport  a été validée avec succès",
          life: 3000,
        })
      );

      setData({ COMMENTAIRES: "", CASH: "" }); // Réinitialiser les champs après validation
      FindOneRapportjournalier()
    } catch (error) {
      console.error("Erreur lors de la modification :", error);
    }
  };


  // fonction pour l'annulation de la rpport journalier
  const handleAnnuler = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Annuler le rapport ",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment annuler le rapport ?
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
      const res = await fetchApi(`/rapportjournalier/rapportjournalier/AnnulationDurapport/${id}`, {
        method: "get",
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Annuler le rapport',
          detail: "L'annulation du rapport a bien été fait succès",
          life: 3000,
        })
      );
      FindOneRapportjournalier()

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



  //Validation de l'observation'
  const handleValidationObservation = (e, itemsIds) => {

    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Valider l'observation",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment valider l'observation du rapport ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleValidationObservationItems(itemsIds);
      },
    });
  };




  const handleValidationObservationItems = async (id) => {
    try {
      const res = await fetchApi(`/rapportjournalier/rapportjournalier/ObservationRpport/${id}`, {
        method: "get",
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Rapport Observé',
          detail: "Le rapport a bien été observé avec succès.",
          life: 3000,
        })
      );
      FindOneRapportjournalier()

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




  const invalidClass = (name) => (hasError(name) ? "is-invalid" : "");


  // 🔹 Convertir en nombres et gérer les valeurs null
  const sumValues = (array) => {
    return array
      .filter(value => value !== null && value !== undefined) // Supprime les null et undefined
      .reduce((total, value) => total + parseFloat(value || 0), 0) // Somme des valeurs
      .toLocaleString('fr-FR') + "Fbu";
  };


  // 🔹 Calcul des sommes
  const dettepaye = sumValues(ldetails.map(data => data?.DETTE_PAYE));
  const detteoctroye = sumValues(ldetails.map(data => data?.DETTE_OCTROYE));
  const dettepayehospMatern = sumValues(ldetails.map(data => data?.DETTE_PAYE_HOSPMATERN));
  const detteoctroyehospMatern = sumValues(ldetails.map(data => data?.DETE_OCTROYE_HOSPMATER));
  const totalhorsHopit = sumValues(ldetails?.map(data => data?.HORS_HOSP));
  const totalHopitMatern = sumValues(ldetails?.map(data => data?.HOSP_MATERNITE));
  // 🔹 Footer PrimeReact corrigé

  const footerGroup = (
    <ColumnGroup>
      <Row>
        <Column footer="Totals" footerStyle={{ fontSize: '14px' }} />
        <Column footer={totalhorsHopit} />
        <Column footer={totalHopitMatern} />
        {modes.ETAT_RAPPORT != ETAT_RAPPORT.EN_COURS_RAPPORTER ? null : <Column footer='' />}

      </Row>
      <Row>
        <Column footer="Dette octroyée" footerStyle={{ fontSize: '14px' }} />
        <Column footer={detteoctroye} />
        <Column footer={detteoctroyehospMatern} />
        {modes.ETAT_RAPPORT != ETAT_RAPPORT.EN_COURS_RAPPORTER ? null : <Column footer='' />}
      </Row>
      <Row>
        <Column footer="Dette payée" footerStyle={{ fontSize: '14px' }} />
        <Column footer={dettepaye} />
        <Column footer={dettepayehospMatern} />
        {modes.ETAT_RAPPORT != ETAT_RAPPORT.EN_COURS_RAPPORTER ? null : <Column footer='' />}
      </Row>


    </ColumnGroup>
  );





  return (
    <>
      {/* <ConfirmDialog /> */}
      {isSubmitting ? <Loading /> : null}
      <Dialog
        headerStyle={{ backgroundColor: '#ecc5c5', backgroundSize: 'cover' }}
        headerClassName="text-black"
        header="Détails"
        visible={visible}
        style={{ width: '50vw' }}
        onHide={() => { if (!visible) return; setVisible(false); }}>
        <p className="m-0">
          {modes.COMMENTAIRES}
        </p>
      </Dialog>

      <div className="px-4 py-3 main_content bg-white has_footer">
        <div className="row">
          <div className="d-flex align-items-center justify-content-between w-100">
            <div className="row">
              <div className="d-flex align-items-center justify-content-between ">
                <div className="card  is-mobile d-flex round-indicator hide-on-mobile " style={{ padding: 0 }} >
                  <Image
                    src={commande}
                    alt="Image"
                    imageClassName="rounded-4 object-fit-cover hide-on-mobile"
                    imageStyle={{ width: "150px", height: "150px" }}

                  />
                </div>

                <div className=" ml-2 mb-5 " id="no-margin-left">
                  <div className="row">
                    <div className="d-flex  ">
                      <label className="label mb-1"> Réf.rapport </label>
                      <div className=""> </div>
                      <span className="font-bold px-4">: {modes?.CODE_RAPPORT}</span>
                    </div>
                  </div>
                  <div className="row ">
                    <div className="d-flex ">
                      <label className="label mb-1 ">Auteur</label>
                      <div className=""></div>
                      <span className="font-bold px-6 ml-2">: {modes?.utilisateur_rappoter ? modes?.utilisateur_rappoter?.NOM + ` ` + modes?.utilisateur_rappoter?.PRENOM : '-'}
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
                navigate("/journalier");
              }}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-code" viewBox="0 0 16 16">
                <path d="M5.854 4.854a.5.5 0 1 0-.708-.708l-3.5 3.5a.5.5 0 0 0 0 .708l3.5 3.5a.5.5 0 0 0 .708-.708L2.707 8zm4.292 0a.5.5 0 0 1 .708-.708l3.5 3.5a.5.5 0 0 1 0 .708l-3.5 3.5a.5.5 0 0 1-.708-.708L13.293 8z" />
              </svg>
            </Button>
          </div>
        </div>

        <div className="row">
          <div className="d-flex align-items-center justify-content-between w-100">
            <div> </div>
            {modes?.ETAT_RAPPORT ?
              <div
                className="d-flex align-items-center py-1 px-2 rounded  text-center w-max"
                style={{
                  backgroundColor: etatRapportjournalierColor(
                    modes.ETAT_RAPPORT
                  ).backgroundColor,
                  color: etatRapportjournalierColor(
                    modes.ETAT_RAPPORT
                  ).textColor,
                }}
              >
                <span
                  className="mb-1"
                  dangerouslySetInnerHTML={{
                    __html: etatRapportjournalierColor(
                      modes.ETAT_RAPPORT
                    ).icon,
                  }}
                />

                <span className="ml-1" style={{ fontSize: 13 }}>
                  {modes.ETAT_RAPPORT == ETAT_RAPPORT.EN_COURS_RAPPORTER ? "En cours de rédaction du rapport" :
                    modes.ETAT_RAPPORT == ETAT_RAPPORT.RAPPORTER ? 'Rapport validé' : modes.ETAT_RAPPORT == ETAT_RAPPORT.CONSULTER ? 'Rapport observé' :
                      modes.ETAT_RAPPORT == ETAT_RAPPORT.ANNULER ? 'Rapport annulé' : "-"}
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
                  <label className="label mb-1"> Consultant</label>
                </div>
                <div className="col-sm">:
                  <span className="font-bold">
                    {modes?.utilisateur_consulter ? modes?.utilisateur_consulter?.NOM + ` ` + modes?.utilisateur_consulter?.PRENOM : '-'}
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-3">
                  <label className="label mb-1"> Date début</label>
                </div>
                <div className="col-sm">:
                  <span className="font-bold">
                    {moment(modes?.DATE_DEBUT).format("DD/MM/YYYY HH:mm ")}
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-3">
                  <label className="label mb-1"> Date fin</label>
                </div>
                <div className="col-sm">:
                  <span className="font-bold">
                    {moment(modes?.DATE_FIN).format("DD/MM/YYYY HH:mm ")}
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />



            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-3">
                  <label className="label mb-1"> Commentaire</label>
                </div>
                <div className="col-sm">:
                  <span className="font-bold">
                    {modes?.COMMENTAIRES ? (
                      <span className="cursor-pointer " onClick={() => setVisible(true)}>
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-info-circle-fill" viewBox="0 0 16 16">
                          <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2" />
                        </svg>
                        détails
                      </span>
                    ) : '-'}
                  </span>
                </div>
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
                  {montantTotal ? parseFloat(montantTotal).toLocaleString('fr-FR') : 0} Fbu
                </span> </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Total </label>
                </div>
                <div className="col-sm">: <span className="font-bold">
                  {modes?.TOTAL ? parseFloat(modes?.TOTAL).toLocaleString('fr-FR') : 0} Fbu
                </span> </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Dette octroyé</label>
                </div>
                <div className="col-sm">: <span className="font-bold">
                  {modes?.DETTE_OCTROYEE ? parseFloat(modes?.DETTE_OCTROYEE).toLocaleString('fr-FR') : 0} Fbu
                </span> </div>

              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Dette payé</label>
                </div>
                <div className="col-sm">: <span className="font-bold">
                  {modes?.DETTE_PAYEE ? parseFloat(modes?.DETTE_PAYEE).toLocaleString('fr-FR') : 0} Fbu
                </span> </div>

              </div>
            </div>
            <hr className="mt-1" />
            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Cash deposé</label>
                </div>
                <div className="col-sm">: <span className="font-bold">
                  {modes?.CASH ? parseFloat(modes?.CASH).toLocaleString('fr-FR') : 0} Fbu
                </span> </div>

              </div>
            </div>
            <hr className="mt-1" />
            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Excédent</label>
                </div>
                <div className="col-sm">: <span className="font-bold">
                  {modes?.EXCEDANT ? parseFloat(modes?.EXCEDANT).toLocaleString('fr-FR') : 0} Fbu
                </span> </div>

              </div>
            </div>
            <hr className="mt-1" />
          </div>

        </div>

        <div className=" rounded my-2 pr-1 bg-white">
          <h6>Détails du rapport journalier</h6>
          <DataTable
            value={ldetails}
            editMode="row"
            size="small"
            showGridlines
            dataKey="ID_DETAILREQUISITION"
            emptyMessage="Aucun détail de rapport journalier trouvé"
            resizableColumns
            footerColumnGroup={ldetails == 0 ? '' : footerGroup}
          >

            <Column
              field="DESCRIPTION"
              header="Services"
              headerStyle={{ fontSize: 14 }}
              body={item => item?.typeservicesRapp?.DESCRIPTION}

            />

            <Column
              field="HORS_HOSP"
              header="Hors hospitalisation"
              headerStyle={{ fontSize: 14 }}
              body={(item) => {
                return (
                  <span>{item?.HORS_HOSP ? parseFloat(item?.HORS_HOSP).toLocaleString('fr-FR') : 0} Fbu</span>
                );
              }}
            />

            <Column
              field="HOSP_MATERNITE"
              header="Hospitalisation et Maternité"
              headerStyle={{ fontSize: 14 }}
              body={(item) => {
                return (
                  <span>{item.HOSP_MATERNITE ? parseInt(item.HOSP_MATERNITE).toLocaleString('fr-FR') : 0} Fbu</span>
                );
              }}
            />

            {modes.ETAT_RAPPORT == ETAT_RAPPORT.EN_COURS_RAPPORTER ? (
              <Column
                rowEditor
                body={(rowData, options) => (
                  <>
                    <Button
                      icon={
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash3" viewBox="0 0 16 16">
                          <path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5M11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1zm1.958 1-.846 10.58a1 1 0 0 1-.997.92h-6.23a1 1 0 0 1-.997-.92L3.042 3.5zm-7.487 1a.5.5 0 0 1 .528.47l.5 8.5a.5.5 0 0 1-.998.06L5 5.03a.5.5 0 0 1 .47-.53Zm5.058 0a.5.5 0 0 1 .47.53l-.5 8.5a.5.5 0 1 1-.998-.06l.5-8.5a.5.5 0 0 1 .528-.47M8 4.5a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-1 0V5a.5.5 0 0 1 .5-.5" />
                        </svg>
                      }
                      style={{ padding: "2px" }}
                      className="p-button-text p-button-outlined"
                      severity="danger"
                      onClick={(e) => handleDelete(e, [rowData.ID_DETAIL_RAPPORT_JOURNALIER])}
                    />

                  </>
                )}
              />
            ) : null}

          </DataTable>
        </div>

        <form className="form w-100  mt-5 mb-5" onSubmit={handleSubmit}>
          {modes.ETAT_RAPPORT == ETAT_RAPPORT.EN_COURS_RAPPORTER ?
            (
              <>
                {!showTextareaOb ? (
                  <>
                    {!showTextarea ? (
                      <>
                        <h6>Formulaire de détail du rapport journalier</h6>
                        <div className="form-group mt-5 ">
                          <div className="row ">
                            <div className="col-sm col-sm-3 " style={{ display: "none" }}>
                              <label htmlFor="CODE_RAPPORT" className="label mb-0">
                                Référence
                              </label>
                              <InputText
                                type="text"
                                placeholder="Ecrire la numero commande"
                                id="CODE_RAPPORT"
                                name="CODE_RAPPORT"
                                value={data.CODE_RAPPORT}
                                onChange={handleChange}
                                onBlur={checkFieldData}
                                className={`w-100 ${hasError("CODE_RAPPORT") ? "p-invalid" : ""}`}
                                readOnly
                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                {hasError("CODE_RAPPORT") ? getError("CODE_RAPPORT") : ""}
                              </div>
                            </div>

                            <div className="col-sm" id="">
                              <label htmlFor="ID_SERVICES_TYPE_RAPPORT" className="label mb-0">
                                Service
                              </label>
                              <Dropdown
                                value={data.ID_SERVICES_TYPE_RAPPORT}
                                options={selectSericeRapport}
                                onChange={(e) => setValue("ID_SERVICES_TYPE_RAPPORT", e.value)}
                                optionLabel="name"
                                id="ID_SERVICES_TYPE_RAPPORT"
                                filter
                                filterBy="name"
                                placeholder="Sélectionner le service"
                                emptyFilterMessage="Aucun élément trouvé"
                                emptyMessage="Aucun élément trouvé"
                                name="ID_SERVICES_TYPE_RAPPORT"
                                onHide={() => {
                                  checkFieldData({ target: { name: "ID_SERVICES_TYPE_RAPPORT" } });
                                }}
                                className={`w-100 ${hasError("ID_SERVICES_TYPE_RAPPORT") ? "p-invalid" : ""}`}
                                showClear

                              />
                              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                {hasError("ID_SERVICES_TYPE_RAPPORT") ? getError("ID_SERVICES_TYPE_RAPPORT") : ""}
                              </div>
                            </div>


                            <div className=" col-sm  ">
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
                      </>
                    ) : (
                      <>

                        <div className="row">
                          <div className="col-sm ">
                            <label htmlFor="CASH" className="label mb-0">Cash</label>
                            <InputText
                              type="text"
                              placeholder="Écrire le montant depose"
                              id="CASH"
                              name="CASH"
                              value={data.CASH}
                              onChange={handleChangeDataCash}
                              className={`w-100 ${errorCash ? "p-invalid" : ""}`}
                            />
                            <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {errorCash}
                            </div>
                          </div>

                          <div className="col-sm  " >
                            <label htmlFor="EXCEDANT" className="label mb-0">
                              Excédent
                            </label>
                            <InputText
                              type="text"
                              placeholder="Ecrire l'excédent"
                              id="EXCEDANT"
                              name="EXCEDANT"
                              value={data.EXCEDANT}
                              onChange={handleChangeDataExcedant}
                              className={`w-100 ${errorExcedant ? "p-invalid" : ""}`}
                            />
                            <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                              {errorExcedant}
                            </div>
                          </div>

                        </div>
                        <div className="col-sm-8 w-100">
                          <label htmlFor="COMMENTAIRES" className="label mb-0">Commentaire</label>
                          <InputTextarea
                            placeholder="Écrire la commentaire"
                            id="COMMENTAIRES"
                            name="COMMENTAIRES"
                            value={data.COMMENTAIRES}
                            onChange={handleChangeData}
                            rows={5}
                            cols={30}
                            className={`w-100 ${errorCommentaire ? "p-invalid" : ""}`}
                          />
                          <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                            {errorCommentaire}
                          </div>
                        </div>

                      </>
                    )}

                  </>
                ) : (
                  <>
                    <div className="col-sm-8 w-100">
                      <label htmlFor="COMMENTAIRE_VALID" className="label mb-0">Commentaire observation</label>
                      <InputTextarea
                        placeholder="Écrire la commentaire"
                        id="COMMENTAIRE_VALID"
                        name="COMMENTAIRE_VALID"
                        value={data.COMMENTAIRE_VALID}
                        onChange={handleChangeDataCommTOb}
                        rows={5}
                        cols={30}
                        className={`w-100 ${errorCommentaireob ? "p-invalid" : ""}`}
                      />
                      <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {errorCommentaireob}
                      </div>
                    </div>

                  </>
                )}

              </>) : null}

        
        </form >

        <div style={{ position: "absolute", bottom: 0, right: 0 }} className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white">
          {modes.ETAT_RAPPORT == ETAT_RAPPORT.EN_COURS_RAPPORTER
            ?
            <>

              {!showTextarea ? (
                <>
                  <Button
                    className="mt-3 ml-3 button-mobile"
                    size="small"

                    onClick={(e) => {
                      handleAnnuler(e, ID_RAPPORT_JOURNALIER ? ID_RAPPORT_JOURNALIER : idrls);
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-x-lg" viewBox="0 0 16 16">
                      <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8z" />
                    </svg>
                    <span className="ml-1" style={{ fontWeight: 'bold' }}>Annuler</span>

                  </Button>

                  {ldetails.length == 0 ? (
                    <>
                      <Button
                        className="mt-3 ml-3 button-mobile"
                        size="small"
                        onClick={handleValiderRapport}
                        disabled
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-check-lg" viewBox="0 0 16 16">
                          <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z" />
                        </svg>
                        <span className="ml-1" >Valider le rapport</span>

                      </Button>
                    </>
                  ) : (<>
                    <Button
                      className="mt-3 ml-3 button-mobile"
                      size="small"
                      onClick={handleValiderRapport}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-check-lg" viewBox="0 0 16 16">
                        <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z" />
                      </svg>
                      <span className="ml-1" >Valider le rapport</span>

                    </Button>
                  </>)}


                </>
              ) : (
                <>
                  <Button
                    className=" mt-3 ml-3 button-mobile "
                    size="small"
                    type="submit"
                    onClick={(e) => {
                      modifierData(e, ID_RAPPORT_JOURNALIER ? ID_RAPPORT_JOURNALIER : idrls)
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-check-all" viewBox="0 0 16 16">
                      <path d="M8.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L2.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093L8.95 4.992zm-.92 5.14.92.92a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 1 0-1.091-1.028L9.477 9.417l-.485-.486z" />
                    </svg>
                    <span className="ml-1" >Confirmer</span>
                  </Button>

                  <Button
                    className=" mt-3 ml-3 button-mobile "
                    size="small"
                    onClick={handleRetour}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-caret-left-fill" viewBox="0 0 16 16">
                      <path d="m3.86 8.753 5.482 4.796c.646.566 1.658.106 1.658-.753V3.204a1 1 0 0 0-1.659-.753l-5.48 4.796a1 1 0 0 0 0 1.506z" />
                    </svg>
                    <span className="ml-1" >Retour</span>
                  </Button>
                </>
              )}

            </>
            :
            (
              <>
                <div className="" style={{ marginTop: '55px' }}></div>
              </>

            )}

          {modes.ETAT_RAPPORT == ETAT_RAPPORT.EN_COURS_RAPPORTER || modes.ETAT_RAPPORT == ETAT_RAPPORT.ANNULER || modes.ETAT_RAPPORT == ETAT_RAPPORT.CONSULTER ? null : (
            <>
              {user.ID_PROFIL == PROFILS.ADMIN || user.ID_PROFIL == PROFILS.SUPERADMIN ? (
              <>
                {!showTextareaOb ? (
                  <>
                    {ldetails.length == 0 ? (
                      <>
                        <Button
                          className="mt-3 ml-3 button-mobile"
                          size="small"
                          onClick={handleValiderObservation}
                          disabled
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-check-lg" viewBox="0 0 16 16">
                            <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z" />
                          </svg>
                          <span className="ml-1">Valider l'Observation</span>

                        </Button>
                      </>
                    ) : (<>
                      <Button
                        className="mt-3 ml-3 button-mobile"
                        size="small"
                        onClick={(e) => {
                          handleValidationObservation(e, ID_RAPPORT_JOURNALIER ? ID_RAPPORT_JOURNALIER : idrls);
                        }}
                        // onClick={handleValiderObservation}
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-check-lg" viewBox="0 0 16 16">
                          <path d="M12.736 3.97a.733.733 0 0 1 1.047 0c.286.289.29.756.01 1.05L7.88 12.01a.733.733 0 0 1-1.065.02L3.217 8.384a.757.757 0 0 1 0-1.06.733.733 0 0 1 1.047 0l3.052 3.093 5.4-6.425z" />
                        </svg>
                        <span className="ml-1">Valider l'Observation</span>

                      </Button>
                    </>)}


                  </>
                ) : (
                  <>
                    <Button
                      className=" mt-3 ml-3 button-mobile "
                      size="small"
                      type="submit"
                      onClick={(e) => {
                        modifierDataob(e, ID_RAPPORT_JOURNALIER ? ID_RAPPORT_JOURNALIER : idrls);
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-check-all" viewBox="0 0 16 16">
                        <path d="M8.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L2.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093L8.95 4.992zm-.92 5.14.92.92a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 1 0-1.091-1.028L9.477 9.417l-.485-.486z" />
                      </svg>
                      <span className="ml-1" >Confirmer</span>
                    </Button>

                    <Button
                      className=" mt-3 ml-3 button-mobile "
                      size="small"
                      onClick={handleRetourOb}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-caret-left-fill" viewBox="0 0 16 16">
                        <path d="m3.86 8.753 5.482 4.796c.646.566 1.658.106 1.658-.753V3.204a1 1 0 0 0-1.659-.753l-5.48 4.796a1 1 0 0 0 0 1.506z" />
                      </svg>
                      <span className="ml-1" >Retour</span>
                    </Button>
                  </>
                )}
              </>
              ) : null} 

            </>
          )}

        </div>
      </div >
    </>
  );
}

























