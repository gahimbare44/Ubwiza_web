import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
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
import { FileUpload } from "primereact/fileupload";
import wait from "../../../helpers/wait";
import Loading from "../../../components/app/Loading";
import { useNavigate, useParams } from "react-router-dom";
import { Image } from "primereact/image";
import { administration_routes_items } from "../../../routes/admin/administration_routes";

const initialForm = {
  LIBELLE: "",
};

export default function Types_de_compte_page_Edit() {
  const dispacth = useDispatch();
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [showCalendar, setShowCalendar] = useState(false);
  const [profil, setProfil] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { ID_TYPE_COMPTE } = useParams();
  const [loadingUtilisateur, setLoadingUtilisateur] = useState(true);
  const [categories, setCategories] = useState([]);
  const [clients, setClients] = useState([]);
  const [types_de_compte, setTypes_de_compte] = useState([]);
  const [codes, setCodes] = useState(null);
  const { hasError,getError, setErrors,checkFieldData,isValidate,setError,getErrors, } = useFormErrorsHandle(data,
    {
      LIBELLE: {
        required: true,
        length: [1, 50],
        alpha: true,
      },
    },
    {
      LIBELLE: {
        required: "Ce champ est obligatoire",
        length: "Libelle ne doit pas depasser max(25 caracteres)",
        alpha: "Libelle  est invalide",
      },
    }
  );
  const handleVisibility = (e) => {
    setShowCalendar(!showCalendar);
  };

 


  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("LIBELLE", data.LIBELLE);
        const res = await fetchApi(`/comptabilite/typeCompte/update/${ID_TYPE_COMPTE}`, {
          method: "PUT",
          body: form,
        });
        dispacth(
          setToastAction({
            severity: "success",
            summary: "Type de compte modifié",
            detail: "Types de compte a été modifié avec succès",
            life: 3000,
          })
        );
        navigate("/typecompte");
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
            firstErrorElement.getBoundingTypes_de_recettesRect().top +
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
            firstErrorElement.getBoundingTypes_de_recettesRect().top +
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

  //console.log(data.name);
  useEffect(() => {
    (async () => {
      try {
        const res = await fetchApi(`/comptabilite/typeCompte/find/${ID_TYPE_COMPTE}`);
        const uti = res.result;
        setData({
            LIBELLE: uti?.LIBELLE,
        });
        setTypes_de_compte(uti);
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingUtilisateur(false);
      }
    })();
  }, []);




  useEffect(() => {
    document.title="Edit types_de_compte"
    dispacth(setBreadCrumbItemsAction([
      administration_routes_items.typecompte,
      administration_routes_items.typecompte_edit

    // {
    //     path: 'types_de_compte',
    //     name: 'types_de_compte'
    //   },
    //   {
    //     path: 'types_de_compte/edit/:ID_TYPE_',COMPTE
    //     name: 'Modifier'
    //   },
    ]));

    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);

  return (
    <>
      {isSubmitting ? <Loading /> : null}
      <div className="px-4 py-3 main_content bg-white has_footer">
        <div className="">
          <h3 className="mb-3">{types_de_compte.LIBELLE}</h3>
          <hr className="w-100" />
        </div>
        <form className="form w-75 mt-5" onSubmit={handleSubmit}>
          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="LIBELLE" className="label mb-1">
                  Libelle
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire libelle d'entite"
                  id="LIBELLE"
                  name="LIBELLE"
                  value={data.LIBELLE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("LIBELLE") ? "p-invalid" : ""}`}
                />
               
              </div>
            </div>
          </div>

          <div
            style={{ position: "absolute", bottom: 0, right: 0 }}
            className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white"
          >
            <Button
              label="Annuler"
              type="reset"
              outlined
              className="mt-3"
              size="small"
              onClick={(e) => {
                navigate("/users");
              }}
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
