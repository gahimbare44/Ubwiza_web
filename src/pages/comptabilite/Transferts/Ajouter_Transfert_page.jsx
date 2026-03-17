import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {
  setBreadCrumbItemsAction,
  setToastAction,
} from "../../../store/actions/appActions";
import { administration_routes_items } from "../../../routes/admin/administration_routes";
import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { useForm } from "../../../hooks/useForm";
import { useFormErrorsHandle } from "../../../hooks/useFormErrorsHandle";
import moment from "moment";
import fetchApi from "../../../helpers/fetchApi";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { FileUpload } from "primereact/fileupload";
import { decodeId } from "../../../utils/IdEncryption";

import wait from "../../../helpers/wait";
import Loading from "../../../components/app/Loading";
import { useNavigate } from "react-router-dom";
import { InputMask } from "primereact/inputmask";

const initialForm = {
  COMPTE_SOURCE: "",
  COMPTE_DESTINATION: "",
  MONTANT: null,
  MOTIF: "",
};

export default function Ajouter_Transfert_page() {
  const dispatch = useDispatch();
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [Comptes, setComptes] = useState([]);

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
      COMPTE_SOURCE: { required: true },
      COMPTE_DESTINATION: { required: true },
      MONTANT: { required: true, decimal: true },
      MOTIF: { required: true, length: [1, 1000], alpha: true },
    },
    {
      COMPTE_SOURCE: { required: "Ce champ est obligatoire" },
      COMPTE_DESTINATION: { required: "Ce champ est obligatoire" },
      MONTANT: { required: "Ce champ est obligatoire",
        decimal:"Montant est ivalide "
       },
      MOTIF: {
        required: "Ce champ est obligatoire",
        length: "Le Motif ne doit pas dépasser 1000 caractères",
        alpha: "Le motif est invalide",
      },
    }
  );

  // const fetchComptes = useCallback(async () => {
  //   try {
  //     const res = await fetchApi(`/comptabilite/comptePaiement/fetch?`);
  //     if (res && res.result && res.result.data) {
  //       setComptes(
        
  //         res.result.data.map((access) => ({
  //           name:(`${access.typecompte.LIBELLE}   :   ${access.MONTANT_DISPONIBLE}`),
  //           code: access.ID_COMPTE,
  //         }))
  //       );
  //     } else {
  //       console.error("Données non trouvées dans la réponse.");
  //     }
  //   } catch (error) {
  //     console.error("Erreur lors de la récupération des comptes :", error);
  //   }
  // }, []);

  // useEffect(() => {
  //   fetchComptes();
  // }, [fetchComptes]);
  const fetchComptes = useCallback(async () => {
    try {
        const res = await fetchApi(`/comptabilite/comptePaiement/fetch?`);
        if (res && res.result && res.result.data) {
            setComptes(
                res.result.data.map((access) => {
                    const montant = access.MONTANT_DISPONIBLE;
                    const color = montant < 0 ? 'red' : 'green'; // Définir la couleur selon la valeur   
                    return {
                        name: (
                            <>
                                {`${access.typecompte.LIBELLE} : `}
                                <span style={{ color }}>{montant}</span>
                            </>
                        ),
                        code: access.ID_COMPTE,
                    };
                })
            );
        } else {
            console.error("Données non trouvées dans la réponse.");
        }
    } catch (error) {
        console.error("Erreur lors de la récupération des comptes :", error);
    }
}, []);
useEffect(() => {
    fetchComptes();
  }, [fetchComptes]);



  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isValidate()) {
      setIsSubmitting(true);
      const form = new FormData();
      form.append("COMPTE_SOURCE", data.COMPTE_SOURCE?.code);
      form.append("COMPTE_DESTINATION", data.COMPTE_DESTINATION?.code);
      form.append("MONTANT", data.MONTANT);
      form.append("MOTIF", data.MOTIF);

      try {
        const res = await fetchApi(`/comptabilite/Transferts/create`, {
          method: "POST",
          body: form,
        });
        dispatch(
          setToastAction({
            severity: "success",
            summary: "Transfert enregistré",
            detail: "Le transfert a été enregistré avec succès",
            life: 3000,
          })
        );
        navigate("/Transferts");
      } 
      
      
      catch (error) {
        console.error(error);


        dispatch(setToastAction({
          severity: "warn",
          summary: "Echec de Transfert",
          detail: "Le Solde est Insuffisant ",
          life: 3000,
      }));
      return; // Sortir de la fonction si le solde est insuffisant
  
        // Gestion des erreurs
      } 
      
      
      
      finally {
        setIsSubmitting(false);
      }
    } else {
      setErrors(getErrors());
    }
  };

  useEffect(() => {
    dispatch(
      setBreadCrumbItemsAction([
        administration_routes_items.Transferts,
        administration_routes_items.New_Transferts,
      ])
    );
    return () => {
      dispatch(setBreadCrumbItemsAction([]));
    };
  }, [dispatch]);




  
  // Filtrer les comptes pour le dropdown de destination
  const filteredComptes = Comptes.filter(
    (compte) => compte.code !== data.COMPTE_SOURCE?.code
  );

  return (
    <>
      {isSubmitting ? <Loading /> : null}
      <div className="px-4 py-3 main_content bg-white has_footer">
        <div>
          <h1 className="mb-3">Nouveau Transfert</h1>
          <hr className="w-100" />
        </div>
        <form className="form w-75 mt-3" onSubmit={handleSubmit}>
          <div className="form-group col-sm mt-2">
            <div className="row mt-3">
              <div className="col-md-4">
                <label htmlFor="COMPTE_SOURCE" className="label mb-1">
                  Compte source
                </label>
              </div>
              <div className="col-sm">
                <Dropdown
                  value={data.COMPTE_SOURCE}
                  options={Comptes}
                  onChange={(e) => setValue("COMPTE_SOURCE", e.value)}
                  optionLabel="name"
                  id="COMPTE_SOURCE"
                  filter
                  placeholder="Sélectionner le compte source"
                  className={`w-100 ${
                    hasError("COMPTE_SOURCE") ? "p-invalid" : ""
                  }`}
                  showClear
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("COMPTE_SOURCE") ? getError("COMPTE_SOURCE") : ""}
                </div>
              </div>
            </div>
          </div>

          <div className="form-group col-sm mt-2">
            <div className="row mt-3">
              <div className="col-md-4">
                <label htmlFor="COMPTE_DESTINATION" className="label mb-1">
                  Compte destination
                </label>
              </div>
              <div className="col-sm">
                <Dropdown
                  value={data.COMPTE_DESTINATION}
                  options={filteredComptes} // Utilisez les comptes filtrés
                  onChange={(e) => setValue("COMPTE_DESTINATION", e.value)}
                  optionLabel="name"
                  id="COMPTE_DESTINATION"
                  filter
                  placeholder="Sélectionner le compte destination"
                  className={`w-100 ${
                    hasError("COMPTE_DESTINATION") ? "p-invalid" : ""
                  }`}
                  showClear
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("COMPTE_DESTINATION")
                    ? getError("COMPTE_DESTINATION")
                    : ""}
                </div>
              </div>
            </div>
          </div>

          <div className="form-group col-sm mt-2">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="MONTANT" className="label mb-1">
                  Montant
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  id="MONTANT"
                  placeholder="Le Montant"
                  name="MONTANT"
                  value={data.MONTANT}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("MONTANT") ? "p-invalid" : ""}`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("MONTANT") ? getError("MONTANT") : ""}
                </div>
              </div>
            </div>
          </div>

          <div className="form-group col-sm mt-2">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="MOTIF" className="label mb-1">
                  Motif
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  name="MOTIF"
                  placeholder="Le Motif de transfert"
                  id="MOTIF"
                  value={data.MOTIF}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("MOTIF") ? "p-invalid" : ""}`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("MOTIF") ? getError("MOTIF") : ""}
                </div>
              </div>
            </div>
          </div>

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
              label="Envoyer"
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
