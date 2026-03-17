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
import { useNavigate, useParams } from "react-router-dom";
import { Image } from "primereact/image";
import { Checkbox } from "primereact/checkbox";

const initialForm = {
  LIBELLE: '',
  SYMBOLE: '',
};


export default function UniteMesure_edit_page() {
  const dispacth = useDispatch();
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [showCalendar, setShowCalendar] = useState(false);
  const [marque, setMarque] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { ID_UNITM } = useParams();
  const [oneMarque, setOnePMarque] = useState(null);
  const [loadingMarque, setLoadingMarque] = useState(true);
  const [roles, setRoles] = useState([])

  const { hasError, getError, setErrors, checkFieldData, isValidate, getErrors, setError, } = useFormErrorsHandle(data, {
    LIBELLE: {
    required: true,
    length: [1, 20],
    alpha: true
  },
  SYMBOLE: {
    required: true,
    length: [1, 20],
    alpha: true
  }

}, {
    LIBELLE: {
    required: "Ce champ est obligatoire",
    length: "Unite mesure ne doit pas depasser max(20 caracteres)",
    alpha: "Unite mesure est invalide"
  },
  SYMBOLE: {
    required: "Ce champ est obligatoire",
    length: "Unite mesure ne doit pas depasser max(20 caracteres)",
    alpha: "LUnite mesure est invalide"
  }
});
  const handleVisibility = (e) => {
    setShowCalendar(!showCalendar);
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault()
      if (isValidate()) {
        setIsSubmitting(true)
        const form = new FormData()
        form.append("LIBELLE", data.LIBELLE);
        form.append("SYMBOLE", data.SYMBOLE);
        //form.append('roles', JSON.stringify(roles))
        const res = await fetchApi(`/produit/unite/update/${ID_UNITM}`, {
          method: "PUT",
          body: form,
        });
        dispacth(
          setToastAction({
            severity: "success",
            summary: "Unite mesure modifié",
            detail: " L'unite mesure a été modifié avec succès",
            life: 3000,
          })
        );
        navigate("/uniteMesure");
      }
      else {
        console.log(getErrors())
        setErrors(getErrors());
        dispacth(
          setToastAction({
            severity: "error",
            summary: 'La validation des données a échouée',
            detail: 'Veuillez corriger les erreurs mentionnées pour continuer',
            life: 3000,
          })
        );
        await wait(500)
        const header = document.querySelector('header')
        const nav = document.querySelector('nav')
        const firstErrorElement = document.querySelector(".p-invalid")
        if (firstErrorElement) {
          var headerHeight = 0
          if (header) headerHeight += header.offsetHeight
          if (nav) headerHeight += nav.offsetHeight
          const scrollPosition = firstErrorElement.getBoundingClientRect().top + window.scrollY - headerHeight;
          window.scrollTo({
            top: scrollPosition,
            behavior: 'smooth'
          });
        }

      }
    }
    catch (error) {
      console.log(error)
      if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
        setErrors(error.result);
        dispacth(setToastAction({
          severity: 'error',
          summary: 'Erreur du système',
          detail: 'Erreur du système, réessayez plus tard',
          life: 3000
        }));
        await wait(500)
        const header = document.querySelector('header')
        const nav = document.querySelector('nav')
        const firstErrorElement = document.querySelector(".p-invalid")
        if (firstErrorElement) {
          var headerHeight = 0
          if (header) headerHeight += header.offsetHeight
          if (nav) headerHeight += nav.offsetHeight
          const scrollPosition = firstErrorElement.getBoundingClientRect().top + window.scrollY - headerHeight;
          window.scrollTo({
            top: scrollPosition,
            behavior: 'smooth'
          });
        }
      } else {
        dispacth(setToastAction({
          severity: 'error',
          summary: 'Erreur du système',
          detail: 'Erreur du système, réessayez plus tard',
          life: 3000
        }));
      }

    } finally {
      setIsSubmitting(false)
    }
  }


  


  useEffect(() => {
    (async () => {
      try {
        const res = await fetchApi(`/produit/unite/find/${ID_UNITM}`);
        const mar = res.result;
        setLoadingMarque(mar);
        setData({
          LIBELLE: mar.LIBELLE,
          SYMBOLE: mar.SYMBOLE,


        });

       
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingMarque(false);
      }
    })();
  }, []);

  useEffect(() => {
    dispacth(
      setBreadCrumbItemsAction([
        administration_routes_items.categories,
        administration_routes_items.edit_categories,
      ])
    );
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);


  const invalidClass = (name) => (hasError(name) ? "is-invalid" : "");
  if (loadingMarque) {
    return (
      <div className="d-flex justify-content-center align-items-center h-100 w-100">
        {/* <div className="spinner-border" role="status" /> */}
      </div>
    );
  }
  return (
    <>
      {isSubmitting ? <Loading /> : null}
      <div className="px-4 py-3 main_content bg-white has_footer"style={{ fontFamily: 'Poppins, sans-serif' }}>
        <div className="">
          <h1 className="font-bold text-900 mb-3">
            {marque.LIBELLE}
          </h1>
          <hr className="w-100" />
        </div>
        <form className="form w-75 mt-5" onSubmit={handleSubmit}>
          <div className="form-group col-sm">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="LIBELLE:{
                  " className="label mb-1">
                Libelle
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  autoFocus
                  type="text"
                  placeholder="Ecrire le nom de la categories"
                  id="LIBELLE"
                  name="LIBELLE"
                  value={data.LIBELLE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 is-invalid ${hasError("LIBELLE") ? "p-invalid" : ""
                    }`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("LIBELLE") ? getError("LIBELLE") : ""}
                </div>
              </div>
            </div>
          </div>
          <div className="form-group col-sm">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="SYMBOLE:{
                  " className="label mb-1">
                Symbole
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  autoFocus
                  type="text"
                  placeholder="Ecrire le nom de la categories"
                  id="SYMBOLE"
                  name="SYMBOLE"
                  value={data.SYMBOLE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 is-invalid ${hasError("SYMBOLE") ? "p-invalid" : ""
                    }`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("SYMBOLE") ? getError("SYMBOLE") : ""}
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
