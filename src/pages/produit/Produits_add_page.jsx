import { useCallback, useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { useRef } from "react";

import {
  setBreadCrumbItemsAction,
  setToastAction,
} from "../../store/actions/appActions";
import { administration_routes_items } from "../../routes/admin/administration_routes";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { Checkbox } from "primereact/checkbox";
import { Dialog } from "primereact/dialog"; // <-- IMPORTANT
import { useForm } from "../../hooks/useForm";
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle";
import fetchApi from "../../helpers/fetchApi";
import wait from "../../helpers/wait";
import Loading from "../../components/app/Loading";
import { useNavigate } from "react-router-dom";

const initialForm = {
  NOM: '',
  STOCK_INITIAL: "",
  PRIX_ACHAT: "",
  PRIX_VENTE: "",
  ID_CATEGORIE: null,
  ID_UNITM: null,
  ETAT: 1,
  EST_MEDICAMENT: false,
  REQUIERT_ORDONNANCE: false,
};

export default function Produits_add_page() {
  const dispacth = useDispatch();
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [loadingCategories, setLoadingCategories] = useState(false);
  const [loadingUniteMesure, setLoadingUniteMesure] = useState(false);
  const [categories, setCategories] = useState([]);
  const [uniteMesures, setUniteMesures] = useState([]);
  const [selectedCategorie, setSelectedCategorie] = useState(null);
  const [selectedUniteMesure, setSelectedUniteMesure] = useState(null);

  // Dialog catégorie
  const [showCategorieDialog, setShowCategorieDialog] = useState(false);
  const [newCategorie, setNewCategorie] = useState("");
  const [savingCategorie, setSavingCategorie] = useState(false);

  const dropdownCategorieRef = useRef(null);
  const dropdownUniteRef = useRef(null);

  // Dialog unité
  // Dialog unité
  const [showUniteMesureDialog, setShowUniteMesureDialog] = useState(false);
  const [newUniteLibelle, setNewUniteLibelle] = useState("");
  const [newUniteSymbole, setNewUniteSymbole] = useState("");
  const [savingUniteMesure, setSavingUniteMesure] = useState(false);


  const { hasError, getError, setErrors, checkFieldData, isValidate, getErrors } =
    useFormErrorsHandle(data, {
      NOM: { required: true, length: [1, 200], alpha: true },
      STOCK_INITIAL: { required: true, number: true },
      PRIX_ACHAT: { required: true, number: true },
      PRIX_VENTE: { required: true, number: true },
      ID_CATEGORIE: { required: true },
      ID_UNITM: { required: true },
      ETAT: { required: true },
    }, {
      NOM: { required: "Ce champ est obligatoire", length: "Le nom ne doit pas dépasser 200 caractères", alpha: "Le nom est invalide" },
      STOCK_INITIAL: { required: "Le stock initial est obligatoire", number: "Le stock initial doit être un nombre" },
      PRIX_ACHAT: { required: "Ce champ est obligatoire", number: "Le prix d'achat doit être un nombre" },
      PRIX_VENTE: { required: "Ce champ est obligatoire", number: "Le prix de vente doit être un nombre" },
      ID_CATEGORIE: { required: "La catégorie est obligatoire" },
      ID_UNITM: { required: "L'unité de mesure est obligatoire" },
    });

  const validateAll = async () => await isValidate();

  const fetchCategories = useCallback(async () => {
    try {
      setLoadingCategories(true);
      const res = await fetchApi("/produit/categories/fetch?rows=1000");
      setCategories(res.result.data.map(item => ({ name: item.LIBELLE, value: item.ID_CATEGORIE })));
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingCategories(false);
    }
  }, []);

  const fetchUniteMesure = useCallback(async () => {
    try {
      setLoadingUniteMesure(true);
      const res = await fetchApi("/produit/unite/fetch?rows=1000");
      setUniteMesures(res.result.data.map(item => ({ name: `${item.LIBELLE} (${item.SYMBOLE})`, value: item.ID_UNITM })));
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

  const handleEtatChange = (e) => setValue("ETAT", e.checked ? 1 : 0);

  const handleAddCategorie = async () => {
    if (!newCategorie.trim()) return;

    setSavingCategorie(true);
    try {
      const form = new FormData();
      form.append("LIBELLE", newCategorie);

      const res = await fetchApi("/produit/categories/create", {
        method: "POST",
        body: form,
      });

      const newCat = {
        name: res.result.LIBELLE,
        value: res.result.ID_CATEGORIE,
      };

      setCategories(prev => [...prev, newCat]);
      setSelectedCategorie(newCat.value);        // ✅
      setValue("ID_CATEGORIE", newCat.value);    // ✅

      setShowCategorieDialog(false);
      setNewCategorie("");

      dispacth(
        setToastAction({
          severity: "success",
          summary: "Catégorie ajoutée",
          detail: "La catégorie a été ajoutée avec succès",
          life: 3000,
        })
      );
    } finally {
      setSavingCategorie(false);
    }
  };


  const handleAddUniteMesure = async () => {
    if (!newUniteLibelle.trim() || !newUniteSymbole.trim()) return;

    setSavingUniteMesure(true);
    try {
      const form = new FormData();
      form.append("LIBELLE", newUniteLibelle);
      form.append("SYMBOLE", newUniteSymbole);

      const res = await fetchApi("/produit/unite/create", {
        method: "POST",
        body: form,
      });

      const newUnit = {
        name: `${res.result.LIBELLE} (${res.result.SYMBOLE})`,
        value: res.result.ID_UNITM,
      };

      setUniteMesures(prev => [...prev, newUnit]);
      setSelectedUniteMesure(newUnit.value);     // ✅
      setValue("ID_UNITM", newUnit.value);       // ✅

      setShowUniteMesureDialog(false);
      setNewUniteLibelle("");
      setNewUniteSymbole("");

      dispacth(
        setToastAction({
          severity: "success",
          summary: "Unité ajoutée",
          detail: "L'unité de mesure a été ajoutée avec succès",
          life: 3000,
        })
      );
    } finally {
      setSavingUniteMesure(false);
    }
  };



  const handleSubmit = async (e) => {
    e.preventDefault();
    const isValid = await validateAll();
    if (!isValid) return setErrors(getErrors());

    setIsSubmitting(true);
    try {
      const form = new FormData();
      Object.keys(initialForm).forEach(key => form.append(key, data[key]));
      await fetchApi("/produit/produits/create", { method: "POST", body: form });
      dispacth(setToastAction({ severity: "success", summary: "Produit enregistré", detail: "Le produit a été enregistré avec succès", life: 3000 }));
      navigate("/produits");
    } catch (error) {
      console.log(error);
      dispacth(setToastAction({ severity: "error", summary: "Erreur", detail: "Erreur du système", life: 3000 }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setData(initialForm);
    setSelectedCategorie(null);
    setSelectedUniteMesure(null);
    setErrors({});
  };

  useEffect(() => {
    dispacth(setBreadCrumbItemsAction([administration_routes_items.produit, administration_routes_items.add_produits]));
    fetchCategories();
    fetchUniteMesure();
    return () => dispacth(setBreadCrumbItemsAction([]));
  }, []);

  return (
    <>
      {isSubmitting && <Loading />}

      {/* Dialog catégorie */}
      <Dialog
        header="Nouvelle catégorie"
        visible={showCategorieDialog}
        modal
        appendTo={document.body}
        onHide={() => setShowCategorieDialog(false)}
        footer={
          <>
            <Button
              label="Annuler"
              icon="pi pi-times"
              onClick={() => setShowCategorieDialog(false)}
              className="p-button-text"
            />
            <Button
              label="Ajouter"
              icon="pi pi-check"
              onClick={handleAddCategorie}
              autoFocus
            />
          </>
        }
      >
        <div className="p-fluid">
          <div className="mb-3">
            <label>Nom de la catégorie</label>
            <InputText
              value={newCategorie}
              onChange={(e) => setNewCategorie(e.target.value)}
              placeholder="Ecrire le nom de la catégorie"
            />
          </div>
        </div>
      </Dialog>



      {/* Dialog unité */}
      <Dialog
        header="Nouvelle unité de mesure"
        visible={showUniteMesureDialog}
        modal
        appendTo={document.body}
        onHide={() => setShowUniteMesureDialog(false)}
        footer={
          <>
            <Button
              label="Annuler"
              icon="pi pi-times"
              onClick={() => setShowUniteMesureDialog(false)}
              className="p-button-text"
            />
            <Button
              label="Ajouter"
              icon="pi pi-check"
              onClick={handleAddUniteMesure}
              autoFocus
            />
          </>
        }
      >
        <div className="p-fluid">
          <div className="mb-3">
            <label>Libellé</label>
            <InputText
              value={newUniteLibelle}
              onChange={(e) => setNewUniteLibelle(e.target.value)}
              placeholder="Ex : Kilogramme"
            />
          </div>

          <div>
            <label>Symbole</label>
            <InputText
              value={newUniteSymbole}
              onChange={(e) => setNewUniteSymbole(e.target.value)}
              placeholder="Ex : kg"
            />
          </div>
        </div>
      </Dialog>

      {/* Formulaire principal */}
      <div className="px-4 py-3 main_content has_footer">
        <h1 className="mb-3">Nouveau produit</h1>
        <hr className="w-100" />
        <form className="form w-80 mt-5" onSubmit={handleSubmit}>
          <div className="form-group col-sm">
            {/* Nom du produit */}

            <div className="row ">
              <div className="col-md-2">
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


              {/* Dropdown catégorie */}

              <div className="col-md-2">
                <label htmlFor="ID_CATEGORIE" className="label mb-1">
                  Catégorie
                </label>
              </div>
              <div className="col-sm">

                <Dropdown
                  ref={dropdownCategorieRef}
                  value={selectedCategorie}
                  options={categories}
                  onChange={handleCategorieChange}
                  optionLabel="name"
                  optionValue="value"
                  filter
                  placeholder="Sélectionner une catégorie"
                  className={`w-100 ${hasError("ID_CATEGORIE") ? "p-invalid" : ""}`}
                  showClear
                  panelFooterTemplate={() => (
                    <div className="p-2">
                      <Button
                        label="Ajouter le categories"
                        icon="pi pi-plus"
                        className="p-button-text w-100"
                        onClick={() => {
                          // dropdownUniteRef.current?.hide(); // ✅ ferme le dropdown
                          setShowCategorieDialog(true);   // ✅ ouvre le dialog
                        }}
                      />
                    </div>
                  )}
                />




              </div>
              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                {hasError("ID_CATEGORIE") ? getError("ID_CATEGORIE") : ""}
              </div>
            </div>


            <div className="row ">
              <div className="col-md-2">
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


              {/* Dropdown catégorie */}

              <div className="col-md-2">
                <label htmlFor="ID_CATEGORIE" className="label mb-1">
                  Unite de mesure
                </label>
              </div>
              <div className="col-sm">
                <Dropdown
                  ref={dropdownUniteRef}
                  value={selectedUniteMesure}
                  options={uniteMesures}
                  onChange={handleUniteMesureChange}
                  optionLabel="name"
                  optionValue="value"
                  filter
                  placeholder="Sélectionner une unité de mesure"
                  loading={loadingUniteMesure}
                  className={`w-100 ${hasError("ID_UNITM") ? "p-invalid" : ""}`}
                  showClear
                  panelFooterTemplate={() => (
                    <div className="p-2">
                      <Button
                        label="Ajouter une unité de mesure"
                        icon="pi pi-plus"
                        className="p-button-text w-100"
                        onClick={() => {
                          // dropdownUniteRef.current?.hide(); // ✅ ferme le dropdown
                          setShowUniteMesureDialog(true);   // ✅ ouvre le dialog
                        }}
                      />
                    </div>
                  )}
                />

              </div>

              <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                {hasError("ID_UNITM") ? getError("ID_UNITM") : ""}
              </div>
            </div>
            <div className="row ">
              <div className="col-md-2">
                <label htmlFor="PRIX_VENTE" className="label mb-1">
                  Prix de vente
                </label>
              </div>
              <div className="col-sm">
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


              {/* Dropdown catégorie */}

              <div className="col-md-2">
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

            <div className="row ">
              <div className="col-md-2">
                <label htmlFor="ETAT" className="label mb-1">
                  État
                </label>
              </div>
              <div className="col-sm">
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

            {/* Boutons */}
            <div style={{ position: "absolute", bottom: 0, right: 0 }} className="w-100 d-flex justify-content-end shadow-4 pb-9 pr-5 bg-white">
              <Button
                label="Réinitialiser"
                type="reset"
                outlined
                className="mt-3"
                size="small"
                onClick={resetForm}
              />
              <Button
                label="Enregistrer"
                type="submit"
                className="mt-3 ml-3"
                size="small"
                disabled={isSubmitting}
              />
            </div>
          </div>
        </form>

      </div>
    </>
  );
}
