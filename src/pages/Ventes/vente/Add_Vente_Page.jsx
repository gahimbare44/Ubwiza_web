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
import { useNavigate } from "react-router-dom";
import { InputMask } from "primereact/inputmask";
import { Tooltip } from "primereact/tooltip";
import { encodeId } from "../../../utils/IdEncryption";
import { administration_routes_items } from "../../../routes/admin/administration_routes";

const initialForm = {
  DATE_VENTE: "",
  ID_CLIENT: "",
 

  ADRESSE_CLIENT: "",
  EMAIL: "",
  TEL: "",
  NOM_CLIENT: "",
};

export default function Add_Vente_Page() {
  const dispacth = useDispatch();

  const [loading, setLoading] = useState(true);
  const [cmdclient, setCmdclient] = useState([]);
  const [proprietaire, setProprietaire] = useState([]);
  const [motifVente, setMotifVente] = useState([]);
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [countries, setCountries] = useState([]);
  const navigate = useNavigate();
  const [periode, setPeriode] = useState([]);
  const [codes, setcodes] = useState(null);
  const [selectedClient, setSelectedClient] = useState(null);
  const [lazyState, setlazyState] = useState({
    first: 0,
    rows: 10,
    page: 1,
    sortField: null,
    sortOrder: null,
    search: "",
    filters: {
      name: { value: "", matchMode: "contains" },
      "country.name": { value: "", matchMode: "contains" },
      company: { value: "", matchMode: "contains" },
      "representative.name": { value: "", matchMode: "contains" },
    },
  });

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
      DATE_VENTE: {
        required: true,
      },

      ID_CLIENT: {
        required: true,
      },

      NOM_CLIENT: {
        required:false,
        length: [1, 100],
        alpha: true,
      },

      TEL: {
        required:false,
        length: [1, 20],
        alpha: true,
      },

      EMAIL: {
        required:false,
        length: [1, 100],
        alpha: true,
      },
      ADRESSE_CLIENT: {
        required:false,
        length: [1, 100],
        alpha: true,
      },
    },
    {
      ID_CLIENT: {
        required: "Ce champ est obligatoire",
      },

      DATE_VENTE: {
        required: "Ce champ est obligatoire",
      },
      NOM_CLIENT: {
        required: "Ce champ est obligatoire",
        length: "Le nom    ne doit pas depasser max(100 caracteres)",
        alpha: "Le nom   est invalide",
      },

      TEL: {
        //required: "Ce champ est obligatoire",
        length:
          "Le numero du telephone   ne doit pas depasser max(20 caracteres)",
        alpha: "Le numero du telephone  est invalide",
      },

      EMAIL: {
        //required: "Ce champ est obligatoire",
        length: "Email ne doit pas depasser max(100 caracteres)",
        alpha: "email  est invalide",
      },
      ADRESSE_CLIENT: {
        // required: "Ce champ est obligatoire",
        length: "L'adresse ne doit pas depasser max(50 caracteres)",
        alpha: "Adresse est invalide",
      },
    }
  );

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        // form.append("DATE_VENTE", data.DATE_VENTE);
        form.append("DATE_VENTE", moment(data.DATE_VENTE).format("YYYY-MM-DD"));
        form.append(
          "DATE_GARANTIE",
          moment(data.DATE_VENTE, "YYYY-MM-DD")
            .clone()
            .add(3, "days")
            .format("YYYY-MM-DD")
        );

        form.append("ID_CLIENT", data.ID_CLIENT?.code);
        
     
        form.append("NOM_CLIENT", data.NOM_CLIENT);
        form.append("TEL", data.TEL);
        form.append("EMAIL", data.EMAIL);
        form.append("ADRESSE_CLIENT", data.ADRESSE_CLIENT);

        const res = await fetchApi(`/Ventes/Ventes/create`, {
          method: "POST",
          body: form,
        });

        dispacth(
          setToastAction({
            severity: "success",
            summary: "Vente créer",
            detail: "Le vente a bien été lancé avec succès",
            life: 3000,
          })
        );
        const data_recup = res.result;
        const url = `/vent/details/${encodeId(data_recup)}`;

        // to={`/vent/details/${item.ID_VENTE}`}
        navigate(url);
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

  const [newFournisseurOption, setNewFournisseurOption] = useState({
    name: "Nouveau",
    code: 0,
  });

  function customOptionTemplate(option) {
    if (option.code === newFournisseurOption.code) {
      return (
        <div style={{ color: "blue", border: "1px solide #2e2e2e" }}>
          {option.name}
        </div>
      );
    }
    return <div>{option.name}</div>;
  }
  useEffect(() => {
    dispacth(
      setBreadCrumbItemsAction([
        administration_routes_items.Ventes,
        administration_routes_items.Add_Ventes,
      ])
    );
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);

  const invalidClass = (name) => (hasError(name) ? "is-invalid" : "");

  const [newClientOption, setNewClientOption] = useState({
    name: "Nouveau client",
    code: 0,
  });

  const fetchclient = useCallback(async () => {
    try {
      const baseurl = `/client/clients/fetch?`;
      var url = baseurl;
      const res = await fetchApi(url);
      const updatedRef = res.result.data.map((clt) => ({
        name: `${clt.NOM_CLIENT} ${clt.TEL}`,
        code: clt.ID_CLIENT,
      }));
      // Ajouter l'option 'nouveau' à la liste client
      updatedRef.unshift(newClientOption);
      setCmdclient(updatedRef);
    } catch (error) {
      console.log(error);
    }
  }, []);
  useEffect(() => {
    fetchclient();
  }, []);

  const fetchProprietaire = useCallback(async () => {
    try {
      const baseurl = `/administration/proprietaire/fetch?`;
      var url = baseurl;
      const res = await fetchApi(url);
      const updatedRef = res.result.data.map((clt) => ({
        name: `${clt.NOM_PRENOM_RESAUSOCIAUX}`,
        code: clt.ID_PROPRIETAIRE,
      }));
      // Ajouter l'option 'nouveau' à la liste client
      updatedRef.unshift(newClientOption);
      setProprietaire(updatedRef);
    } catch (error) {
      console.log(error);
    }
  }, []);
  useEffect(() => {
    fetchProprietaire();
  }, []);

  // const fetchmotif = useCallback(async () => {
  //   try {
  //     const baseurl = `/ventes/motif/fetch?`;
  //     var url = baseurl;
  //     const res = await fetchApi(url);
  //     const updatedMotif = res.result.data.map((clt) => ({
  //       name: clt.DESCRIPTION,
  //       code: clt.ID_MOTIF,
  //     }));

  //     setMotifVente(updatedMotif);
  //   } catch (error) {
  //     console.log(error);
  //   }
  // }, []);
  // useEffect(() => {
  //   fetchmotif();
  // }, []);
  // const fetchPeriode = useCallback(async () => {
  //   try {
  //     const baseurl = `/ventes/periode/fetch?`;
  //     var url = baseurl;
  //     const res = await fetchApi(url);
  //     const updatedMotif = res.result.data.map((clt) => ({
  //       name: clt.DESCRIPTION,
  //       code: clt.ID_PERIODE,
  //     }));

  //     setPeriode(updatedMotif);
  //   } catch (error) {
  //     console.log(error);
  //   }
  // }, []);
  // useEffect(() => {
  //   fetchPeriode();
  // }, []);

  function customOptionTemplate(option) {
    const customStyle = {
      color: "#000000",
      border: "1px solid #2e2e2e",
      borderRadius: "5px",
      padding: "5px",
      backgroundColor: "#64B5F6",
    };

    if (option.code === newClientOption.code) {
      return <div style={customStyle}>{option.name}</div>;
    }
    return <div>{option.name}</div>;
  }
  const handleClientChange = (e) => {
    setSelectedClient(e.value); // L'ID client sélectionné
    const clt = cmdclient.find((c) => c.code === e.value);
  };

  return (
    <>
      {isSubmitting ? <Loading /> : null}
      <div className="px-4 py-3 main_content bg-white has_footer">
        <div className="row">
          <div className="d-flex align-items-center justify-content-between w-100">
            <h3 className="mb-3">Vente</h3>
            <div className="d-flex align-items-center">
              <div className="form-group ">
                <Button
                  className=" mt-9 mb-3 ml-3 button-mobile  px-2 py-1 "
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
          </div>
          <hr className="w-100" />
        </div>

        

        <form className="form w-100 mt-5" onSubmit={handleSubmit}>
          <div className="form-group col-sm mt-5">
            <div className="row mt-5">
              <div className="col-md-2">
                <label htmlFor="ID_CLIENT" className="label mb-1">
                  Client
                </label>
              </div>
              <div className="col-sm">
                <Dropdown
                  value={data.ID_CLIENT}
                  options={cmdclient}
                  // onChange={handleClientChange}
                  onChange={(e) => setValue("ID_CLIENT", e.value)}
                  optionLabel="name"
                  id="ID_CLIENT"
                  filter
                  filterBy="name"
                  placeholder="Sélectionner le nom du client"
                  emptyFilterMessage="Aucun element trouvee"
                  emptyMessage="Aucun element trouvee"
                  name="ID_CLIENT"
                  onHide={() => {
                    checkFieldData({ target: { name: "ID_CLIENT" } });
                  }}
                  className={`w-100 ${
                    hasError("ID_CLIENT") ? "p-invalid" : ""
                  }`}
                  showClear
                  emptyOption={newClientOption}
                  itemTemplate={customOptionTemplate}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("ID_CLIENT") ? getError("ID_CLIENT") : ""}
                </div>
              </div>
           
            </div>
            <div className="row mt-5">
           
            </div>

            <div className="row">
              <div className="col-md-2">
                <label htmlFor="DATE_VENTE" className="label mb-1">
                  Date vente
                </label>
              </div>
              <div className="col-sm">
                <Calendar
                  value={data.DATE_VENTE}
                  name="DATE_VENTE"
                  onClick={(e) => e.stopPropagation()}
                  onChange={(e) => {
                    setValue("DATE_VENTE", e.value);
                    setError("DATE_VENTE", {});
                  }}
                   minDate={new Date()}
                  placeholder="Choisir la date de vente"
                  inputClassName="w-100"
                  onHide={() => {
                    checkFieldData({ target: { name: "DATE_VENTE" } });
                  }}
                  className={`d-block w-100 ${
                    hasError("DATE_VENTE") ? "p-invalid" : ""
                  }`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("DATE_VENTE") ? getError("DATE_VENTE") : ""}
                </div>
              </div>
            </div>

            {data.DATE_VENTE ? (
              <div className="row ">
                <div className="col-md-2">
                  <label htmlFor="DATE_GARANTIE" className="label mb-1">
                    Date garantie
                  </label>
                </div>
                <div className="col-sm">
                  <InputText
                    type="text"
                    placeholder=""
                    name="DATE_GARANTIE"
                    id="DATE_GARANTIE"
                    value={moment(data.DATE_VENTE, "YYYY-MM-DD")
                      .clone()
                      .add(3, "days")
                      .format("DD/MM/YYYY")}
                    onChange={handleChange}
                    onBlur={checkFieldData}
                    className={`w-100 is-invalid ${
                      hasError("DATE_GARANTIE") ? "p-invalid" : ""
                    }`}
                  />
                  <div
                    className="invalid-feedback"
                    style={{ minHeight: 21, display: "block" }}
                  >
                    {hasError("DATE_GARANTIE") ? getError("DATE_GARANTIE") : ""}
                  </div>
                </div>
              </div>
            ) : null}

            {data?.ID_CLIENT?.code == 0 ? (
              <>
                <div className="form-group row ">
                  <div className="col-md-2">
                    <label htmlFor="NOM_CLIENT" className="label mb-1">
                      Nom du client
                    </label>
                  </div>
                  <div className="col-sm">
                    <InputText
                      type="text"
                      placeholder="Ecrire le nom du client"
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

                  <div className="col-md-2">
                    <label htmlFor="TEL" className="label mb-1">
                      Numéro de téléphone
                    </label>
                  </div>
                  <div className="col-sm">
                    <InputText
                      type="text"
                      placeholder="Ecrire le numéro de téléphone"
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

                <div className="form-group row ">
                  <div className="col-md-2">
                    <label htmlFor="EMAIL" className="label mb-1">
                      E-mail
                    </label>
                  </div>
                  <div className="col-sm">
                    <InputText
                      type="text"
                      placeholder="Ecrire l'email"
                      id="EMAIL"
                      name="EMAIL"
                      value={data.EMAIL}
                      onChange={handleChange}
                      onBlur={checkFieldData}
                      className={`w-100 ${
                        hasError("EMAIL") ? "p-invalid" : ""
                      }`}
                    />
                    <div
                      className="invalid-feedback"
                      style={{ minHeight: 21, display: "block" }}
                    >
                      {hasError("EMAIL") ? getError("EMAIL") : ""}
                    </div>
                  </div>

                  <div className="col-md-2">
                    <label htmlFor="ADRESSE_CLIENT" className="label mb-1">
                      Adresse du client
                    </label>
                  </div>
                  <div className="col-sm">
                    <InputText
                      type="text"
                      placeholder="Ecrire l'adresse du client"
                      id="ADRESSE_CLIENT"
                      name="ADRESSE_CLIENT"
                      value={data.ADRESSE_CLIENT}
                      onChange={handleChange}
                      onBlur={checkFieldData}
                      className={`w-100 ${
                        hasError("ADRESSE_CLIENT") ? "p-invalid" : ""
                      }`}
                    />
                    <div
                      className="invalid-feedback"
                      style={{ minHeight: 21, display: "block" }}
                    >
                      {hasError("ADRESSE_CLIENT")
                        ? getError("ADRESSE_CLIENT")
                        : ""}
                    </div>
                  </div>
                </div>
              </>
            ) : null}
          </div>

          <div
            style={{ position: "absolute", bottom: 0, right: 0 }}
            className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white"
          >
            <Button
              className="mt-3 ml-3 button-mobile"
              size="small"
              type="reset"
              outlined
              onClick={(e) => {
                e.preventDefault();
                setData(initialForm);
                setErrors({});
              }}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                fill="currentColor"
                class="bi bi-arrow-clockwise"
                viewBox="0 0 16 16"
              >
                <path
                  fill-rule="evenodd"
                  d="M8 3a5 5 0 1 0 4.546 2.914.5.5 0 0 1 .908-.417A6 6 0 1 1 8 2z"
                />
                <path d="M8 4.466V.534a.25.25 0 0 1 .41-.192l2.36 1.966c.12.1.12.284 0 .384L8.41 4.658A.25.25 0 0 1 8 4.466" />
              </svg>
              <span className="ml-1" style={{ fontWeight: "bold" }}>
                Reinitialiser
              </span>
            </Button>
            <Button
              className="mt-3 ml-3 button-mobile"
              size="small"
              type="submit"
              disabled={isSubmitting}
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
                Valider
              </span>
            </Button>
          </div>
        </form>
      </div>
    </>
  );
}
