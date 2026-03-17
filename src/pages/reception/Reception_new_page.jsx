import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions";
import { Button } from "primereact/button";
import { Dropdown } from "primereact/dropdown";
import { InputTextarea } from "primereact/inputtextarea";
import { InputNumber } from "primereact/inputnumber";
import { useForm } from "../../hooks/useForm";
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle";
import fetchApi from "../../helpers/fetchApi";
import wait from "../../helpers/wait";
import Loading from "../../components/app/Loading";
import { useNavigate } from "react-router-dom";
import { encodeId } from "../../utils/IdEncryption";
//import STATUT_RECEPTIONS from "../../constants/STATUT_RECEPTIONS"; // si défini

const initialForm = {
  ID_FOURNISSEUR: null,
  MONTANT_TOTAL_ACHAT: 0,
  COMMENTAIRES: "",
};

export default function Reception_new_page() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    hasError,
    getError,
    setErrors,
    getErrors,
    checkFieldData,
    isValidate,
  } = useFormErrorsHandle(
    data,
    {
      ID_FOURNISSEUR: { required: true },
    },
    {
      ID_FOURNISSEUR: { required: "Le fournisseur est obligatoire" },
    }
  );

  // 🔹 Charger la liste des fournisseurs
  const fetchFournisseurs = useCallback(async () => {
    try {
      const res = await fetchApi(`/produit/fournisseurs/fetchfourni?rows=100000`);
      const fournisseurOptions = res.result.data.map((f) => ({
        name: f.NOM_COMPLET,
        code: f.ID_FOURNISSEUR,
      }));
      setFournisseurs(fournisseurOptions);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    fetchFournisseurs();
  }, [fetchFournisseurs]);

  // 🔹 Gérer le submit
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("ID_FOURNISSEUR", data.ID_FOURNISSEUR?.code);
        form.append("MONTANT_TOTAL_ACHAT", data.MONTANT_TOTAL_ACHAT || 0);
        form.append("COMMENTAIRES", data.COMMENTAIRES || "");

        const res = await fetchApi(`/produit/reception/createrecep`, {
          method: "POST",
          body: form,
        });

        dispatch(
          setToastAction({
            severity: "success",
            summary: "Réception créée",
            detail: "La réception a été créée avec succès.",
            life: 3000,
          })
        );

       const data_recup = res.result;
       const url = `/reception/detail/${encodeId(data_recup.ID_RECEPTION)}`;
        navigate(url);
      } else {
        setErrors(getErrors());
        dispatch(
          setToastAction({
            severity: "error",
            summary: "Validation échouée",
            detail: "Veuillez corriger les erreurs pour continuer.",
            life: 3000,
          })
        );
      }
    } catch (error) {
      console.error(error);
      dispatch(
        setToastAction({
          severity: "error",
          summary: "Erreur du système",
          detail: "Erreur du système, veuillez réessayer plus tard.",
          life: 3000,
        })
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // 🔹 Breadcrumb
  useEffect(() => {
    document.title = "Nouvelle Réception";
    dispatch(
      setBreadCrumbItemsAction([
        { path: "reception",
           name: "Liste" },
        { path: "reception_add",
           name: "Nouveau" },
      ])
    );
    return () => {
      dispatch(setBreadCrumbItemsAction([]));
    };
  }, []);

  return (
    <>
      {isSubmitting && <Loading />}
      <div className="px-4 py-3 main_content bg-white has_footer">
        <div className="row">
          <div className="d-flex align-items-center justify-content-between w-100">
            <h1 className="mb-3">Nouvelle Réception</h1>
            <div className="d-flex align-items-center">
              <Button
                className="mb-3 ml-3 button-mobile px-2 py-1"
                label="Retour"
                size="small"
                onClick={() => navigate("/reception")}
              />
            </div>
          </div>
          <hr className="w-100" />
        </div>

        <form className="form w-100 mt-5" onSubmit={handleSubmit}>
          <div className="form-group col-sm mt-4">
            {/* Fournisseur */}
            <div className="row align-items-center mb-4">
              <div className="col-md-2">
                <label htmlFor="ID_FOURNISSEUR" className="label mb-1">
                  Fournisseur
                </label>
              </div>
              <div className="col-sm">
                <Dropdown
                  value={data.ID_FOURNISSEUR}
                  options={fournisseurs}
                  onChange={(e) => setValue("ID_FOURNISSEUR", e.value)}
                  optionLabel="name"
                  id="ID_FOURNISSEUR"
                  filter
                  filterBy="name"
                  placeholder="Sélectionner un fournisseur"
                  className={`w-100 ${hasError("ID_FOURNISSEUR") ? "p-invalid" : ""}`}
                />
                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                  {hasError("ID_FOURNISSEUR") ? getError("ID_FOURNISSEUR") : ""}
                </div>
              </div>
            </div>

            {/* Montant total */}
            <div className="row align-items-center mb-4 hidden">
              <div className="col-md-2">
                <label htmlFor="MONTANT_TOTAL_ACHAT" className="label mb-1">
                  Montant total
                </label>
              </div>
              <div className="col-sm">
                <InputNumber
                  id="MONTANT_TOTAL_ACHAT"
                  value={data.MONTANT_TOTAL_ACHAT}
                  onValueChange={(e) => setValue("MONTANT_TOTAL_ACHAT", e.value || 0)}
                  mode="currency"
                  currency="BIF"
                  locale="fr-FR"
                  className="w-100"
                />
              </div>
            </div>

            {/* Commentaires */}
            <div className="row align-items-start mb-4">
              <div className="col-md-2">
                <label htmlFor="COMMENTAIRES" className="label mb-1">
                  Commentaires
                </label>
              </div>
              <div className="col-sm">
                <InputTextarea
                  id="COMMENTAIRES"
                  value={data.COMMENTAIRES}
                  onChange={(e) => setValue("COMMENTAIRES", e.target.value)}
                  rows={3}
                  autoResize
                  className="w-100"
                />
              </div>
            </div>
          </div>

          {/* Boutons */}
          <div
            style={{ position: "absolute", bottom: 0, right: 0 }}
            className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white"
          >
            <Button
              label="Réinitialiser"
              type="reset"
              outlined
              className="mt-3"
              size="small"
              onClick={(e) => {
                e.preventDefault();
                setData(initialForm);
                setErrors({});
              }}
            />
            <Button
              label="Valider"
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
