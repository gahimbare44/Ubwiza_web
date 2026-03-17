import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import {
  setBreadCrumbItemsAction,
  setToastAction,
} from "../../../store/actions/appActions";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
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
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { confirmDialog, ConfirmDialog } from "primereact/confirmdialog";
// import '../../../styles/app/commande.css'
import { Dialog } from "primereact/dialog";
import venteMed from "../../../../public/images/mublecoImage.jpeg";
import { InputTextarea } from "primereact/inputtextarea";
import { administration_routes_items } from "../../../routes/admin/administration_routes";
import statutVenteColor from "../../../helpers/statutVenteColor";
import STATUT_VENTE from "../../../constants/STATUT_VENTE";
import { decodeId, encodeId } from "../../../utils/IdEncryption";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import * as XLSX from "xlsx-js-style";
import { userSelector } from "../../../store/selectors/userSelector";
const initialForm = {
  NUMERO_VENTE: "",
  QUANTITE: "",
  unitPrice: "",
  selectAccessoire: "",
};
export default function DetailVentePage() {
  const dispatch = useDispatch();
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id");
  const Idrls = decodeId(id);
  const { ID_VENTE: encodedStr } = useParams();
  const ID_VENTE = decodeId(encodedStr);

  const [data, handleChange, setData, setValue, stock] = useForm(initialForm);
  const [selectAccessoire_stock, setSelectAccessoire_stock] = useState([]);
  const [dateRec, setDateRec] = useState([]);
  const [visible, setVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [loadingModes, setLoadingModes] = useState(true);
  const [selectedItems, setSelectedItems] = useState(null);
  const [selectAll, setSelectAll] = useState(false);
  const [modes, setModes] = useState([]);
  const [showTextarea, setShowTextarea] = useState(false);
  const [showTableRemise, setShowTableRemise] = useState(false);
  const [errorNote, setErrorNote] = useState("");
  const [dropdownVisible, setDropdownVisible] = useState(false);
  const [dropdownVisibledate, setDropdownVisibledate] = useState(false);
  const [iconVisible, setIconVisible] = useState(true);
  const [iconVisibledate, setIconVisibledate] = useState(true);
  const [selectAccessoire, setSelectAccessoire] = useState(null);
  const [unitPrice, setUnitPrice] = useState(null);
  const [unitPriceTVA, setUnitPriceTVA] = useState(null);
  const [qteDisponile, setQteDisponile] = useState(null);
  const [unitAchat, setUnitAchat] = useState(null);
  const [inViewMenuItem, setInViewMenuItem] = useState(null);
  const [globalLoading, setGloabalLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedDateRec, setSelectedDateRec] = useState(null);
  const [isCanceling, setIsCanceling] = useState(false);
  const [justification, setJustification] = useState();
  const [errorMessage, setErrorMessage] = useState(false);
  const [VerrorMessage, setVErrorMessage] = useState("");
  const [pdfUrl, setPdfUrl] = useState(null);
  const user = useSelector(userSelector);
  const {
    hasError,
    getError,
    setErrors,
    getErrors,
    checkFieldData,
    isValidate,
    setError,
  } = useFormErrorsHandle(
    { ...data, selectAccessoire },
    {
      selectAccessoire: {
        required: true,
      },
      QUANTITE: {
        required: true,

        decimal: true,
      },

      NUMERO_VENTE: {
        required: false,
      },
    },
    {
      selectAccessoire: {
        required: "Ce champ est obligatoire",
      },
      QUANTITE: {
        required: "Ce champ est obligatoire",

        decimal: "La quantite doit etre un nombre réel",
        valid_quantite:
          "La quantité est invalide dans le stock, elle doit être inférieure ou égale à la quantité disponible.",
      },
      NUMERO_VENTE: {
        required: "Ce champ est obligatoire",
      },
    },
    {
      QUANTITE: [
        {
          validationName: "valid_quantite",
          isValid: (data) => {
            if (
              parseFloat(data.QUANTITE) >= 0 &&
              parseFloat(data.QUANTITE) <= qteDisponile
            ) {
              return true;
            }
          },
        },
      ],
    }
  );

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();

      if (parseFloat(data.QUANTITE) > parseFloat(qteDisponile)) {
        dispatch(
          setToastAction({
            severity: "warn",
            summary: "Quantité insuffisante",
            detail: "La quantité demandée n'est pas Disponible.",
            life: 5000,
          })
        );
        return; // Arrêter l'exécution si la quantité est insuffisante
      }

      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("QUANTITE", data.QUANTITE);
        form.append("PRIX_UNIT_HTVA", unitPrice);
        form.append("ID_PRODUITS", selectAccessoire.code);
        form.append("ID_VENTE", ID_VENTE);

        const res = await fetchApi(`/Ventes/Ventes/addDetailVentes`, {
          method: "POST",
          body: form,
        });

        dispatch(
          setToastAction({
            severity: "success",
            summary: "Accessoire ajoutée",
            detail: "Accessoire  a bien été  ajoutée dans une commande ",
            life: 3000,
          })
        );
        FindListeDetailsCommdeMp();
        findonecommandClient();

        setData({
          QUANTITE: "",
          qteDisponile,
        });
        setSelectAccessoire(null);
      } else {
        console.log(getErrors());
        setErrors(getErrors());
        dispatch(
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
        dispatch(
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
      } else if (error.httpStatus == "NOT_FOUND") {
        console.log(getErrors());
        setErrors(getErrors());
        dispatch(
          setToastAction({
            severity: "warn",
            summary: "Non trouve quantite",
            detail: "Aucune prix definit pour une quantité",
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
      } else if (error.httpStatus == "BAD_REQUEST") {
        setErrors(getErrors());
        dispatch(
          setToastAction({
            severity: "warn",
            summary: "Erreur lors de commander",
            detail: "Aucune Accessoires Trouve dans le stock.",

            life: 5000,
          })
        );
        await wait(500);
        const header = document.querySelector("header");
        const nav = document.querySelector("nav");
        const firstErrorElement = document.querySelector(".p-invalid");
        const mainContent = document.querySelector(".main_content");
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
      } else {
        dispatch(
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



  
  // Liste déroulante des Accessament
  const fetchAccessoireNew = useCallback(async () => {
    try {
            const idUser =
        user?.ID_PROPRIETAIRE ??
        user?.proprietaire?.ID_PROPRIETAIRE ??
        user?.PROPRIETAIRE?.ID_PROPRIETAIRE;
      if (!idUser) {
        setDateRec([]);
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
            priceAchat: Access.PRIX_ACHAT_UNITAIRE,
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
      //console.log('result',res);

      const updatedDateRec = res.result.data.map((clt) => ({
        name: clt?.NOM,
        code: clt.ID_PRODUITS,
        price: clt.PRIX_VENTE,
        qteDisp: clt.STOCK_DISPONIBLE,
        priceAchat: clt.PRIX_ACHAT_UNITAIRE,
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

  const handleProductListChangeDateRec = (options) => (e) => {
    const selectedDate = e.value; // Récupérer la date sélectionnée

    setSelectedDateRec(selectedDate); // Mettre à jour l'état local

    // Trouver l'objet correspondant dans `dateRec`
    const selectAccessoire = dateRec.find(
      (product) => product.date === selectedDate
    );

    // Mettre à jour `DATE_EXP` au lieu de `ID_PRODUITS`
    options.rowData.DATE_EXP = selectedDate;

    if (selectAccessoire) {
      const newPrice = selectAccessoire.price;
      const newPriceAchat = selectAccessoire.priceAchat;
      const newQteDisp = selectAccessoire.qteDisp;

      setUnitPrice(newPrice); // Mettre à jour l'état du prix unitaire
      options.rowData.PRIX_VENTE = newPrice;

      setQteDisponile(newQteDisp); // Mettre à jour l'état du prix unitaire
      options.rowData.STOCK_DISPONIBLE = newQteDisp;

      setUnitAchat(newPriceAchat);
      options.rowData.PRIX_ACHAT = newPriceAchat;
    }

    // Appeler `editorCallback` avec la nouvelle valeur
    if (options.editorCallback) {
      options.editorCallback(selectedDate);
    }
  };
  // console.log(selectAccessoire_stock,"Produits")

  const handleProductChange = (e) => {
    setSelectAccessoire(e.value);

    const product = e.value
      ? selectAccessoire_stock.find((prod) => prod.code === e.value.code)
      : null;

    setUnitPrice(product ? product.price : ""); // Mise à jour du prix unitaire
    setUnitPriceTVA(product ? product.priceTVA : ""); // Mise à jour du prix unitaire
    setUnitAchat(product ? product.priceAchat : "");
    setQteDisponile(product ? product.qteDisp : "");
  };

  useEffect(() => {
    dispatch(
      setBreadCrumbItemsAction([
        administration_routes_items.Ventes,
        administration_routes_items.Detail_Liste_Vente,
      ])
    );
    return () => {
      dispatch(setBreadCrumbItemsAction([]));
    };
  }, []);

  const findonecommandClient = async () => {
    try {
      let res;
      if (id) {
        res = await fetchApi(`/Ventes/Ventes/fetchOneVentes/${id}`);
      } else {
        res = await fetchApi(`/Ventes/Ventes/fetchOneVentes/${ID_VENTE}`);
      }
      console.log(res);

      const cmde = res.result;
      setModes(cmde);
      setData({
        NUMERO_VENTE: cmde.NUMERO_VENTE,
        DATE_VENTE: new Date(cmde.DATE_VENTE),
        COMMANTAIRE: cmde.COMMANTAIRE,
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingModes(false);
    }
  };
  useEffect(() => {
    findonecommandClient();
  }, []);

  const toggleDropdowndate = () => {
    setDropdownVisibledate(!dropdownVisibledate);
    setIconVisibledate(false);
  };

  const toggleDropdown = () => {
    setDropdownVisible(!dropdownVisible);
    setIconVisible(false);
  };
  const annuler = () => {
    setDropdownVisible(false);
    setIconVisible(true);
  };

  const annulerDate = () => {
    setDropdownVisibledate(false);
    setIconVisibledate(true);
  };
  const modifierDate = async () => {
    const form = new FormData();

    form.append("DATA_VENTE", data.DATE_VENTE);

    const url = id
      ? `/Ventes/Ventes/Editervente/${id}`
      : `/Ventes/Ventes/Editervente/${ID_VENTE}`;

    try {
      const res = await fetchApi(url, {
        method: "put",
        body: form,
      });

      const updatedModes = {
        ...modes,
        DATE_VENTE: data.DATE_VENTE,
      };

      setModes(updatedModes);
      annulerDate();
    } catch (error) {
      console.error("Error occurred:", error);
      // Handle errors here
    }
  };
  const [loading, setLoading] = useState(true);
  const [ldetails, setLdetails] = useState([]);

  const FindListeDetailsCommdeMp = useCallback(async () => {
    try {
      // setLoading(true);
      let baseurl;

      // baseurl = await fetchApi(`/Ventes/Ventes/fetchDetailsByVentes/${id}`);

      baseurl = await fetchApi(`/Ventes/Ventes/fetchDetailsByVentes/${ID_VENTE}`);

      var url = baseurl;
      const res = url;
      console.log(res);

      setLdetails(res?.result);
      setSelectedItems(res?.result);
      setSelectAll(true);
      setInViewMenuItem(res.result);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    FindListeDetailsCommdeMp();
  }, []);

  const saveModifiedDataToDatabase = async (modifiedData) => {
    const form = new FormData();
    // console.log(modifiedData);

    form.append("dataliste", JSON.stringify(modifiedData));
    const url = `/Ventes/Ventes/editDetailVente/${modifiedData.ID_DETAIL_VENTE}`;
    try {
      const res = await fetchApi(url, {
        method: "PUT",
        body: form,
      });
      FindListeDetailsCommdeMp();
      findonecommandClient();
    } catch (error) {
      console.error("Error occurred:", error);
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
  const onRowEditComplete = (e) => {
    const { newData } = e;
    //  console.log('ehehhe',e);

    if (!newData || typeof newData !== "object") {
      console.error("newData is undefined or not an object");
      return;
    }

    const modifiedData = {
      ID_DETAIL_VENTE: newData.ID_DETAIL_VENTE,
      ID_PRODUITS: newData.ID_PRODUITS,
      QUANTITE: newData.QUANTITE,
      PRIX_UNIT_HTVA: newData.PRIX_UNIT_HTVA,
      QUANTITE_REM: newData.QUANTITE_REM,
      DATE_EXP: newData.DATE_EXP,
    };

    // Update selectedItems and ldetails arrays
    const newSelectedItems = selectedItems.map((c) => {
      if (c.ID_DETAIL_VENTE === newData.ID_DETAIL_VENTE) {
        return {
          ...c,
          ID_PRODUITS: newData.ID_PRODUITS,
          PRIX_UNIT_HTVA: newData.PRIX_UNIT_HTVA,
          QUANTITE: newData.QUANTITE,
          QUANTITE_REM: newData.QUANTITE_REM,
          DATE_EXP: newData.DATE_EXP,
        };
      }
      return c;
    });

    const newLdetails = ldetails.map((c) => {
      if (c.ID_DETAIL_VENTE === newData.ID_DETAIL_VENTE) {
        return {
          ...c,
          ID_PRODUITS: newData.ID_PRODUITS,
          PRIX_UNIT_HTVA: newData.PRIX_UNIT_HTVA,
          QUANTITE: newData.QUANTITE,
          QUANTITE_REM: newData.QUANTITE_REM,
          DATE_EXP: newData.DATE_EXP,
        };
      }
      return c;
    });

    setSelectedItems(newSelectedItems);
    setLdetails(newLdetails);
    saveModifiedDataToDatabase(modifiedData);
  };


  const handleGenerateFacture = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();

    confirmDialog({
      headerStyle: { backgroundColor: "#ecc5c5", backgroundSize: "cover" },
      headerClassName: "text-black",
      header: "Valider le paiement de la commande",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment générer la facture ?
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


  const handleProductListChange = (options) => (e) => {
    const value = e.target.value; // Valeur sélectionnée du Dropdown
    setSelectAccessoire(value); // Mettre à jour l'ID du produit sélectionné

    // Trouver le produit sélectionné dans selectAccessoire_stock
    const selectAccessoire = selectAccessoire_stock.find(
      (product) => product.code === value
    );

    // Mettre à jour l'ID_PRODUITS_MP dans options.rowData.produits
    options.rowData.ID_PRODUITS = value;
     
    if (selectAccessoire) {
      const newPrice = selectAccessoire.price;
      const newPriceAchat = selectAccessoire.priceAchat;

      setUnitPrice(newPrice);
      options.rowData.PRIX_UNIT_HTVA = newPrice;
      setUnitAchat(newPriceAchat);
      options.rowData.PRIX_ACHAT = newPriceAchat;
    }
    // Appeler editorCallback avec la nouvelle valeur
    options.editorCallback(value);
  };

  const categoriesEditor = (options) => {
    // console.log(options);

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
          {!showTableRemise ? (
            <>
              <Dropdown
                value={options.rowData.ID_PRODUITS}
                options={selectAccessoire_stock}
                onChange={handleProductListChange(options)}
                optionLabel="name"
                optionValue="code"
                placeholder="Sélectionner une catégorie"
                className="w-100"
              />
            </>
          ) : (
            <>
              <Dropdown
                value={options.rowData.ID_PRODUITS}
                options={selectAccessoire_stock}
                disabled
                onChange={handleProductListChange(options)}
                optionLabel="name"
                optionValue="code"
                placeholder="Sélectionner une catégorie"
                className="w-100"
              />
            </>
          )}
        </div>
      );
    }
  };
  const dateEditor = (options) => {
    // console.log(options);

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
          {!showTableRemise ? (
            <>
              <Dropdown
                value={options.rowData.ID_PRODUITS}
                options={selectAccessoire_stock}
                disabled
                onChange={handleProductListChange(options)}
                optionLabel="name"
                optionValue="code"
                placeholder="Sélectionner une catégorie"
                className="w-100"
              />
            </>
          ) : (
            <>
              <Dropdown
                value={options.rowData.DATE_EXP}
                options={dateRec}
                onChange={handleProductListChangeDateRec(options)}
                optionLabel="datec"
                optionValue="date"
                placeholder="Sélectionner une date"
                className="w-100"
              />
            </>
          )}
        </div>
      );
    }
  };

  const priceEditor = (options) => {
    const isSelected = selectedItems
      ? selectedItems.find(
        (c) => c.ID_DETAIL_VENTE == options.rowData.ID_DETAIL_VENTE
      )
      : false;

    if (!isSelected) {
      return !options.rowData.PRIX_UNIT_HTVA
        ? options.field === "PRIX_UNITAIRE"
          ? "-"
          : "-"
        : "-";
    }

    if (options.rowData.PRIX_UNIT_HTVA && options.field === "PRIX_UNITAIRE") {
      return "-";
    }

    return (
      <div className="d-flex align-items-center">
        <InputText
          value={selectAccessoire ? unitPrice : options.rowData.PRIX_UNIT_HTVA}
          readOnly
          onChange={(e) => {
            const value = e.target.value; // Ne pas forcer la conversion en entier
            options.rowData.PRIX_UNIT_HTVA = value; // Mettre à jour la valeur dans l'objet rowData
            options.editorCallback(options.rowData.PRIX_UNIT_HTVA); // Appeler editorCallback avec la nouvelle valeur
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
          {!showTableRemise ? (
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
          ) : (
            <>
              <InputText
                type="text"
                readOnly
                value={options.rowData.QUANTITE}
                onChange={(e) => {
                  const value = e.target.value;
                  options.rowData.QUANTITE = value;
                  options.editorCallback(value);
                }}
                className="w-100"
              />
            </>
          )}
        </div>
      );
    }
  };

  const textEditorRem = (options) => {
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
          {!showTableRemise ? (
            <>
              <InputText
                type="text"
                readOnly
                value={options.rowData.QUANTITE_REM}
                onChange={(e) => {
                  const value = e.target.value;
                  options.rowData.QUANTITE_REM = value;
                  options.editorCallback(value);
                }}
                className="w-100"
              />
            </>
          ) : (
            <>
              <InputText
                type="text"
                value={options.rowData.QUANTITE_REM}
                onChange={(e) => {
                  const value = e.target.value;
                  options.rowData.QUANTITE_REM = value;
                  options.editorCallback(value);
                }}
                className="w-100"
              />
            </>
          )}
        </div>
      );
    }
  };

  const [dataC, setDataC] = useState(ldetails);

  const updateData = (id, field, value) => {
    const newData = dataC.map((item) => {
      if (item.id === id) {
        return {
          ...item,
          [field]: value,
        };
      }
      return item;
    });
    setDataC(newData);
  };

  const invalidClass = (name) => (hasError(name) ? "is-invalid" : "");

  const deleteItems = async (itemsIds) => {
    try {
      setGloabalLoading(true);
      const form = new FormData();
      form.append("ids", JSON.stringify(itemsIds));
      const res = await fetchApi("/Ventes/Ventes/deleteListeDetailVente", {
        method: "POST",
        body: form,
      });

      dispatch(
        setToastAction({
          severity: "success",
          summary: "Vente supprimé",
          detail: "La vente a été supprimé avec succès",
          life: 3000,
        })
      );
      FindListeDetailsCommdeMp();
      findonecommandClient();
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
      setGloabalLoading(false);
    }
  };

  const handleSelect = (id) => {
    setSelectedId(id); // Met à jour selectedId avec l'identifiant sélectionné
  };

  const handleDeletePress = (e, itemsids) => {
    e.preventDefault();
    e.stopPropagation();

    confirmDialog({
      headerStyle: { backgroundColor: "#ecc5c5", backgroundSize: "cover" },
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
        deleteItems(itemsids);
      },
    });
  };
  //Fonction pour une  demande la validation un commande aprov
  const handleEnvoyerAupaiementItems = async (id) => {
    try {
      const res = await fetchApi(`/Ventes/Ventes/envoyerPaiement/${id}`, {
        method: "get",
      });
      dispatch(
        setToastAction({
          severity: "success",
          summary: "Envoyée au paiement",
          detail: "Envoyer au paiement été réussi succès",
          life: 3000,
        })
      );

      FindListeDetailsCommdeMp();
      findonecommandClient();
      const data_recup = res.result;
      const url = `/paiement/aprrouv/${encodeId(data_recup.ID_PAIEMENT)}`;
         

      navigate(url);
    } catch (error) {
      console.log(error);
      if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
        setErrors(error.result);
        dispatch(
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
      } else if (error.httpStatus == "BAD_REQUEST") {
        setErrors(getErrors());
        dispatch(
          setToastAction({
            severity: "warn",
            summary: "Erreur lors de commander",
            detail:
              "La quantite des accessoires  n'est pas dispoble dans le stock",

            life: 3000,
          })
        );
        await wait(500);
        const header = document.querySelector("header");
        const nav = document.querySelector("nav");
        const firstErrorElement = document.querySelector(".p-invalid");
        const mainContent = document.querySelector(".main_content");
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
      } else {
        dispatch(
          setToastAction({
            severity: "error",
            summary: "Erreur du système",
            detail: "Erreur du système, réessayez plus tard",
            life: 3000,
          })
        );
      }
    } finally {
    }
  };
  //Fonction pour une  valide la livraison de la commande

  const handleLivraisonItems = async (id) => {
    try {
      const res = await fetchApi(`/Ventes/Ventes/RemiseStock/${id}`, {
        method: "put",
      });
      dispatch(
        setToastAction({
          severity: "success",
          summary: "Remise envoyée",
          detail: "La remise au stock été envoyée avec succès",
          life: 3000,
        })
      );

      FindListeDetailsCommdeMp();
      findonecommandClient();
      const data_recup = res.result;
      const url = `/paiement/aprrouv/${encodeId(data_recup)}`;
      navigate(url);
    } catch (error) {
      console.log(error);
      if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
        setErrors(error.result);
        dispatch(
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
      } else if (error.httpStatus == "BAD_REQUEST") {
        setErrors(getErrors());
        dispatch(
          setToastAction({
            severity: "warn",
            summary: "Erreur lors de remiser",
            detail: "Le quantite  remise au stock ne doit pas égale à zero",

            life: 5000,
          })
        );
        await wait(500);
        const header = document.querySelector("header");
        const nav = document.querySelector("nav");
        const firstErrorElement = document.querySelector(".p-invalid");
        const mainContent = document.querySelector(".main_content");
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
      } else {
        dispatch(
          setToastAction({
            severity: "error",
            summary: "Erreur du système",
            detail: "Erreur du système, réessayez plus tard",
            life: 3000,
          })
        );
      }
    } finally {
    }
  };

  const handleEnvoyerAupaiement = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: "#ecc5c5", backgroundSize: "cover" },
      headerClassName: "text-black",
      header: "Envoyer au paiement ?",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment envoyer au paiement ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleEnvoyerAupaiementItems(itemsIds);
      },
    });
  };

  // Fonction pour gérer le clic sur le bouton "Annuler"
  const handleCancelClick = () => {
    setIsCanceling(true); // Affiche le textarea
  };
  const handleClose = () => {
    setIsCanceling(false); // Ferme le textarea et réinitialise l'état
    setData({ COMMANTAIRE: "" }); // Réinitialise le commentaire si nécessaire
    setErrorMessage(""); // Réinitialise le message d'erreur si nécessaire
  };

  // Fonction pour gérer l'envoi de la justification
  const OnchangeJustification = (e) => {
    const value = e.target.value;
    setData({ ...data, COMMANTAIRE: value });
  };
  const handleSend = () => {
    // Vérifiez que la justification est une chaîne valide
    if (!data.COMMANTAIRE || data.COMMANTAIRE.trim() === "") {
      setErrorMessage("Le Motif d'annulation est obligatoire."); // Affiche l'erreur si le champ est vide
      return;
    }
    MOTIF_ANNULATION(data);
    setErrorNote("");
  };
  // Fonction de logique d'annulation
  const MOTIF_ANNULATION = async (data) => {
    if (!data === "") {
      setErrorNote("La motif d'annulation ne peut pas être vide.");
      return;
    } else {
      setErrorNote(""); // Réinitialiser l'erreur si la note est valide
    }
    const form = new FormData();
    form.append("COMMANTAIRE", data.COMMANTAIRE);
    const url = id
      ? `/Ventes/Ventes/annulation/${id}`
      : `/Ventes/Ventes/annulation/${ID_VENTE}`;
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
      dispatch(
        setToastAction({
          severity: "success",
          summary: "Annulation",
          detail: "L'annulation  été envoyée avec succès",
          life: 3000,
        })
      );

      FindListeDetailsCommdeMp();
      findonecommandClient();
      annulerDate();
      setShowTextarea(false);
    } catch (error) { }
  };

  const handleLivraison = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: "#ecc5c5", backgroundSize: "cover" },
      headerClassName: "text-black",
      header: "Remiser au stock ?",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment faire la remise au stock ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleLivraisonItems(itemsIds);
      },
    });
  };

  const handleQuantityChange = (e) => {
    const value = e.target.value;
    handleChange(e); // Appel de la fonction de changement d'origine

    // Conversion de la quantité
    const nouvelleQuantite = parseFloat(value.replace(",", ".")) || 0;

    // Validation
    if (nouvelleQuantite > stock) {
      setVErrorMessage(
        `La quantité ne peut pas dépasser le stock disponible de ${stock}.`
      );
    } else {
      setVErrorMessage("");
    }
  };

  const handleCancel = (e) => {
    e.preventDefault();
    setShowTextarea(true); // Afficher le textarea
  };
  const handleAnnule = (e) => {
    e.preventDefault();
    setShowTextarea(true); // Afficher le textarea
  };
  const handleRetour = () => {
    setShowTextarea(false); // Masquer le textarea
  };
  const handleRetourRemise = () => {
    setShowTableRemise(false); // Masquer le textarea
  };
  const handleRemise = (e) => {
    e.preventDefault();
    setShowTableRemise(true); // Afficher le textarea
  };

  const handleChangeNote = (e) => {
    const value = e.target.value;
    setData({ ...data, COMMANTAIRE: value }); // Mettez à jour l'état data avec la nouvelle valeur
    setErrorNote("");
  };

  const modifierNote = async () => {
    if (!data.COMMANTAIRE || data.COMMANTAIRE.trim() === "") {
      setErrorNote("La motif d'annulation ne peut pas être vide.");
      return;
    } else {
      setErrorNote(""); // Réinitialiser l'erreur si la note est valide
    }
    const form = new FormData();
    form.append("COMMANTAIRE", data.COMMANTAIRE);
    const url = id
      ? `/Ventes/Ventes/annulation/${id}`
      : `/Ventes/Ventes/annulation/${ID_VENTE}`;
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
      dispatch(
        setToastAction({
          severity: "success",
          summary: "Annulation",
          detail: "L'annulation  été envoyée avec succès",
          life: 3000,
        })
      );

      FindListeDetailsCommdeMp();
      findonecommandClient();
      annulerDate();
      setShowTextarea(false);
    } catch (error) {
      console.error("Error occurred:", error);
    }
  };

  const exportPdf = () => {
    const pageWidth = 210; // 100% de la largeur A4
    const pageHeight = 297;

    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    // === IMAGE D'ENTÊTE ===
    // doc.addImage(entete, "JPEG", 0, 10, pageWidth, 40);

    // === TITRE DE FACTURE ===
    doc.setFontSize(16);
    doc.setFont("helvetica", "bold");
    doc.text("DÉTAIL DES VENTES", pageWidth / 2, 30, { align: "center" });

    const numeroVente = modes?.NUMERO_VENTE || "N/A";
    doc.setFontSize(12);
    doc.text(`Facture numéro : ${numeroVente}`, pageWidth / 2, 40, { align: "center" });

    // === INFORMATIONS CLIENT & DATE ===
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");

    const date = new Date();
    doc.text(`Date : ${moment(date).format("DD/MM/YYYY")}`, 20, 55);

    const client = modes?.clients?.NOM_CLIENT || "N/A";
    doc.text(`Client : ${client}`, 20, 62);

    const agentVente = modes?.utilisateur
      ? `${modes.utilisateur.NOM || ''} ${modes.utilisateur.PRENOM || ''}`.trim()
      : "N/A";
    doc.text(`Agent : ${agentVente}`, 20, 69);

    // Fonction pour formater les francs avec remplacement des /
    const formatFrancs = (montant) => {
      return parseFloat(montant || 0)
        .toLocaleString("fr-FR")
        .replace(/\//g, ' ') + ' Fbu';
    };

    // === CONTENU DU TABLEAU ===
    const body = ldetails.map((item, index) => [
      index + 1,
      item.produit?.NOM || '-',
      item.QUANTITE !== 0
        ? `${parseFloat(item.QUANTITE).toLocaleString('fr-FR').replace(/\//g, ' ')} ${item.stockV?.accessoires?.CONDITIONNEMENT || ''}`
        : '0',
      item.PRIX_UNIT_HTVA !== 0
        ? formatFrancs(item.PRIX_UNIT_HTVA).replace(/\s/g, ' ')
        : formatFrancs(0),
      item.PRIX_UNIT_HTVA && item.PRIX_UNIT_TVA ? (formatFrancs(parseFloat(item.PRIX_UNIT_TVA) - parseFloat(item.PRIX_UNIT_HTVA))).replace(/\s/g, ' ') : formatFrancs(0), item.PRIX_UNIT_TVA !== 0
        ? formatFrancs(item.PRIX_UNIT_TVA).replace(/\s/g, ' ')
        : formatFrancs(0),
      item.PRIX_TOTAL_TVA
        ? formatFrancs(item.PRIX_TOTAL_TVA).replace(/\s/g, ' ')
        : formatFrancs(0),
    ]);

    // === AJOUT DU TABLEAU ===
    doc.autoTable({
      startY: 100,
      head: [["#", "Produit", "Qté", "P.V.U HT", "TVA", "P.V.U TTC", "Total TTC"]],
      body: body,
      margin: { top: 10, left: 10, right: 10 },
      styles: {
        fontSize: 9,
        cellPadding: 4,
        overflow: "linebreak",
        halign: "center",
        valign: "middle",
        lineWidth: 0.1,
      },
      headStyles: {
        fillColor: [0, 0, 128],
        textColor: 255,
        fontSize: 10,
        fontStyle: 'bold',
        halign: 'center',
        lineWidth: 0.1,
      },
      bodyStyles: {
        fontSize: 9,
        lineWidth: 0.1,
        halign: 'center',
      },
      columnStyles: {
        0: { cellWidth: 15, halign: 'center' },   // #
        1: { cellWidth: 30, halign: 'left' },     // Produit
        2: { cellWidth: 15, halign: 'center' },   // Quantité
        3: { cellWidth: 30, halign: 'right' },    // P.V.U HT
        4: { cellWidth: 30, halign: 'right' },    // TVA
        5: { cellWidth: 30, halign: 'right' },    // P.V.U TTC
        6: { cellWidth: 35, halign: 'right' },    // Total TTC
      },
      theme: 'grid'
    });

    // === CALCUL DES TOTAUX ===
    const totalQuantite = ldetails.reduce((sum, item) => sum + parseFloat(item.QUANTITE || 0), 0);
    const totalHTVA = ldetails.reduce((sum, item) => sum + (parseFloat(item.PRIX_UNIT_HTVA || 0) * parseFloat(item.QUANTITE || 0)), 0);
    const totalTVA = ldetails.reduce((sum, item) => sum + ((parseFloat(item.PRIX_UNIT_TVA || 0) - parseFloat(item.PRIX_UNIT_HTVA || 0)) * parseFloat(item.QUANTITE || 0)), 0);
    const totalTTC = ldetails.reduce((sum, item) => sum + parseFloat(item.PRIX_TOTAL_TVA || 0), 0);

    // === INFORMATIONS DES TOTAUX ===
    const finalY = doc.autoTable.previous.finalY + 15;

    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");

    // Cadre pour les totaux
    const totalsX = pageWidth - 80;
    const totalsY = finalY;

    doc.setFillColor(240, 240, 240);
    doc.rect(totalsX - 5, totalsY - 5, 75, 45, 'F');

    doc.setTextColor(0, 0, 0);
    doc.text("RÉCAPITULATIF", totalsX + 30, totalsY + 5, { align: "center" });

    doc.setFontSize(10);
    doc.text(`Total quantité:`, totalsX, totalsY + 12);
    doc.text(`${totalQuantite.toLocaleString("fr-FR").replace(/\//g, ' ')}`, totalsX + 60, totalsY + 12, { align: "right" });

    doc.text(`Total HTVA:`, totalsX, totalsY + 19);
    doc.text(`${formatFrancs(totalHTVA).replace(/\s/g, ' ')}`, totalsX + 60, totalsY + 19, { align: "right" });

    doc.text(`Total TVA:`, totalsX, totalsY + 26);
    doc.text(`${formatFrancs(totalTVA).replace(/\s/g, ' ')}`, totalsX + 60, totalsY + 26, { align: "right" });

    doc.text(`Total TTC:`, totalsX, totalsY + 33);
    doc.text(`${formatFrancs(totalTTC).replace(/\s/g, ' ')}`, totalsX + 60, totalsY + 33, { align: "right" });

    // === STATUT DE LA VENTE ===
    const statutVente = modes?.statVente?.DESCRIPTION || "N/A";
    doc.text(`Statut: ${statutVente}`, 20, finalY + 20);

    // === SIGNATURE ===
    const signY = finalY + 35;
    doc.setFontSize(10);
    doc.text(`Effectué par: ${user.NOM || ''} ${user.PRENOM || ''}`, 20, signY);
    doc.text(`Date: ${moment().format("DD/MM/YYYY HH:mm")}`, 20, signY + 6);

    // Ligne de signature
    doc.text("Signature:", 20, signY + 15);
    doc.line(45, signY + 15, 100, signY + 15);

    // === FOOTER ===
    const footerYPosition = pageHeight - 20;

    if (signY + 20 > footerYPosition) {
      doc.addPage();
    }

    // Pied de page
    doc.setFontSize(8);
    doc.setTextColor(100, 100, 100);
    doc.text("CEDINA BURUNDI - Merci pour votre confiance", pageWidth / 2, footerYPosition, { align: "center" });
    doc.text(`Document généré le ${moment().format("DD/MM/YYYY à HH:mm")}`, pageWidth / 2, footerYPosition + 5, { align: "center" });

    return doc.output("blob");
  };
  return (
    <>
      {/* <ConfirmDialog /> */}
      {isSubmitting ? <Loading /> : null}
      <Dialog
        header="Motif d'annulation"
        visible={visible}
        style={{ width: "50vw" }}
        onHide={() => {
          if (!visible) return;
          setVisible(false);
        }}
      >
        <p className="m-0">{modes.COMMANTAIRE}</p>
      </Dialog>
      {pdfUrl ? (
        <>
          <div className="mt-4">
            <h1 className="mb-3">Reçu générée :</h1>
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
        <div className="px-4 py-3 main_content bg-white has_footer">
          <div className="row">
            <div className="d-flex align-items-center justify-content-between w-100">
              <div className=" row ">
                <div className="d-flex align-items-center justify-content-between ">
                  <div
                    className="  is-mobile d-flex round-indicator hide-on-mobile "
                    style={{ padding: 0 }}
                  >
                    <Image
                      src={venteMed}
                      alt="Image"
                      imageClassName="rounded-4 object-fit-cover hide-on-mobile"
                      imageStyle={{ width: "150px", height: "150px" }}
                    />
                  </div>

                  <div className=" ml-2 mb-5 " id="no-margin-left">
                    <div className="row ">
                      <div className="d-flex ">
                        <label className="label mb-1 ">Réf.vente</label>
                        <div className=""></div>
                        <span className="font-bold px-3">
                          :{modes?.NUMERO_VENTE ? modes?.NUMERO_VENTE : "-"}
                        </span>
                      </div>
                    </div>

                    <div className="row">
                      <div className="d-flex ">
                        <label className="label mb-1">Client </label>
                        <div className=""> </div>
                        <span className="font-bold px-5 ml-2">
                          :{" "}
                          {modes?.clients?.NOM_CLIENT
                            ? modes?.clients?.NOM_CLIENT
                            : "-"}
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
                  navigate("/Ventes");
                }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  fill="currentColor"
                  class="bi bi-code"
                  viewBox="0 0 16 16"
                >
                  <path d="M5.854 4.854a.5.5 0 1 0-.708-.708l-3.5 3.5a.5.5 0 0 0 0 .708l3.5 3.5a.5.5 0 0 0 .708-.708L2.707 8zm4.292 0a.5.5 0 0 1 .708-.708l3.5 3.5a.5.5 0 0 1 0 .708l-3.5 3.5a.5.5 0 0 1-.708-.708L13.293 8z" />
                </svg>
              </Button>
            </div>
          </div>

          <div className="row">
            <div className="d-flex align-items-center justify-content-between w-100">
              <div></div>
              {modes.statVente ? (
                <div
                  className="d-flex align-items-center py-1 px-2 rounded  text-center w-max"
                  style={{
                    backgroundColor: statutVenteColor(
                      modes.statVente?.ID_STATUT_VENTE
                    ).backgroundColor,
                    color: statutVenteColor(modes.statVente?.ID_STATUT_VENTE)
                      .textColor,
                  }}
                >
                  <span
                    className="mb-1"
                    dangerouslySetInnerHTML={{
                      __html: statutVenteColor(modes.statVente?.ID_STATUT_VENTE)
                        .icon,
                    }}
                  />
                  <span className="ml-1" style={{ fontSize: 13 }}>
                    {modes.statVente ? modes.statVente.DESCRIPTION : "-"}
                  </span>
                </div>
              ) : (
                "-"
              )}
            </div>
          </div>

          <div className="row ">
            <div className="column w-50 mt-3">
              <div className="form-group col-sm">
                <div className="row">
                  <div className="col-md-3">
                    <label className="label mb-1"> Agent vente</label>
                  </div>
                  <div className="col-sm">
                    :{" "}
                    <span className="font-bold">
                      {modes.utilisateur ? (
                        <span>
                          {modes.utilisateur.NOM ? modes.utilisateur.NOM : "-"}{" "}
                          {modes.utilisateur.PRENOM
                            ? modes.utilisateur.PRENOM
                            : "-"}
                        </span>
                      ) : (
                        "-"
                      )}
                    </span>
                  </div>
                </div>
              </div>
              <hr className="mt-1" />
              <div className="form-group col-sm">
                <div className="row">
                  <div className="col-md-3">
                    <label className="label mb-1"> Date </label>
                  </div>
                  <div className="col-sm">
                    :
                    {iconVisibledate && (
                      <>
                        <span className="font-bold">
                          {" "}
                          {moment(modes?.DATE_VENTE).format("DD/MM/YYYY HH:mm ")}
                        </span>
                        {modes?.ID_STATUT_VENTE == STATUT_VENTE.EN_BROUILLON ? (
                          <>
                            <span className="ml-2">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                fill="currentColor"
                                class="bi bi-pen"
                                viewBox="0 0 16 16"
                                className="cursor-pointer"
                                onClick={toggleDropdowndate}
                              >
                                <path d="m13.498.795.149-.149a1.207 1.207 0 1 1 1.707 1.708l-.149.148a1.5 1.5 0 0 1-.059 2.059L4.854 14.854a.5.5 0 0 1-.233.131l-4 1a.5.5 0 0 1-.606-.606l1-4a.5.5 0 0 1 .131-.232l9.642-9.642a.5.5 0 0 0-.642.056L6.854 4.854a.5.5 0 1 1-.708-.708L9.44.854A1.5 1.5 0 0 1 11.5.796a1.5 1.5 0 0 1 1.998-.001m-.644.766a.5.5 0 0 0-.707 0L1.95 11.756l-.764 3.057 3.057-.764L14.44 3.854a.5.5 0 0 0 0-.708z" />
                              </svg>
                            </span>
                          </>
                        ) : (
                          ""
                        )}
                      </>
                    )}
                    <span className="ml-2">
                      {dropdownVisibledate && (
                        <>
                          <Calendar
                            value={data.DATE_VENTE}
                            name="DATE_VENTE"
                            onClick={(e) => e.stopPropagation()}
                            onChange={(e) => {
                              setValue("DATE_VENTE", e.value);
                              setError("DATE_VENTE", {});
                            }}
                            minDate={new Date()}
                            placeholder="Choisir la date d'expiration"
                            // inputClassName="w-150"
                            className="p-inputtext-sm md:w-15rem w-90"
                          />
                          <Button
                            className="mt-1 ml-3  px-2"
                            size="small"
                            onClick={modifierDate}
                            style={{ backgroundColor: "#757575" }}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              class="bi bi-pencil-square"
                              viewBox="0 0 16 16"
                            >
                              <path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z" />
                              <path
                                fill-rule="evenodd"
                                d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5z"
                              />
                            </svg>
                            <span className="ml-2" style={{ fontWeight: "bold" }}>
                              Modifier
                            </span>
                          </Button>
                        </>
                      )}
                    </span>
                  </div>
                </div>
              </div>
              <hr className="mt-1" />


              <div className="form-group col-sm">
                <div className="row">
                  <div className="col-md-3">
                    <label className="label mb-1"> Note </label>
                  </div>
                  <div className="col-sm " id="paddindleft">
                    :{" "}
                    <span className="font-bold">
                      {modes?.COMMANTAIRE ? (
                        <span
                          className="cursor-pointer"
                          onClick={() => setVisible(true)}
                        >
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            fill="currentColor"
                            class="bi bi-info-circle-fill"
                            viewBox="0 0 16 16"
                          >
                            <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2" />
                          </svg>
                        </span>
                      ) : (
                        "-"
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
                  <div className="col-sm">
                    :{" "}
                    <span className="font-bold">
                      {modes?.TOTAL_VENTE
                        ? parseInt(modes?.TOTAL_VENTE).toLocaleString("fr-FR")
                        : 0}{" "}
                      Fbu
                    </span>
                  </div>
                </div>
              </div>
              <hr className="mt-1" />
              <div className="form-group col-sm">
                <div className="row">
                  <div className="col-md-4">
                    <label className="label mb-1">TVA </label>
                  </div>
                  <div className="col-sm">
                    :{" "}
                    <span className="font-bold">
                      {modes?.TVA
                        ? parseInt(modes?.TVA).toLocaleString("fr-FR")
                        : 0}{" "}
                      Fbu
                    </span>
                  </div>
                </div>
              </div>
              <hr className="mt-1" />
              {modes.statVente &&
                modes.statVente?.ID_STATUT_VENTE != STATUT_VENTE.EN_BROUILLON ? (
                <div>
                  {/* <hr className="mt-1" /> */}
                  <div className="form-group col-sm">
                    <div className="row">
                      <div className="col-md-4">
                        <label className="label mb-1"> Montant paye </label>
                      </div>
                      <div className="col-sm">
                        :{" "}
                        <span className="font-bold">
                          {modes?.MONTANT_PAYE
                            ? parseInt(modes?.MONTANT_PAYE).toLocaleString(
                              "fr-FR"
                            )
                            : 0}{" "}
                          Fbu
                        </span>
                      </div>
                    </div>
                  </div>
                  <hr className="mt-1" />

                  <div className="form-group col-sm">
                    <div className="row">
                      <div className="col-md-4">
                        <label className="label mb-1"> Dette </label>
                      </div>
                      <div className="col-sm">
                        :{" "}
                        <span className="font-bold">
                          {modes?.RESTE_A_PAYE
                            ? parseInt(modes?.RESTE_A_PAYE).toLocaleString(
                              "fr-FR"
                            )
                            : 0}{" "}
                          Fbu
                        </span>
                      </div>
                    </div>
                  </div>
                  <hr className="mt-1" />
                </div>
              ) : null}
            </div>


            {showTableRemise ||
              (modes.statVente &&
                modes.statVente?.ID_STATUT_VENTE ===
                STATUT_VENTE.REMISE_EN_STOCK) ? (
              <>
                <div className="column w-50 mt-3 ">
                  <div className="form-group col-sm"></div>
                  {/* <hr className="mt-1" /> */}

                  <div className="form-group col-sm"></div>
                  {/* <hr className="mt-1" /> */}
                </div>

                <div className="column w-50 mt-3 ">
                  <div className="form-group col-sm">
                    <div className="row">
                      <div className="col-md-4">
                        <label className="label mb-1"> Montant rembourse </label>
                      </div>
                      <div className="col-sm">
                        :{" "}
                        <span className="font-bold">
                          {modes?.MONTANT_REM
                            ? parseInt(modes?.MONTANT_REM).toLocaleString("fr-FR")
                            : 0}{" "}
                          Fbu
                        </span>
                      </div>
                    </div>
                  </div>
                  <hr className="mt-1" />

                  <div className="form-group col-sm"></div>
                </div>
              </>
            ) : (
              <></>
            )}
          </div>

          <div className=" rounded my-2 pr-1 bg-white">
            <h6>Détails vente</h6>
            {(modes.statVente && modes.statVente?.ID_STATUT_VENTE ===STATUT_VENTE.REMISE_EN_STOCK) || !showTableRemise ? (
              <>
                <DataTable
                  value={ldetails}
                  editMode="row"
                  size="small"
                  dataKey="ID_DETAIL_VENTE"
                  onRowEditComplete={onRowEditComplete}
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
                    field="PRIX_UNIT_HTVA"
                    header="P.V.U"
                    editor={(options) => priceEditor(options)}
                    headerStyle={{ fontSize: 14 }}
                    body={(item) => {
                      return item.PRIX_UNIT_HTVA !== 0 ? (
                        <span>
                          {item?.PRIX_UNIT_HTVA
                            ? parseFloat(item.PRIX_UNIT_HTVA).toLocaleString("fr")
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
                    header="TVA"
                    headerStyle={{ fontSize: 14 }}
                    body={(item) => {
                      return (
                        <span>
                          {item?.PRIX_UNIT_HTVA && item?.PRIX_UNIT_TVA
                            ? (
                              parseFloat(item?.PRIX_UNIT_TVA) -
                              parseInt(item?.PRIX_UNIT_HTVA)
                            ).toLocaleString("fr")
                            : 0}{" "}
                          Fbu
                        </span>
                      )
                    }}
                  />
                  <Column
                    field="PRIX_UNIT_TVA"
                    header="P.V.U + TVA"
                    editor={(options) => priceEditor(options)}
                    headerStyle={{ fontSize: 14 }}
                    body={(item) => {
                      return item.PRIX_UNIT_TVA !== 0 ? (
                        <span>
                          {item?.PRIX_UNIT_TVA
                            ? parseFloat(item.PRIX_UNIT_TVA).toLocaleString("fr")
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
                    headerStyle={{ fontSize: 14 }}
                    body={(item) => {
                      return (
                        <span>
                          {item.PRIX_TOTAL_TVA}
                        </span>
                      )
                    }}
                  />
                  {modes.statVente &&
                    modes.statVente?.ID_STATUT_VENTE ===
                    STATUT_VENTE.EN_BROUILLON ? (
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
                                  handleDeletePress(e, [rowData.ID_DETAIL_VENTE])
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
            ) : (
              <>
                <DataTable
                  value={ldetails}
                  editMode="row"
                  size="small"
                  dataKey="ID_DETAIL_VENTE"
                  onRowEditComplete={onRowEditComplete}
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
                    header="Accessoires"
                    editor={(options) => categoriesEditor(options)}
                    headerStyle={{ fontSize: 14 }}
                    body={(item) => (
                      <span>{item.stockV?.accessoires?.NOM_ACCESSOIRE}</span>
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
                          {item.stockV?.accessoires?.CONDITIONNEMENT}
                        </span>
                      ) : (
                        "-"
                      );
                    }}
                  />
                  <Column
                    field="QUANTITE_REM"
                    header="Quantité Remise"
                    editor={(options) => textEditorRem(options)}
                    headerStyle={{ fontSize: 14 }}
                    body={(item) => {
                      return item.QUANTITE_REM !== 0 ? (
                        <span>
                          {item?.QUANTITE_REM
                            ? parseFloat(item?.QUANTITE_REM).toLocaleString("fr")
                            : 0}{" "}
                          {item.stockV?.accessoires?.CONDITIONNEMENT}
                        </span>
                      ) : (
                        "-"
                      );
                    }}
                  />

                  {/* <Column
                  field="DATE_EXP"
                  header="Date peremption"
                  editor={(options) => dateEditor(options)}
                  body={(item) =>
                    item.DATE_EXP ? moment(item.DATE_EXP).format("DD/MM/YYYY HH:mm") : "-"
                  }
                /> */}

                  {(modes.statVente &&
                    modes.statVente?.ID_STATUT_VENTE ===
                    STATUT_VENTE.TOTALEMENT_PAYE) ||
                    (modes.statVente &&
                      modes.statVente?.ID_STATUT_VENTE ===
                      STATUT_VENTE.PARTIELLEMENT_PAYE) ? (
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
                            </>
                          )}
                        </>
                      )}
                    />
                  ) : null}
                </DataTable>
              </>
            )}
          </div>

          {(modes.statVente &&
            modes.statVente.ID_STATUT_VENTE === STATUT_VENTE.EN_BROUILLON) ||
            (modes.statVente &&
              modes.statVente.ID_STATUT_VENTE === STATUT_VENTE.NON_PAYE) ? (
            <>
              {!showTextarea ? (
                <>
                  <form className="form w-100  mt-5 mb-5" onSubmit={handleSubmit}>
                    <h6>Formulaire de détail vente</h6>

                    <div className="form-group mt-5">
                      <div className="row">
                        {/* Réf. */}

                        <div
                          className="col-sm col-sm-3 "
                          style={{ display: "none" }}
                        >
                          <label htmlFor="NUMERO_CMD" className="label mb-0">
                            Réferance
                          </label>

                          <InputText
                            type="text"
                            placeholder="numero vente"
                            id="NUMERO_VENTE"
                            name="NUMERO_VENTE"
                            value={data.NUMERO_VENTE}
                            onChange={handleChange}
                            onBlur={checkFieldData}
                            readOnly
                            className={`w-100 ${hasError("NUMERO_CMD") ? "p-invalid" : ""
                              }`}
                          />
                          <div
                            className="invalid-feedback"
                            style={{ minHeight: 21 }}
                          >
                            {hasError("NUMERO_VENTE")
                              ? getError("NUMERO_VENTE")
                              : ""}
                          </div>
                        </div>

                        {/* Produits */}
                        <div className="col-sm " id="">
                          <label htmlFor="ID_PRODUITS" className="label mb-0">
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
                          <div
                            className="invalid-feedback"
                            style={{ minHeight: 21, display: "block" }}
                          >
                            {hasError("selectAccessoire")
                              ? getError("selectAccessoire")
                              : ""}
                          </div>
                        </div>
                        {/* quantite disponible*/}
                        <div className="col-sm">
                          <label
                            htmlFor="selectAccessoire"
                            className="label mb-0"
                          >
                            Quantité disponible
                          </label>
                          <InputText
                            type="text"
                            placeholder="La quantité disponible"
                            id="selectAccessoire"
                            name="selectAccessoire"
                            value={qteDisponile}
                            onChange={handleChange}
                            onBlur={checkFieldData}
                            disabled
                            className={`w-100 ${hasError("selectAccessoire") ? "p-invalid" : ""
                              }`}
                          />
                          <div
                            className="invalid-feedback"
                            style={{ minHeight: 21, display: "block" }}
                          >
                            {hasError("selectAccessoire")
                              ? getError("selectAccessoire")
                              : ""}
                          </div>
                        </div>

                        {/* <div className="row"> */}
                        <div className="col-sm">
                          <label htmlFor="QUANTITE" className="label mb-0">
                            Quantité
                          </label>
                          <InputText
                            type="text"
                            placeholder="Ecrire la quantité"
                            id="QUANTITE"
                            name="QUANTITE"
                            value={data.QUANTITE}
                            onChange={handleChange} // Utilisez le nouveau gestionnaire
                            onBlur={checkFieldData}
                            className={`w-100 ${errorMessage ? "p-invalid" : ""}`} // Appliquez une classe si erreur
                          />
                          <div
                            className="invalid-feedback"
                            style={{ minHeight: 21, display: "block" }}
                          >
                            {hasError("QUANTITE") ? getError("QUANTITE") : ""}
                          </div>
                        </div>
                        {/* </div> */}
                      </div>
                      <div className="row ">
                        {/* prix unitaire */}

                        <div className="col-sm ">
                          <label
                            htmlFor="selectAccessoire"
                            className="label mb-0"
                          >
                            Prix de vente Unitaire
                          </label>
                          <InputText
                            type="text"
                            placeholder="Ecrire la prix unitaire"
                            id="selectAccessoire"
                            name="selectAccessoire"
                            value={unitPrice}
                            onChange={handleChange}
                            onBlur={checkFieldData}
                            className={`w-100 ${hasError("selectAccessoire") ? "p-invalid" : ""
                              }`}
                          />
                          <div
                            className="invalid-feedback"
                            style={{ minHeight: 21, display: "block" }}
                          >
                            {hasError("selectAccessoire")
                              ? getError("selectAccessoire")
                              : ""}
                          </div>
                        </div>

                        {/* prix unitaire avec TVA*/}
                        <div className="col-sm ">
                          <label
                            htmlFor="selectAccessoire"
                            className="label mb-0"
                          >
                            P.V.U. + TVA
                          </label>
                          <InputText
                            type="text"
                            placeholder="Ecrire la prix unitaire"
                            id="selectAccessoire"
                            name="selectAccessoire"
                            value={unitPriceTVA}
                            onChange={handleChange}
                            onBlur={checkFieldData}
                            className={`w-100 ${hasError("selectAccessoire") ? "p-invalid" : ""
                              }`}
                          />
                          <div
                            className="invalid-feedback"
                            style={{ minHeight: 21, display: "block" }}
                          >
                            {hasError("selectAccessoire")
                              ? getError("selectAccessoire")
                              : ""}
                          </div>
                        </div>

                        <div className="col-sm  hidden">
                          <label htmlFor="PRIX_ACHAT" className="label mb-0">
                            Prix Unitaire
                          </label>
                          <InputText
                            type="text"
                            placeholder="Ecrire la prix unitaire"
                            id="PRIX_ACHAT"
                            name="PRIX_ACHAT"
                            value={unitAchat}
                            onChange={handleChange}
                            onBlur={checkFieldData}
                            className={`w-100 ${hasError("PRIX_ACHAT") ? "p-invalid" : ""
                              }`}
                          />
                          <div
                            className="invalid-feedback"
                            style={{ minHeight: 21, display: "block" }}
                          >
                            {hasError("PRIX_ACHAT") ? getError("PRIX_ACHAT") : ""}
                          </div>
                        </div>

                        {/* Bouton Ajouter */}
                        <div className="col-sm  mb-3">
                          <Button
                            label="Ajouter au panier"
                            type="submit"
                            className="w-100 mt-4"
                            size="small"
                            disabled={isSubmitting}
                          />
                        </div>
                      </div>

                    </div>
                  </form>
                </>
              ) : (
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
              )}
            </>
          ) : null}


          {(modes.statVente &&
            modes.statVente.ID_STATUT_VENTE === STATUT_VENTE.EN_BROUILLON) ||
            (modes.statVente &&
              modes.statVente.ID_STATUT_VENTE ===
              STATUT_VENTE.PARTIELLEMENT_PAYE) ||
            (modes.statVente &&
              modes.statVente.ID_STATUT_VENTE === STATUT_VENTE.NON_PAYE) ? (
            <div
              style={{ position: "absolute", bottom: 0, right: 0 }}
              className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white"
            >
              {modes.statVente && modes.statVente.ID_STATUT_VENTE === STATUT_VENTE.NON_PAYE || modes.statVente.ID_STATUT_VENTE === STATUT_VENTE.PARTIELLEMENT_PAYE || modes.statVente.ID_STATUT_VENTE === STATUT_VENTE.TOTALEMENT_PAYE ? (
                <Button
                  className="mt-3 ml-3 button-mobile"
                  size="small"
                  type="submit"
                  onClick={(e) => {
                    handleGenerateFacture(e, ID_VENTE);
                  }}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    fill="currentColor"
                    className="bi bi-file-earmark-text"
                    viewBox="0 0 16 16"
                  >
                    <path d="M9.293 0H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V5.707L9.293 0zM5 1h4a1 1 0 0 1 1 1v3H5V1zm0 4h5v1H5V5zm0 2h5v1H5V7zm0 2h5v1H5v-1zm0 2h5v1H5v-1z" />
                  </svg>
                  <span className="ml-1" style={{ fontWeight: "bold" }}>
                    Facture
                  </span>
                </Button>
              ) : ""}
              {ldetails.length > 0 ? (
                <>
                  {modes.statVente &&
                    modes.statVente.ID_STATUT_VENTE ===
                    STATUT_VENTE.EN_BROUILLON ? (
                    <>
                      {!showTextarea ? (
                        <>
                          <Button
                            className="mt-3 ml-3 button-mobile"
                            size="small"
                            onClick={(e) => {
                              handleEnvoyerAupaiement(
                                e,
                                ID_VENTE ? ID_VENTE : id
                              );
                            }}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              class="bi bi-send"
                              viewBox="0 0 16 16"
                            >
                              <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576zm6.787-8.201L1.591 6.602l4.339 2.76z" />
                            </svg>
                            <span className="ml-1" style={{ fontWeight: "bold" }}>
                              Envoyer au paiement
                            </span>
                          </Button>
                          <Button
                            className="mt-3 ml-3 button-mobile"
                            size="small"
                            onClick={handleAnnule}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              class="bi bi-x-circle"
                              viewBox="0 0 16 16"
                            >
                              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                              <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                            </svg>
                            <span className="ml-1" style={{ fontWeight: "bold" }}>
                              Annuler
                            </span>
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
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              fill="currentColor"
                              class="bi bi-send-fill"
                              viewBox="0 0 16 16"
                            >
                              <path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 3.178 4.995.002.002.26.41a.5.5 0 0 0 .886-.083zm-1.833 1.89L6.637 10.07l-.215-.338a.5.5 0 0 0-.154-.154l-.338-.215 7.494-7.494 1.178-.471z" />
                            </svg>
                            <span className="ml-1" style={{ fontWeight: "bold" }}>
                              Envoyer
                            </span>
                          </Button>

                          <Button
                            className=" mt-3 ml-3 button-mobile "
                            size="small"
                            onClick={handleRetour}
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              fill="currentColor"
                              class="bi bi-caret-left-fill"
                              viewBox="0 0 16 16"
                            >
                              <path d="m3.86 8.753 5.482 4.796c.646.566 1.658.106 1.658-.753V3.204a1 1 0 0 0-1.659-.753l-5.48 4.796a1 1 0 0 0 0 1.506z" />
                            </svg>
                            <span className="ml-1" style={{ fontWeight: "bold" }}>
                              Retour
                            </span>
                          </Button>
                        </>
                      )}
                    </>
                  ) : (
                    <>
                      {isCanceling ? (
                        <div>
                          <div className="col-md-2">
                            <textarea
                              value={data.COMMANTAIRE}
                              onChange={OnchangeJustification}
                              placeholder="Entrez la raison de l'annulation"
                              rows={3}
                              autoFocus
                              className="mt-3 form-control col-md-3"
                              style={{ width: "950px" }}
                            />
                          </div>
                          {errorMessage && (
                            <div className="text-danger mt-2">{errorMessage}</div>
                          )}
                          <Button
                            className="mt-3 ml-3 button-mobile"
                            size="small"
                            style={{ float: "right" }}
                            onClick={handleSend} // Bouton pour envoyer la justification
                          >
                            Envoyer
                          </Button>
                          <Button
                            className="mt-3 ml-3 button-mobile"
                            size="small"
                            style={{ float: "right", marginRight: "10px" }}
                            onClick={handleClose} // Fonction pour fermer ou annuler
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              className="bi bi-x-circle"
                              viewBox="0 0 16 16"
                            >
                              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                              <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                            </svg>
                            <span className="ml-1" style={{ fontWeight: "bold" }}>
                              Fermer
                            </span>
                          </Button>
                        </div>
                      ) : (
                        <>
                          <Button
                            className="mt-3 ml-3 button-mobile"
                            size="small"
                            onClick={handleCancelClick} // Montre le textarea lors de l'annulation
                          >
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="16"
                              height="16"
                              fill="currentColor"
                              className="bi bi-x-circle"
                              viewBox="0 0 16 16"
                            >
                              <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                              <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                            </svg>
                            <span className="ml-1" style={{ fontWeight: "bold" }}>
                              Annuler
                            </span>
                          </Button>

                        </>
                      )}
                    </>
                  )}
                </>




              ) : (
                <>
                  <div
                    style={{ position: "absolute", bottom: 0, right: 0 }}
                    className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white"
                  >
                    <div className="mb-7"></div>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div
              style={{ position: "absolute", bottom: 0, right: 0 }}
              className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white"
            >
              {(modes.statVente &&
                modes.statVente.ID_STATUT_VENTE ===
                STATUT_VENTE.PARTIELLEMENT_PAYE) ||
                (modes.statVente &&
                  modes.statVente.ID_STATUT_VENTE === STATUT_VENTE.NON_PAYE) ||
                (modes.statVente &&
                  modes.statVente.ID_STATUT_VENTE ===
                  STATUT_VENTE.TOTALEMENT_PAYE) ? (
                <>
                  {isCanceling ? (
                    <div>
                      <textarea
                        value={data.COMMANTAIRE}
                        onChange={OnchangeJustification}
                        placeholder="Entrez la raison de l'annulation"
                        rows={3}
                        autoFocus
                        className="mt-3 form-control"
                        style={{ width: "1000px" }}
                      />
                      {errorMessage && (
                        <div className="text-danger mt-2">{errorMessage}</div>
                      )}
                      <Button
                        className="mt-3 ml-3 button-mobile"
                        size="small"
                        style={{ float: "right" }}
                        onClick={handleSend} // Bouton pour envoyer la justification
                      >
                        Envoyer
                      </Button>
                      <Button
                        className="mt-3 ml-3 button-mobile"
                        size="small"
                        style={{ float: "right", marginRight: "10px" }}
                        onClick={handleClose} // Fonction pour fermer ou annuler
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          fill="currentColor"
                          className="bi bi-x-circle"
                          viewBox="0 0 16 16"
                        >
                          <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                          <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                        </svg>
                        <span className="ml-1" style={{ fontWeight: "bold" }}>
                          Fermer
                        </span>
                      </Button>
                    </div>
                  ) : (
                    <>
                      {/* <Button
                    className="mt-5 ml-5 button-mobile"
                    size="small"
                    onClick={handleCancelClick} // Montre le textarea lors de l'annulation
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      width="16"
                      height="16"
                      fill="currentColor"
                      className="bi bi-x-circle"
                      viewBox="0 0 16 16"
                    >
                      <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                      <path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708" />
                    </svg>
                    <span className="ml-1" style={{ fontWeight: "bold" }}>
                      Annuler
                    </span>
                  </Button> */}
                      <Button
                        className="mt-5 ml-5 button-mobile"
                        size="small"
                        type="submit"
                        onClick={(e) => {
                          handleGenerateFacture(e, ID_VENTE);
                        }}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          fill="currentColor"
                          className="bi bi-file-earmark-text"
                          viewBox="0 0 16 16"
                        >
                          <path d="M9.293 0H3a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V5.707L9.293 0zM5 1h4a1 1 0 0 1 1 1v3H5V1zm0 4h5v1H5V5zm0 2h5v1H5V7zm0 2h5v1H5v-1zm0 2h5v1H5v-1z" />
                        </svg>
                        <span className="ml-1" style={{ fontWeight: "bold" }}>
                          Facture
                        </span>
                      </Button>
                    </>
                  )}
                </>
              ) : null}

              <div className="mb-7"></div>
            </div>
          )}

        </div>
      )}
    </>
  );
}
