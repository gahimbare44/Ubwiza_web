import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { setBreadCrumbItemsAction, setToastAction } from "../../../store/actions/appActions";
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
import { useNavigate } from "react-router-dom";
import { InputMask } from "primereact/inputmask";
import { Tooltip } from 'primereact/tooltip';
import { encodeId } from "../../../utils/IdEncryption";

const initialForm = {

  DATE_DEBUT: '',
  DATE_FIN:''
};



export default function CreateRapport() {
  const dispacth = useDispatch();
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(data, {


    DATE_DEBUT: {
      required: true,
    },
    DATE_FIN:{
      required:true
    }


  },
    {
      DATE_DEBUT: {
        required: "Ce champ est obligatoire",
      },
      DATE_FIN:{
        required:"Ce champ est obligatoire"
      }

    },
  );


  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("DATE_DEBUT", data.DATE_DEBUT);
        form.append("DATE_FIN", data.DATE_FIN);

        const res = await fetchApi(`/rapportjournalier/rapportjournalier/createrapportJournalier`, {
          method: "POST",
          body: form,
        });

        dispacth(
          setToastAction({
            severity: "success",
            summary: "Rapport journalier créé",
            detail: "Le rapport journalier a bien été initié avec succès.",
            life: 3000,
          })
        );

        const data_rapp = res.result
        const url = `/journalier/detail?id=${encodeId(data_rapp)}`;
        navigate(url);

        // navigate('/journalier')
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
    document.title = "Créaration du rapport"
    dispacth(setBreadCrumbItemsAction([
      {
        path: 'journalier',
        name: 'Liste '
      },
      {
        path: 'journalier_add',
        name: 'Créaration du rapport'
      },
    ]));
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);


  const invalidClass = (name) => (hasError(name) ? "is-invalid" : "");
  return (
    <>
      {isSubmitting ? <Loading /> : null}
      <div className="px-4 py-3 main_content bg-white has_footer">
        <div className="row">
          <div className="d-flex align-items-center justify-content-between w-100">
            <h1 className="mb-3">Créer une rapport journalier</h1>
            <div className="d-flex align-items-center">
              <div className="form-group ">

                <Button
                  className=" mb-3 ml-3 button-mobile  px-2 py-1 "
                  label="Retour"
                  size="small"
                  onClick={() => {
                    navigate("/journalier");
                  }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" class="bi bi-code" viewBox="0 0 16 16">
                    <path d="M5.854 4.854a.5.5 0 1 0-.708-.708l-3.5 3.5a.5.5 0 0 0 0 .708l3.5 3.5a.5.5 0 0 0 .708-.708L2.707 8zm4.292 0a.5.5 0 0 1 .708-.708l3.5 3.5a.5.5 0 0 1 0 .708l-3.5 3.5a.5.5 0 0 1-.708-.708L13.293 8z" />
                  </svg>
                </Button>

              </div>
            </div>
          </div>
          <hr className="w-100" />
        </div>
        <form className="form w-100 mt-5" onSubmit={handleSubmit}>
          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-2 ">
                <label htmlFor="DATE_DEBUT" className="label mb-1">
                  Du
                </label>
              </div>
              <div className="col-sm ">
                <Calendar
                  value={data.DATE_DEBUT}
                  name="DATE_DEBUT"
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    setValue("DATE_DEBUT", e.value);
                    setError("DATE_DEBUT", {});
                  }}
                  // minDate={new Date()}
                  placeholder="Choisir la date debut"
                  inputClassName="w-100"
                  onHide={() => {
                    checkFieldData({ target: { name: "DATE_DEBUT" } });
                  }}

                  className={`d-block w-100 ${hasError("DATE_DEBUT") ? "p-invalid" : ""
                    }`}
                  showTime
                  hourFormat="24"
                
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("DATE_DEBUT") ? getError("DATE_DEBUT") : ""}
                </div>
              </div>

              <div className="col-md-2 ">
                <label htmlFor="DATE_FIN" className="label mb-1">
                  Au
                </label>
              </div>
              <div className="col-sm ">
                <Calendar
                  value={data.DATE_FIN}
                  name="DATE_FIN"
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    setValue("DATE_FIN", e.value);
                    setError("DATE_FIN", {});
                  }}
                  // minDate={new Date()}
                  placeholder="Choisir la date fin"
                  inputClassName="w-100"
                  onHide={() => {
                    checkFieldData({ target: { name: "DATE_FIN" } });
                  }}

                  className={`d-block w-100 ${hasError("DATE_FIN") ? "p-invalid" : ""
                    }`}
                  showTime
                  hourFormat="24"
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("DATE_FIN") ? getError("DATE_FIN") : ""}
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
              label="Créer"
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