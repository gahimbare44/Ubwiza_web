import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {
  setBreadCrumbItemsAction,
  setToastAction,
} from "../../store/actions/appActions";

import { Button } from "primereact/button";
import { Calendar } from "primereact/calendar";
import { useParams } from "react-router-dom";
import { administration_routes_items } from "../../routes/admin/administration_routes";
import { useForm } from "../../hooks/useForm";
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle";

import fetchApi from "../../helpers/fetchApi";
import { Dropdown } from "primereact/dropdown";
import { InputText } from "primereact/inputtext";
import { FileUpload } from "primereact/fileupload";
import wait from "../../helpers/wait";
import Loading from "../../components/app/Loading";
import { useNavigate } from "react-router-dom";

const initialForm = {
  NOM_CLIENT: "",
  TEL: "",
  ADRESSE_CLIENT: "",
};

export default function Edit_Client_Page() {
  const dispacth = useDispatch();
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [showCalendar, setShowCalendar] = useState(false);
  const [Fournisseurs, setFournisseurs] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { ID_CLIENT } = useParams();
  const navigate = useNavigate();

  const [utilisateur, setUtilisateur] = useState(null);
  const [loadingUtilisateur, setLoadingUtilisateur] = useState(true);
  const {
    hasError,
    getError,
    setErrors,
    checkFieldData,
    run,
    isValidate,
    setError,
  } = useFormErrorsHandle(data, {
    NOM_CLIENT: {
      required: true,
    },
    TEL: {
      required: true,
    },
    ADRESSE_CLIENT: {
      required: true,
    },
  });

  const handleVisibility = (e) => {
    setShowCalendar(!showCalendar);
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (!isValidate()) return false;
      setIsSubmitting(true);
      const form = new FormData();
      form.append("NOM_CLIENT", data.NOM_CLIENT);
      form.append("TEL", data.TEL);
      form.append("ADRESSE_CLIENT", data.ADRESSE_CLIENT);

      const res = await fetchApi(`/client/clients/update/${ID_CLIENT}`, {
        method: "PUT",
        body: form,
      });
      dispacth(
        setToastAction({
          severity: "success",
          summary: "Client Modifié",
          detail: "client a été Modifié avec succès",
          life: 3000,
        })
      );
      navigate("/Clients");
    } catch (error) {
      console.log(error);
      if (error.httpStatus == "UNPROCESSABLE_ENTITY") {
        setErrors(error.result);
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
    (async () => {
      try {
        const res = await fetchApi(`/client/clients/find/${ID_CLIENT}`);
        const uti = res.result;
        setUtilisateur(uti);

        setData({
          NOM_CLIENT: uti.NOM_CLIENT,
          TEL: uti.TEL,
          ADRESSE_CLIENT: uti.ADRESSE_CLIENT,
        });
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingUtilisateur(false);
      }
    })();
  }, []);

  useEffect(() => {
    dispacth(
      setBreadCrumbItemsAction([
        administration_routes_items.Clients,
        administration_routes_items.Edit_Client,
      ])
    );
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);

  return (
    <>
      {isSubmitting ? <Loading /> : null}
      <div className="px-4 py-3 main_content bg-white has_footer" style={{ fontFamily: 'Poppins, sans-serif' }}>
        <div className="">
          <h1 className="mb-3">Modifier Client</h1>
          <hr className="w-100" />
        </div>
        <form className="form w-75 mt-5" onSubmit={handleSubmit}>
          <div className="form-group col-sm">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="nom" className="label mb-1">
                  Nom Et Prenom
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire le nom"
                  id="NOM_CLIENT"
                  name="NOM_CLIENT"
                  value={data.NOM_CLIENT}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 is-invalid ${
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
                  placeholder="Ecrire Votre"
                  name="TEL"
                  value={data.TEL}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 is-invalid ${
                    hasError("TEL") ? "p-invalid" : ""
                  }`}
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
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="ADRESSE_CLIENT" className="label mb-1">
                  ADRESSE
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire Adresse"
                  name="ADRESSE_CLIENT"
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
              label="Annuler"
              type="reset"
              outlined
              className="mt-3"
              size="small"
              onClick={(e) => {
                navigate("/Clients");
              }}
            />
            <Button
              label="Modifier"
              type="submit"
              className="mt-3 ml-3"
              size="small"
              disabled={!isValidate() || isSubmitting}
            />
          </div>
        </form>
      </div>
    </>
  );
}
