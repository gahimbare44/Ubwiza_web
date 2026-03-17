import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {
  setBreadCrumbItemsAction,
  setToastAction,
} from "../../store/actions/appActions";
import { administration_routes_items } from "../../routes/admin/administration_routes";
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
import { useNavigate } from "react-router-dom";
import { InputMask } from "primereact/inputmask";

const initialForm = {
  NOM: "",
  PRENOM: "",
  USERNAME: "",
  ID_PROFIL: null,
  TELEPHONE: "",
  MATRICULE: "",
  IMAGE: null,
};

export default function Add_Client_Page() {
  const dispacth = useDispatch();
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [profil, setProfil] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();

  const {
    hasError,
    getError,
    setErrors,
    getErrors,
    checkFieldData,
    isValidate,
    setError,
  } = useFormErrorsHandle(
    data,
    {
      NOM_CLIENT: {
        required: true,
        length: [1, 100],
        alpha:true,
      },
      TEL: {
        required: true,
        length: [1, 50],
      },
      ADRESSE_CLIENT: {
        required: true,
        length: [1, 50],
        alpha: true,
      },
    },
    {
      NOM_CLIENT: {
        required: "Ce champ est obligatoire ",
        length: "Le nom du client ne doit pas depasser max(100 caracteres)",
        alpha: "Le nom du client est invalide",
        
      },
      TEL: {
        required: "Ce champ est obligatoire",
        length: "Le numero de telephone ne doit pas depasser max(8 chiffres)",
        number: "Le numero de telephone doit etre un nombre",
      },
      ADRESSE_CLIENT: {
        required: "Ce champ est obligatoire",
        length: "Le nom ne doit etre depasser max(255 carateres)",
        alpha: "Le ADRESSE est invalide",
      },
    }
  );

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("NOM_CLIENT", data.NOM_CLIENT);
        form.append("TEL", data.TEL);
        form.append("ADRESSE_CLIENT", data.ADRESSE_CLIENT);

        const res = await fetchApi(`/client/clients/create`, {
          method: "POST",
          body: form,
        });

        dispacth(
          setToastAction({
            severity: "success",
            summary: "Client enregistré",
            detail: "Client a été enregistré avec succès",
            life: 3000,
          })
        );
        navigate("/Clients");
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
    dispacth(
      setBreadCrumbItemsAction([
        administration_routes_items.Clients,
        administration_routes_items.Add_Client,
      ])
    );
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);

  useEffect(() => {
    if (data.IMAGE) {
      checkFieldData({ target: { name: "IMAGE" } });
    }
  }, [data.IMAGE]);

  const invalidClass = (name) => (hasError(name) ? "is-invalid" : "");
  return (
    <>
      {isSubmitting ? <Loading /> : null}
      <div className="px-4 py-3 main_content bg-white has_footer" style={{ fontFamily: 'Poppins, sans-serif' }}>
        <div className="">
          <h1 className="mb-3">Nouveau Client</h1>
          <hr className="w-100" />
        </div>
        <form className="form w-75 mt-5" onSubmit={handleSubmit}>
          <div className="form-group col-sm">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="NOM" className="label mb-1">
                  Nom & Prenom
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire le Nom et Prenom"
                  id="NOM_CLIENT"
                  name="NOM_CLIENT"
                  value={data.NOM_CLIENT}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${
                    hasError("NOM_CLIENT") ? "p-invalid" : ""
                  }`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("NOM_CLIENT") ? getError("NOM_CLIENT") : ""}
                </div>
              </div>
            </div>
          </div>
          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="TEL" className="label mb-1">
                  Telephone
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire Le Numero de Telephone"
                  id="TEL"
                  name="TEL"
                  value={data.TEL}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("TEL") ? "p-invalid" : ""}`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("TEL") ? getError("TEL") : ""}
                </div>
              </div>
            </div>
          </div>
          <div className="form-group col-sm mt-5">
          </div>
          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="ADRESSE_CLIENT" className="label mb-1">
                  Adresse
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire Adresse"
                  name="ADRESSE_CLIENT"
                  id="ADRESSE_CLIENT"
                  value={data.ADRESSE_CLIENT}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 is-invalid ${
                    hasError("ADRESSE_CLIENT") ? "p-invalid" : ""
                  }`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("ADRESSE_CLIENT") ? getError("ADRESSE_CLIENT") : ""}
                </div>
              </div>
            </div>
          </div>

          <div
            style={{ position: "absolute", bottom: 0, right: 0 }}
            className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white"
          >
            <Button
              label="Reinitialiser"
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
