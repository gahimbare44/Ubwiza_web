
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
import commande from '../../../public/images/requisition.png'
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { ConfirmDialog, confirmDialog } from 'primereact/confirmdialog';
import { Dialog } from "primereact/dialog";
import statutRequisColor from "../../helpers/statutRequisColor";
import STATUT_REQUIS from "../../constants/STATUT_REQUIS";
import { userSelector } from "../../store/selectors/userSelector";
import { InputTextarea } from "primereact/inputtextarea";
import statutComdeMedicaColor from "../../helpers/statutComdeAccessColor";
import { decodeId } from "../../utils/IdEncryption";
import STATUT_COMDE_ACCESS from "../../constants/STATUT_COMDE_ACCESS";


const initialForm = {
  NUMERO_COMMANDE: '',
  selectedProduct: '',
  QUANTITECOMMANDEE: '',
  PRIXUNITAIRE: '',
  PRIX_VENTE_UNITAIRE: '',
  COMMENTAIRES: ''
};
export default function Commande_Details_com_page() {
  const dispacth = useDispatch();
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get('id');
  const idrls = decodeId(id)
  const { ID_COMMANDE: encodedStr } = useParams();
  const ID_COMMANDE = decodeId(encodedStr)
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const user = useSelector(userSelector)
  // const [selectMedicament_stock, setSelectMedicament_stock] = useState([]);
  // const [selectMedicament_stockEdit, setSelectMedicament_stockEdit] = useState([]);

  const [selectAccessoire_stock, setSelectAccessoire_stock] = useState([]);
  const [selectAccessoire_stockEdit, setSelectAccessoire_stockEdit] = useState([]);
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

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedPrixUnitaire, setSelectedPrixUnitaire] = useState(null);
  const [selectedQuantite, setSelectedQuantite] = useState(null);
  const [selectedPrixVenteUnitaire, setSelectedPrixVenteUnitaire] = useState(null);


  const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError, } = useFormErrorsHandle({ ...data, selectedProduct },
    {

      selectedProduct: {
        required: true,
      },
      QUANTITECOMMANDEE: {
        // required: true,
      },

      PRIXUNITAIRE: {
        // required: true,
        alpha: true

      },
      COMMENTAIRES: {
        required: dropdownVisible ? true : false,
        alpha: true
      }


    },
    {

      selectedProduct: {
        required: "Ce champ est obligatoire",
      },

      QUANTITECOMMANDEE: {
        // required: "Ce champ est obligatoire",

      },

      PRIXUNITAIRE: {
        // required: "Ce champ est obligatoire",
        alpha: "Le prix unitaire est invalide"
      },
      COMMENTAIRES: {
        required: "Ce champ est obligatoire",
        alpha: "La note est invalide"
      }

    }
  );




  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("QUANTITECOMMANDEE", selectedQuantite.trim());
        form.append("NUMERO_COMMANDE", data.NUMERO_COMMANDE);
        form.append("ID_ACCESSOIRES", selectedProduct?.code);
        form.append("PRIXUNITAIRE", selectedPrixUnitaire.trim());
        form.append("PRIX_VENTE_UNITAIRE", selectedPrixVenteUnitaire);
        const res = await fetchApi(`/produit/commande/InsertMedicdetailsComm`, {
          method: "POST",
          body: form,
        });
        dispacth(
          setToastAction({
            severity: "success",
            summary: "Accessoire ajoutée",
            detail: "L' accessoire a bien été  ajoutée dans une commande ",
            life: 3000,
          })
        );
        FindListeDetailsrequis()
        FindOneRequis()
        fetchAccessoires()

        // setData({
        //   QUANTITECOMMANDEE: "",
        //   PRIXUNITAIRE: "",
        // });
        setSelectedPrixUnitaire("");
        setSelectedProduct(null);
        setSelectedQuantite("");
        setSelectedPrixVenteUnitaire("");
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
    document.title = "Détail commande"
    dispacth(setBreadCrumbItemsAction([
      {
        path: 'commande',
        name: 'Commande'
      },
      {
        path: 'commande_detail_pagedetail',
        name: 'Détail commande'
      },
    ]));
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);



  //liste les data listes commandes des accessoire
  const FindOneRequis = useCallback(async () => {
    try {
      const baseurl = idrls ? `/produit/commande/findOnecommandeId/${idrls}` : `/produit/commande/findOnecommandeId/${ID_COMMANDE}`;
      var url = await fetchApi(baseurl);
      const res = url
      const cmde = res.result;
      //console.log(baseurl);
      //console.log(cmde, 'ggdgdfdgdgsgsgsg');
      setModes(cmde);

      setData({
        IDFOURNISSEUR: { name: cmde.fournisseurs.NOM_COMPLET, code: cmde.fournisseurs.IDFOURNISSEUR },
        NUMERO_COMMANDE: cmde.NUMERO_COMMANDE
      });
    } catch (error) {
      console.log(error);
    }
    finally {
      setLoading(false);
    }
  }, [idrls, ID_COMMANDE]);

  useEffect(() => {
    FindOneRequis()
  }, [idrls, ID_COMMANDE])



  //liste les data details de requisitions
  const FindListeDetailsrequis = useCallback(async () => {
    try {
      setLoading(true);
      const baseurl = idrls ? `/produit/commande/findlistedetailCommande/${idrls}` : `/produit/commande/findlistedetailCommande/${ID_COMMANDE}`;
      var url = await fetchApi(baseurl);
      const res = url
      setLdetails(res.result);
      setSelectedItems(res.result)
      setSelectAll(true)

    } catch (error) {
      console.log(error);
    }
    finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    FindListeDetailsrequis()
  }, [])



  // Liste déroulante des accessoires requisitionnes qu'on peut commande

  const fetchAccessoires = useCallback(async () => {
    if (!modes.ID_REQUISITION) return;

    try {
      const res = await fetchApi(
        `/produit/requisition/fetchAlldetailsrequis?rows=100000&idrequisition=${modes.ID_REQUISITION}`
      );

      if (res?.result?.data) {
        const updatedAccess = res.result.data.map((access) => ({
          name: access.stockaccessoires.accessoires?.NOM_ACCESSOIRE || "Inconnu",
          code: access.ID_DETAILREQUISITION,
          prix_achat: access.PRIX_UNITAIRE || 0,
          quantite: access.QUANTITE_DEMANDE || 0,
          prixvente: access.PRIX_VENTE_UNITAIRE || 0,
        }));

        setSelectAccessoire_stock(updatedAccess);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des médicaments :", error);
    }
  }, [modes.ID_REQUISITION]);

  useEffect(() => {
    fetchAccessoires();
  }, [modes.ID_REQUISITION]); 




  const fetchAccessoiresEdit = useCallback(async () => {
    if (!modes.ID_REQUISITION) return;

    try {
      const res = await fetchApi(
        `/produit/requisition/fetchAlldetailsrequis?rows=100000&idrequisition=${modes.ID_REQUISITION}`
      );

      if (res?.result?.data) {
        const updatedAccess = res.result.data.map((access) => ({
          name: access.stockaccessoires.accessoires?.NOM_ACCESSOIRE || "Inconnu",
          code: access.ID_DETAILREQUISITION,
          prix_achat: access.PRIX_UNITAIRE || 0,
          quantite: access.QUANTITE_DEMANDE || 0,
          prixvente: access.PRIX_VENTE_UNITAIRE || 0,
        }));

        setSelectAccessoire_stock(updatedAccess);
      }
    } catch (error) {
      console.error("Erreur lors de la récupération des médicaments :", error);
    }
  }, [modes.ID_REQUISITION]);

  useEffect(() => {
    fetchAccessoiresEdit();
  }, [modes.ID_REQUISITION]);

























  const handleProductChange = (e) => {
    setSelectedProduct(e.value);
    const product = e.value ? selectAccessoire_stock.find(prod => prod.code === e.value.code) : null;
    setSelectedPrixUnitaire(product ? product.prix_achat : '');
    setSelectedQuantite(product ? product.quantite : '');
    setSelectedPrixVenteUnitaire(product ? product.prixvente : '');
  };



  //Fonction pour supprimer la ligne de commande
  const handleDeleteItems = async (itemsIds) => {
    try {
      const form = new FormData();
      form.append("ids", JSON.stringify(itemsIds));
      const res = await fetchApi("/produit/commande/deleteItems", {
        method: "POST",
        body: form,
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Supprimé',
          detail: "La ligne du détail commande a été supprimé avec succès",
          life: 3000,
        })
      );
      FindListeDetailsrequis()
      FindOneRequis()
      fetchAccessoires()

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
  //Validation de la commande
  const handleEnvoyerCommdes = (e, itemsIds) => {

    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Envoi de la commande.",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment envoyer la commande pour effectuer la réception ?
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

  // reapprovisionner/commande/EnvoeCommande/:ID_COMMANDE


  const handleEnvoyerCommdesItems = async (id) => {
    try {
      const res = await fetchApi(`/produit/commande/EnvoeCommande/${id}`, {
        method: "get",
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Envoi de la commande.',
          detail: "L'envoi de la commande a été effectué avec succès.",
          life: 3000,
        })
      );
      FindOneRequis()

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
        code: catg.IDFOURNISSEUR,
      }));
      setFournisseurs(updatedFournisseurs);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchFournisseurs();
  }, []);



  //fonction pour modifier le fournisseurs
  const modifier = async () => {
    const form = new FormData();
    if (data.IDFOURNISSEUR?.code) {
      form.append("IDFOURNISSEUR", data.IDFOURNISSEUR?.code);
    }
    const baseurl = idrls ? `/produit/commande/updatefournisseurMedic/${idrls}` : `/produit/commande/updatefournisseurMedic/${ID_COMMANDE}`;
    const res = await fetchApi(baseurl, {
      method: "put",
      body: form,
    });

    const updatedModes = {
      ...modes,
      fournisseurs: { NOM_COMPLET: data.IDFOURNISSEUR?.name },

    };
    setModes(updatedModes);
    annuler();
    FindOneRequis()
  };




  //Rejeter la requisition
  const handleRejeterRequis = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Rejets de la réquisition ",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment rejeter la réquisition ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleRejeterRequisItems(itemsIds);
      },
    });
  };


  const handleRejeterRequisItems = async (id) => {
    try {
      // const res = await fetchApi(`/approv/commandeMP/renvoyerCommndeCompt/${id}`, {
      //   method: "get",
      // });
      const form = new FormData();
      form.append("COMMENTAIRES", data.COMMENTAIRES);
      const response = await fetchApi(`/produit/requisition/RejectionsRequis/${id}`, {
        method: "PUT",
        body: form,
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Rejets de la réquisition ',
          detail: "Le rejet de la réquisition a été effectué avec succès.",
          life: 3000,
        })
      );
      FindOneRequis()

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




  // fonction pour terminer la requisition
  const Terminerrequis = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Terminer la requision ",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment la requisition ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        TerminerrequisItems(itemsIds);
      },
    });
  };

  const TerminerrequisItems = async (id) => {
    try {
      const res = await fetchApi(`/produit/commande/termineeRequisition/${id}`, {
        method: "get",
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Terminer la requisition',
          detail: "La requision  a bien été terminee succès",
          life: 3000,
        })
      );
      FindOneRequis()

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



  // fonction pour l'annulation de la commande
  const handleAnnuler = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: '#ecc5c5', backgroundSize: 'cover' },
      headerClassName: "text-black",
      header: "Annuler la commande",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment annuler la commande ?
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


  // reapprovisionner/requisitionner/annulationCommande/:ID_COMMANDE
  const handleAnnulerItems = async (id) => {
    try {
      const res = await fetchApi(`/produit/commande/annulationCommande/${id}`, {
        method: "get",
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: 'Annuler la commande',
          detail: "L'annulation de la commande a bien été fait succès",
          life: 3000,
        })
      );
      FindOneRequis()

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
    const url = `/produit/commande/EditListeDetailscommande/${modifiedData.IDDETAILCOMMANDE}`;
    try {
      const res = await fetchApi(url, {
        method: "PUT",
        body: form,
      });
      FindListeDetailsrequis()
      FindOneRequis()
      fetchAccessoires()

    } catch (error) {
      console.error(error);
    }
  };


  const onRowEditComplete = (e) => {
    const { newData } = e;

    const modifiedData = {
      IDDETAILCOMMANDE: newData.IDDETAILCOMMANDE,
      ID_ACCESSOIRES: newData.ID_ACCESSOIRES,
      PRIXUNITAIRE: newData.PRIXUNITAIRE,
      QUANTITECOMMANDEE: newData.QUANTITECOMMANDEE
    };
    // Update selectedItems and ldetails arrays
    const newSelectedItems = selectedItems.map((c) => {
      if (c.IDDETAILCOMMANDE === newData.IDDETAILCOMMANDE) {
        return {
          ...c,
          ID_ACCESSOIRES: newData.ID_ACCESSOIRES,
          PRIXUNITAIRE: newData.PRIXUNITAIRE,
          QUANTITECOMMANDEE: newData.QUANTITECOMMANDEE
        };
      }
      return c;
    });

    const newLdetails = ldetails.map((c) => {
      if (c.IDDETAILCOMMANDE === newData.IDDETAILCOMMANDE) {
        return {
          ...c,
          ID_ACCESSOIRES: newData.ID_ACCESSOIRES,
          PRIXUNITAIRE: newData.PRIXUNITAIRE,
          QUANTITECOMMANDEE: newData.QUANTITECOMMANDEE
        };
      }
      return c;
    });

    setSelectedItems(newSelectedItems);
    setLdetails(newLdetails);
    saveModifiedDataToDatabase(modifiedData);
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


  const categoriesEditor = (options) => {
    const isSelected = selectedItems ? selectedItems.find(c => c.IDDETAILCOMMANDE === options.rowData.IDDETAILCOMMANDE) : false;
    if (!isSelected) {
      return <span>-</span>;
    } else {
      return (
        <div className="d-flex align-items-center">
          <Dropdown
            value={options?.rowData?.accessoiresrequis.ID_DETAILREQUISITION}
            options={selectAccessoire_stockEdit}
            onChange={(e) => {
              const value = e.target.value;
              options.rowData.accessoiresrequis ? options.rowData.accessoiresrequis.ID_DETAILREQUISITION = value : ''
              options.editorCallback(value);
            }}
            optionLabel="name"
            optionValue="code"
            placeholder="Sélectionner l'accessoire"
            className="w-full md:w-13rem mx-1 no-p"
          />
        </div>
      );
    }
  };

  const textEditor = (options) => {
    const isSelected = selectedItems ? selectedItems.find(c => c.ID_DETAILREQUISITION === options.rowData.ID_DETAILREQUISITION) : false;
    if (!isSelected) {
      return <span>-</span>;
    } else {
      return (
        <div className="d-flex align-items-center">
          <InputText
            type="text"
            value={options.rowData.QUANTITECOMMANDEE}
            onChange={(e) => {
              const value = e.target.value;
              options.rowData.QUANTITECOMMANDEE = value;
              options.editorCallback(value);
            }}
            className="p-inputtext-sm md:w-10rem"

          />
        </div>
      );
    }
  };


  const priceEditor = (options) => {
    const isSelected = selectedItems ? selectedItems.find((c) => c.ID_DETAILREQUISITION == options.rowData.ID_DETAILREQUISITION) : false;

    if (!isSelected) {
      return <span>-</span>;
    } else {
      return (
        <div className="d-flex align-items-center">
          <InputText
            type="text"
            value={options.rowData.PRIXUNITAIRE}
            onChange={(e) => {
              const value = e.target.value;
              options.rowData.PRIXUNITAIRE = value;
              options.editorCallback(value);
            }}

            className="p-inputtext-sm md:w-10rem"
          />
        </div>
      );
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
      {/* <ConfirmDialog /> */}
      {isSubmitting ? <Loading /> : null}
      {/* <Dialog header="Détails" visible={visible} style={{ width: '50vw' }} onHide={() => { if (!visible) return; setVisible(false); }}>
        <p className="m-0">
          {modes.COMMENTAIRES}
        </p>
      </Dialog> */}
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

                <div className="col-sm ml-4 " id="no-margin-left">
                  <div className="row d-flex align-items-center">
                    <div className="col-md-3 ">
                      <label className="label mb-1"> Ref&nbsp;</label>
                    </div>
                    <div className="col-sm d-flex align-items-center">:<span className="font-bold">{modes?.NUMERO_COMMANDE}</span> </div>
                  </div>
                  <div className="row d-flex align-items-center">
                    <div className="col-md-3 ">
                      <label className="label mb-1"> Auteur&nbsp;</label>
                    </div>
                    <div className="col-sm d-flex align-items-center">:<span className="font-bold">{modes?.utilisateurcomde?.NOM}&nbsp;{modes?.utilisateurcomde?.PRENOM}</span> </div>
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
                navigate("/commande");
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
            {modes?.statutcomdeaccessoires ?
              <div
                className="d-flex align-items-center py-1 px-2 rounded  text-center w-max"
                style={{
                  backgroundColor: statutComdeMedicaColor(
                    modes.statutcomdeaccessoires?.IDSTATUT_CMD_ACCESSOIRES
                  ).backgroundColor,
                  color: statutComdeMedicaColor(
                    modes.statutcomdeaccessoires?.IDSTATUT_CMD_ACCESSOIRES
                  ).textColor,
                }}
              >
                <span
                  className="mb-1"
                  dangerouslySetInnerHTML={{
                    __html: statutComdeMedicaColor(
                      modes.statutcomdeaccessoires?.IDSTATUT_CMD_ACCESSOIRES
                    ).icon,
                  }}
                />
                <span className="ml-1" style={{ fontSize: 13 }}>
                  {modes.statutcomdeaccessoires ? modes.statutcomdeaccessoires.DESCRIPTION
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
                  <label className="label mb-1"> Fournisseur</label>
                </div>
                <div className="col-sm">: {iconVisible && (
                  <>
                    <span className="font-bold">{modes?.fournisseurs?.NOM_COMPLET ? modes?.fournisseurs?.NOM_COMPLET : '-'}</span>
                    {modes?.IDSTATUT_CMD_ACCESSOIRES == STATUT_COMDE_ACCESS.EN_BROUILLON ?
                      <>
                        <span className="ml-2">
                          <svg xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            fill="currentColor"
                            viewBox="0 0 16 16"
                            className="bi bi-pen cursor-pointer"
                            onClick={toggleDropdownFourni}
                          >
                            <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z" />
                          </svg>

                        </span>
                      </>
                      : '-'}
                  </>
                )}

                  <span className="ml-2 ">
                    {dropdownVisibleFourni && (
                      <>
                        <Dropdown
                          value={data.IDFOURNISSEUR}
                          onChange={(e) => setValue("IDFOURNISSEUR", e.value)}
                          options={fournisseurs}
                          optionLabel="name"
                          id="IDFOURNISSEUR"
                          filter
                          filterBy="name"
                          placeholder="Selectionner"
                          emptyFilterMessage="Aucun élément trouvé"
                          emptyMessage="Aucun élément trouvé"
                          name="IDFOURNISSEUR"
                          onHide={() => {
                            checkFieldData({ target: { name: "IDFOURNISSEUR" } });
                          }}
                          // className={`w-50 `}
                          className="p-inputtext-sm md:w-15rem w-90 "
                        />


                        <Button
                          className="mt-1 ml-3 px-2"
                          size="small"
                          onClick={modifier}
                          style={{ backgroundColor: "#757575" }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" class="bi bi-pencil-square" viewBox="0 0 16 16">
                            <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                            <path fill-rule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z" />
                          </svg>
                          <span className="ml-2" style={{ fontWeight: 'bold' }}>Modifier</span>

                        </Button>
                      </>

                    )}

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
                  {modes?.TOTAL_COMMANDE ? parseInt(modes?.TOTAL_COMMANDE).toLocaleString('fr-FR') : 0} Fbu
                </span> </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Date</label>
                </div>
                <div className="col-sm">:
                  {iconVisibledate && (
                    <>
                      <span className="font-bold"> {moment(modes?.DATE_COMMANDE).format("DD/MM/YYYY ")}</span>
                    </>
                  )}

                </div>

              </div>
            </div>
            <hr className="mt-1" />
          </div>

        </div>



        <div className=" rounded my-2 pr-1 bg-white">
          <h6>Détails du commande</h6>
          <DataTable
            value={ldetails}
            editMode="row"
            size="small"
            dataKey="ID_DETAILREQUISITION"
            onRowEditComplete={onRowEditComplete}
            selection={selectedItems}
            onSelectionChange={onSelectionChange}
            selectAll={selectAll}
            // style={{ padding: ' 0.25rem 0.25rem;' }}
            onSelectAllChange={onSelectAllChange}
            emptyMessage="Aucun détail de commande trouvé"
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
              field="ID_ACCESSOIRES"
              header="Accessoire"
              headerStyle={{ fontSize: 14 }}
              body={item => item.accessoiresrequis?.stockaccessoires?.accessoires?.NOM_ACCESSOIRE}
              editor={null} // Assurez-vous qu'il n'y a pas d'éditeur
            />
            {/* 
            <Column
              field="ID_ACCESSOIRES"
              header="Accessoire"
              editor={(options) => categoriesEditor(options)}
              headerStyle={{ fontSize: 14 }}
              body={item => item.accessoiresrequis?.stockaccessoires?.accessoires?.NOM_ACCESSOIRE}
            /> */}

            <Column
              field="QUANTITECOMMANDEE"
              header="Quantité"
              editor={(options) => textEditor(options)}
              headerStyle={{ fontSize: 14 }}
              body={(item) => {
                return (
                  <span>{item?.QUANTITECOMMANDEE ? parseFloat(item?.QUANTITECOMMANDEE).toLocaleString('fr-FR') : 0} </span>
                );
              }}
            />

            <Column
              field="PRIXUNITAIRE"
              header="P.A.U"
              editor={(options) => priceEditor(options)}
              headerStyle={{ fontSize: 14 }}
              body={(item) => {
                return (
                  <span>{item.PRIXUNITAIRE ? parseInt(item.PRIXUNITAIRE).toLocaleString('fr-FR') : 0} Fbu</span>
                );
              }}
            />

            <Column
              field="price"
              header="P.T"
              headerStyle={{ fontSize: 14 }}
              body={(item) => {
                return (
                  item.PRIXUNITAIRE !== 0 ? (
                    <span>
                      {item?.QUANTITECOMMANDEE && item?.PRIXUNITAIRE ? (parseFloat(item?.QUANTITECOMMANDEE) * parseInt(item?.PRIXUNITAIRE)).toLocaleString('fr')
                        : 0} Fbu</span>
                  ) : ('-')

                )
              }}
            />
            <Column
              rowEditor
              headerStyle={{ width: "1%", minWidth: "2rem" }}
              bodyStyle={{ textAlign: "center" }}
              body={(rowData, options) => (
                <>

                  {options.rowEditor?.editing ? (
                    <>

                      <Button
                        icon={<svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" fill="currentColor" className="bi bi-floppy2-fill" viewBox="0 0 16 16">
                          <path d="M12 2h-2v3h2z" />
                          <path d="M1.5 0A1.5 1.5 0 0 0 0 1.5v13A1.5 1.5 0 0 0 1.5 16h13a1.5 1.5 0 0 0 1.5-1.5V2.914a1.5 1.5 0 0 0-.44-1.06L14.147.439A1.5 1.5 0 0 0 13.086 0zM4 6a1 1 0 0 1-1-1V1h10v4a1 1 0 0 1-1 1zM3 9h10a1 1 0 0 1 1 1v5H2v-5a1 1 0 0 1 1-1" />
                        </svg>}
                        // className=" p-button-text p-button-rounded mr-1 p-button-outlined "
                        className="p-button-text rounded-5 mr-1 p-button-outlined "
                        style={{ padding: "2px" }}
                        onClick={(e) =>
                          options.rowEditor?.onSaveClick &&
                          options.rowEditor?.onSaveClick(e)
                        }
                        severity="secondary"
                      />

                      <Button

                        icon={<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-x" viewBox="0 0 16 16">
                          <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                        </svg>}
                        // className=" p-button-text p-button-rounded p-button-outlined"
                        className=" p-button-text  mr-1 p-button-outlined "
                        style={{ padding: "2px" }}
                        onClick={(e) =>
                          options.rowEditor?.onCancelClick &&
                          options.rowEditor?.onCancelClick(e)
                        }
                        severity="warning"
                      />


                    </>
                  ) : (
                    <>
                      {modes.IDSTATUT_CMD_ACCESSOIRES === STATUT_COMDE_ACCESS.EN_BROUILLON ? (
                        <>
                          <Button
                            icon={
                              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16" className="bi bi-pen cursor-pointer">
                                <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z" />
                              </svg>
                            }
                            style={{ padding: "2px" }}
                            className="p-button-text p-button-outlined"
                            onClick={(e) => options.rowEditor?.onInitClick && options.rowEditor?.onInitClick(e)}
                            severity="secondary"
                          />

                          <Button
                            icon={
                              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-trash3" viewBox="0 0 16 16">
                                <path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5M11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1zm1.958 1-.846 10.58a1 1 0 0 1-.997.92h-6.23a1 1 0 0 1-.997-.92L3.042 3.5zm-7.487 1a.5.5 0 0 1 .528.47l.5 8.5a.5.5 0 0 1-.998.06L5 5.03a.5.5 0 0 1 .47-.53Zm5.058 0a.5.5 0 0 1 .47.53l-.5 8.5a.5.5 0 1 1-.998-.06l.5-8.5a.5.5 0 0 1 .528-.47M8 4.5a.5.5 0 0 1 .5.5v8.5a.5.5 0 0 1-1 0V5a.5.5 0 0 1 .5-.5" />
                              </svg>
                            }
                            style={{ padding: "2px" }}
                            className="p-button-text p-button-outlined"
                            severity="danger"
                            onClick={(e) => handleDelete(e, [rowData.IDDETAILCOMMANDE])}
                          />
                        </>
                      ) : null}

                    </>
                  )}
                </>
              )}
            />
          </DataTable>

        </div>



        <form className="form w-100  mt-5 mb-5" onSubmit={handleSubmit}>
          {modes.IDSTATUT_CMD_ACCESSOIRES === STATUT_COMDE_ACCESS.EN_BROUILLON ?
            (
              <>
                <h6>Formulaire de détail de commande</h6>
                <div className="form-group mt-5 ">
                  <div className="row ">
                    <div className="col-sm col-sm-3 " style={{ display: "none" }}>
                      <label htmlFor="NUMERO_COMMANDE" className="label mb-0">
                        Référence
                      </label>
                      <InputText
                        type="text"
                        placeholder="Ecrire la numero commande"
                        id="NUMERO_COMMANDE"
                        name="NUMERO_COMMANDE"
                        value={data.NUMERO_COMMANDE}
                        onChange={handleChange}
                        onBlur={checkFieldData}
                        className={`w-100 ${hasError("NUMERO_COMMANDE") ? "p-invalid" : ""}`}
                        readOnly
                      />
                      <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("NUMERO_COMMANDE") ? getError("NUMERO_COMMANDE") : ""}
                      </div>
                    </div>

                    <div className="col-sm  mb-3 " id="">
                      <label htmlFor="selectedProduct" className="label mb-0">
                        Accessoire
                      </label>

                      <Dropdown
                        // value={data.IDMEDICAMENT}
                        value={selectedProduct}
                        options={selectAccessoire_stock}
                        // onChange={(e) => setValue("IDMEDICAMENT", e.value)}
                        onChange={(e) => handleProductChange(e)}
                        optionLabel="name"
                        id="selectedProduct"
                        filter
                        filterBy="name"
                        placeholder="Sélectionner l'accessoire"
                        emptyFilterMessage="Aucun élément trouvé"
                        emptyMessage="Aucun élément trouvé"
                        name="selectedProduct"
                        onHide={() => {
                          checkFieldData({ target: { name: "selectedProduct" } });
                        }}
                        className={`w-100 ${hasError("selectedProduct") ? "p-invalid" : ""}`}
                        showClear

                      />
                      <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("selectedProduct") ? getError("selectedProduct") : ""}
                      </div>
                    </div>

                    <div className="col-sm">
                      <label htmlFor="selectedProduct" className="label mb-0">
                        Quantité
                      </label>
                      <InputText
                        type="text"
                        placeholder="Ecrire la quantite"
                        id="selectedProduct"
                        name="selectedProduct"
                        // value={data.QUANTITECOMMANDEE}
                        value={selectedQuantite}
                        onChange={handleChange}
                        onBlur={checkFieldData}
                        className={`w-100 ${hasError("selectedProduct") ? "p-invalid" : ""}`}
                      />
                      <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                        {hasError("selectedProduct") ? getError("selectedProduct") : ""}
                      </div>
                    </div>

                    {/* const [selectedQuantite, setSelectedQuantite] = useState(null); */}

                    <div className="row ">

                      <div className="col-sm">
                        <label htmlFor="selectedProduct" className="label mb-0">
                          P.A.U
                        </label>
                        <InputText
                          type="text"
                          placeholder="Ecrire le prix d'achat unitaire"
                          id="selectedProduct"
                          name="selectedProduct"
                          // value={data.PRIX_UNITAIRE}
                          value={selectedPrixUnitaire}
                          onChange={handleChange}
                          onBlur={checkFieldData}
                          className={`w-100 ${hasError("selectedProduct") ? "p-invalid" : ""}`}

                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                          {hasError("selectedProduct") ? getError("selectedProduct") : ""}
                        </div>
                      </div>

                      <div className="col-sm" style={{ display: "none" }}>
                        <label htmlFor="selectedProduct" className="label mb-0">
                          P.V.U
                        </label>
                        <InputText
                          type="text"
                          placeholder="Ecrire le prix de vente unitaire"
                          id="selectedProduct"
                          name="selectedProduct"
                          // value={data.PRIX_UNITAIRE}
                          value={selectedPrixVenteUnitaire}
                          onChange={handleChange}
                          onBlur={checkFieldData}
                          className={`w-100 ${hasError("selectedProduct") ? "p-invalid" : ""}`}
                          disabled
                        />
                        <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                          {hasError("selectedProduct") ? getError("selectedProduct") : ""}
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
                </div>
              </>) : null}



        </form >


        <div style={{ position: "absolute", bottom: 0, right: 0 }} className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white">

          {modes.requisitioncmde?.ID_STATUT_REQUIS == STATUT_REQUIS.RECUE ? (

            <Button
              className=" mt-3 ml-3 button-mobile "
              size="small"
              onClick={(e) => {
                Terminerrequis(e, ID_COMMANDE ? ID_COMMANDE : idrls)
              }}

            >
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-send" viewBox="0 0 16 16">
                <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
              </svg>
              <span className="ml-1" style={{ fontWeight: 'bold' }}>Terminer la requis</span>
            </Button>

          ) : null}



          {modes.IDSTATUT_CMD_ACCESSOIRES === STATUT_COMDE_ACCESS.EN_BROUILLON
            ?
            (<>
              {ldetails.length > 0 ? (
                <Button
                  className=" mt-3 ml-3 button-mobile "
                  size="small"
                  onClick={(e) => {
                    handleEnvoyerCommdes(e, ID_COMMANDE ? ID_COMMANDE : idrls)
                  }}

                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-send" viewBox="0 0 16 16">
                    <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
                  </svg>
                  <span className="ml-1" style={{ fontWeight: 'bold' }}>Envoyer</span>
                </Button>

              ) : (<Button
                className=" mt-3 ml-3 button-mobile "
                size="small"
                disabled
                onClick={(e) => {
                  handleEnvoyerCommdes(e, ID_COMMANDE ? ID_COMMANDE : idrls)
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" className="bi bi-send" viewBox="0 0 16 16">
                  <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
                </svg>
                <span className="ml-1" >Envoyer</span>
              </Button>)}



              <Button
                className=" mt-3 ml-3 button-mobile "
                size="small"
                onClick={(e) => {
                  handleAnnuler(e, ID_COMMANDE ? ID_COMMANDE : idrls)
                }}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-x-circle" viewBox="0 0 16 16">
                  <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                  <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                </svg>
                <span className="ml-1" style={{ fontWeight: 'bold' }}>Annuler</span>
              </Button>

            </>) :
            (
              <>
                <div className="" style={{ marginTop: '55px' }}></div>
              </>

            )}






        </div>
      </div >
    </>
  );
}

























