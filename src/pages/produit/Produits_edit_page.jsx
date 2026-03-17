import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import {
  setBreadCrumbItemsAction,
  setToastAction,
} from "../../store/actions/appActions";
import { administration_routes_items } from "../../routes/admin/administration_routes";
import { Button } from "primereact/button";
import { useForm } from "../../hooks/useForm";
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle";
import fetchApi from "../../helpers/fetchApi";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { InputTextarea } from "primereact/inputtextarea";
import wait from "../../helpers/wait";
import Loading from "../../components/app/Loading";
import { useNavigate, useParams } from "react-router-dom";
import { Checkbox } from "primereact/checkbox";
import { decodeId } from "../../utils/IdEncryption";

const initialForm = {
  NOM: '',
  STOCK_INITIAL: "",
  STOCK_DISPONIBLE: "",
  PRIX_ACHAT: "",
  PRIX_VENTE: "",
  ID_CATEGORIE: null,
  ID_UNITM: null,
  ETAT: 1,
};

export default function Produits_edit_page() {
  const dispatch = useDispatch();
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [produit, setProduit] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { ID_PRODUITS: encodedStr } = useParams();
  const ID_PRODUITS = decodeId(encodedStr);
  const [loadingProduit, setLoadingProduit] = useState(true);
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingUniteMesure, setLoadingUniteMesure] = useState(false);
  const [categories, setCategories] = useState([]);
  const [uniteMesures, setUniteMesures] = useState([]);
  const [selectedCategorie, setSelectedCategorie] = useState(null);
  const [selectedUniteMesure, setSelectedUniteMesure] = useState(null);
  const [manualErrors, setManualErrors] = useState({});

  const { hasError, getError, setErrors, checkFieldData, isValidate, getErrors, setError } = useFormErrorsHandle(data, {
    NOM: {
      required: true,
      length: [1, 200],
      alpha: true
    },
    STOCK_INITIAL: {
      required: true,
      decimal: true
    },
    STOCK_DISPONIBLE: {
      required: true,
      decimal: true
    },
    PRIX_ACHAT: {
      required: true,
      decimal: true
    },
    PRIX_VENTE: {
      required: true,
      decimal: true
    },
    ID_CATEGORIE: {
      required: true
    },
    ID_UNITM: {
      required: true
    },
    ETAT: {
      required: true
    },
  }, {
    NOM: {
      required: "Ce champ est obligatoire",
      length: "Le nom ne doit pas dépasser 200 caractères",
      alpha: "Le nom est invalide"
    },
    STOCK_INITIAL: {
      required: "Le stock initial est obligatoire",
      decimal: "Le stock initial doit être un nombre"
    },
    STOCK_DISPONIBLE: {
      required: "Le stock disponible est obligatoire",
      decimal: "Le stock disponible doit être un nombre"
    },
    PRIX_ACHAT: {
      required: "Ce champ est obligatoire",
      decimal: "Le prix d'achat doit être un nombre"
    },
    PRIX_VENTE: {
      required: "Ce champ est obligatoire",
      decimal: "Le prix de vente doit être un nombre"
    },
    ID_CATEGORIE: {
      required: "La catégorie est obligatoire"
    },
    ID_UNITM: {
      required: "L'unité de mesure est obligatoire"
    },

  });

  const validateAll = async () => {
    const isFormValid = await isValidate();
    return isFormValid;
  };

  // Fetch des catégories
  const fetchCategories = useCallback(async () => {
    try {
      setLoadingCategories(true);
      const res = await fetchApi("/produit/categories/fetch?rows=1000");
      setCategories(res.result.data.map(item => ({
        name: item.LIBELLE,
        value: item.ID_CATEGORIE
      })));
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  // Fetch des unités de mesure
  const fetchUniteMesure = useCallback(async () => {
    try {
      setLoadingUniteMesure(true);
      const res = await fetchApi("/produit/unite/fetch?rows=1000");
      setUniteMesures(res.result.data.map(item => ({
        name: `${item.LIBELLE} (${item.SYMBOLE})`,
        value: item.ID_UNITM
      })));
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingUniteMesure(false);
    }
  }, []);

  const handleCategorieChange = (e) => {
    setSelectedCategorie(e.value);
    setValue("ID_CATEGORIE", e.value);
  };

  const handleUniteMesureChange = (e) => {
    setSelectedUniteMesure(e.value);
    setValue("ID_UNITM", e.value);
  };

  const handleEtatChange = (e) => {
    setValue("ETAT", e.checked ? 1 : 0);
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      const isValid = await validateAll();

      if (isValid) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("NOM", data.NOM);
        form.append("STOCK_INITIAL", data.STOCK_INITIAL);
        form.append("STOCK_DISPONIBLE", data.STOCK_DISPONIBLE);
        form.append("PRIX_ACHAT", data.PRIX_ACHAT);
        form.append("PRIX_VENTE", data.PRIX_VENTE);
        form.append("ID_CATEGORIE", data.ID_CATEGORIE);
        form.append("ID_UNITM", data.ID_UNITM);
        form.append("ETAT", data.ETAT);

        const res = await fetchApi(`/produit/produits/update/${ID_PRODUITS}`, {
          method: "PUT",
          body: form,
        });

        dispatch(
          setToastAction({
            severity: "success",
            summary: "Produit modifié",
            detail: "Le produit a été modifié avec succès",
            life: 3000,
          })
        );
        navigate('/produits');
      } else {
        const allErrors = getErrors();
        console.log("Erreurs de validation:", allErrors);
        setErrors(allErrors);
        dispatch(
          setToastAction({
            severity: "error",
            summary: 'La validation des données a échouée',
            detail: 'Veuillez corriger les erreurs mentionnées pour continuer',
            life: 3000,
          })
        );
        await wait(500);
        scrollToFirstError();
      }
    } catch (error) {
      console.log(error);
      if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
        dispatch(setToastAction({
          severity: 'error',
          summary: 'Erreur de validation',
          detail: error.message || 'Erreur de validation des données',
          life: 3000
        }));
        await wait(500);
        scrollToFirstError();
      } else {
        dispatch(setToastAction({
          severity: 'error',
          summary: 'Erreur du système',
          detail: 'Erreur du système, réessayez plus tard',
          life: 3000
        }));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const scrollToFirstError = () => {
    const header = document.querySelector('header');
    const nav = document.querySelector('nav');
    const firstErrorElement = document.querySelector(".p-invalid");
    if (firstErrorElement) {
      var headerHeight = 0;
      if (header) headerHeight += header.offsetHeight;
      if (nav) headerHeight += nav.offsetHeight;
      const scrollPosition = firstErrorElement.getBoundingClientRect().top + window.scrollY - headerHeight;
      window.scrollTo({
        top: scrollPosition,
        behavior: 'smooth'
      });
    }
  };

  const resetForm = () => {
    if (produit) {
      setData({
        NOM: produit.NOM,
        STOCK_INITIAL: produit.STOCK_INITIAL,
        STOCK_DISPONIBLE: produit.STOCK_DISPONIBLE,
        PRIX_ACHAT: produit.PRIX_ACHAT,
        PRIX_VENTE: produit.PRIX_VENTE,
        ID_CATEGORIE: produit.ID_CATEGORIE,
        ID_UNITM: produit.ID_UNITM,
        ETAT: produit.ETAT,
      });
      setSelectedCategorie(produit.ID_CATEGORIE);
      setSelectedUniteMesure(produit.ID_UNITM);
    }
    setErrors({});
    setManualErrors({});
  };

  useEffect(() => {
    (async () => {
      try {
        const res = await fetchApi(`/produit/produits/find/${ID_PRODUITS}`);
        const prod = res.result;
        setProduit(prod);
        setData({
          NOM: prod.NOM,
          STOCK_INITIAL: prod.STOCK_INITIAL,
          STOCK_DISPONIBLE: prod.STOCK_DISPONIBLE,
          PRIX_ACHAT: prod.PRIX_ACHAT,
          PRIX_VENTE: prod.PRIX_VENTE,
          ID_CATEGORIE: prod.ID_CATEGORIE,
          ID_UNITM: prod.ID_UNITM,
          ETAT: prod.ETAT,
        });
        setSelectedCategorie(prod.ID_CATEGORIE);
        setSelectedUniteMesure(prod.ID_UNITM);
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingProduit(false);
      }
    })();
  }, [ID_PRODUITS]);

  useEffect(() => {
    dispatch(
      setBreadCrumbItemsAction([
        administration_routes_items.produit,
        administration_routes_items.edit_produits,
      ])
    );
    fetchCategories();
    fetchUniteMesure();
    return () => {
      dispatch(setBreadCrumbItemsAction([]));
    };
  }, []);

  if (loadingProduit) {
    return (
      <div className="d-flex justify-content-center align-items-center h-100 w-100">
        <Loading />
      </div>
    );
  }

  return (
    <>
      {isSubmitting && <Loading />}
      <div className="px-4 py-3 main_content bg-white has_footer" style={{ fontFamily: 'Poppins, sans-serif' }}>
        <div className="">
          <h1 className="mb-3">Modifier le produit</h1>
          <hr className="w-100" />
        </div>
        <form className="form w-75 mt-5" onSubmit={handleSubmit}>
          {/* Nom du produit */}
          <div className="form-group col-sm mb-3">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="NOM" className="label mb-1">
                  Nom du produit
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  autoFocus
                  type="text"
                  placeholder="Ecrire le nom du produit"
                  id="NOM"
                  name="NOM"
                  value={data.NOM}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("NOM") ? "p-invalid" : ""}`}
                />
                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                  {hasError("NOM") ? getError("NOM") : ""}
                </div>
              </div>
            </div>
          </div>

          {/* Catégorie */}
          <div className="form-group col-sm mb-3">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="ID_CATEGORIE" className="label mb-1">
                  Catégorie
                </label>
              </div>
              <div className="col-sm">
                <Dropdown
                  value={selectedCategorie}
                  options={categories}
                  onChange={handleCategorieChange}
                  optionLabel="name"
                  optionValue="value"
                  id="ID_CATEGORIE"
                  filter
                  filterBy="name"
                  placeholder="Sélectionner une catégorie"
                  emptyFilterMessage="Aucune catégorie trouvée"
                  emptyMessage="Aucune catégorie trouvée"
                  loading={loadingCategories}
                  onHide={() => {
                    checkFieldData({ target: { name: "ID_CATEGORIE" } });
                  }}
                  className={`w-100 ${hasError("ID_CATEGORIE") ? "p-invalid" : ""}`}
                  showClear
                />
                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                  {hasError("ID_CATEGORIE") ? getError("ID_CATEGORIE") : ""}
                </div>
              </div>
            </div>
          </div>

          {/* Unité de mesure */}
          <div className="form-group col-sm mb-3">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="ID_UNITM" className="label mb-1">
                  Unité de mesure
                </label>
              </div>
              <div className="col-sm">
                <Dropdown
                  value={selectedUniteMesure}
                  options={uniteMesures}
                  onChange={handleUniteMesureChange}
                  optionLabel="name"
                  optionValue="value"
                  id="ID_UNITM"
                  filter
                  filterBy="name"
                  placeholder="Sélectionner une unité de mesure"
                  emptyFilterMessage="Aucune unité trouvée"
                  emptyMessage="Aucune unité trouvée"
                  loading={loadingUniteMesure}
                  onHide={() => {
                    checkFieldData({ target: { name: "ID_UNITM" } });
                  }}
                  className={`w-100 ${hasError("ID_UNITM") ? "p-invalid" : ""}`}
                  showClear
                />
                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                  {hasError("ID_UNITM") ? getError("ID_UNITM") : ""}
                </div>
              </div>
            </div>
          </div>

          {/* Prix d'achat */}
          <div className="form-group col-sm mb-3">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="PRIX_ACHAT" className="label mb-1">
                  Prix d'achat
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire prix d'achat"
                  id="PRIX_ACHAT"
                  name="PRIX_ACHAT"
                  value={data.PRIX_ACHAT}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("PRIX_ACHAT") ? "p-invalid" : ""}`}
                />
                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                  {hasError("PRIX_ACHAT") ? getError("PRIX_ACHAT") : ""}
                </div>
              </div>
            </div>
          </div>

          {/* Prix de vente */}
          <div className="form-group col-sm mb-3">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="PRIX_VENTE" className="label mb-1">
                  Prix de vente
                </label>
              </div>
              <div className="col-sm ">
                <InputText
                  type="text"
                  placeholder="Ecrire prix de vente"
                  id="PRIX_VENTE"
                  name="PRIX_VENTE"
                  value={data.PRIX_VENTE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("PRIX_VENTE") ? "p-invalid" : ""}`}
                />
                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                  {hasError("PRIX_VENTE") ? getError("PRIX_VENTE") : ""}
                </div>
              </div>
            </div>
          </div>

          {/* Stock initial */}
          <div className="form-group col-sm mb-3">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="STOCK_INITIAL" className="label mb-1">
                  Stock initial
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Stock initial"
                  id="STOCK_INITIAL"
                  name="STOCK_INITIAL"
                  value={data.STOCK_INITIAL}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("STOCK_INITIAL") ? "p-invalid" : ""}`}
                />
                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                  {hasError("STOCK_INITIAL") ? getError("STOCK_INITIAL") : ""}
                </div>
              </div>
            </div>
          </div>

          {/* Stock disponible */}
          <div className="form-group col-sm mb-3">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="STOCK_INITIAL" className="label mb-1">
                  Stock disponible
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Stock disponible"
                  id="STOCK_DISPONIBLE"
                  name="STOCK_DISPONIBLE"
                  value={data.STOCK_DISPONIBLE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("STOCK_DISPONIBLE") ? "p-invalid" : ""}`}
                />
                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                  {hasError("STOCK_DISPONIBLE") ? getError("STOCK_DISPONIBLE") : ""}
                </div>
              </div>
            </div>
          </div>

          {/* État */}
          <div className="form-group col-sm mb-3">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="ETAT" className="label mb-1">
                  État
                </label>
              </div>
              <div className="col-sm d-flex align-items-center">
                <Checkbox
                  inputId="ETAT"
                  name="ETAT"
                  checked={data.ETAT === 1}
                  onChange={handleEtatChange}
                />
                <label htmlFor="ETAT" className="ml-2 mb-0">
                  Activer le produit
                </label>
              </div>
            </div>
          </div>

          {/* Boutons */}
          <div style={{ position: "absolute", bottom: 0, right: 0 }} className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white">
            <Button
              label="Réinitialiser"
              type="reset"
              outlined
              className="mt-3"
              size="small"
              onClick={resetForm}
            />
            <Button
              label="Modifier"
              type="submit"
              className="mt-3 ml-3"
              size="small"
              disabled={isSubmitting}
            />
          </div>
        </form>
      </div>
    </>
  );
}