import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import { setBreadCrumbItemsAction, setToastAction } from "../../store/actions/appActions";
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
import { Tooltip } from 'primereact/tooltip';
import STATUT_REQUIS from "../../constants/STATUT_REQUIS";
import { encodeId } from "../../utils/IdEncryption";

const initialForm = {
  ID_REQUISITION: null,
  ID_FOURNISSEUR: null,
  NOM_COMPLET: '',
  VILLE: '',
  ADRESSE: '',
  TEL: '',
  EMAIL: ''
};



export default function Commande_new_page() {
  const dispacth = useDispatch();

  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [fournisseurs, setFournisseurs] = useState([]);
  const [requisitions, setRequisitions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [countries, setCountries] = useState([]);
  const [codes, setCodes] = useState(null);

  const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError } = useFormErrorsHandle(data,
    {
      ID_REQUISITION: {
        required: true,
      },
      ID_FOURNISSEUR: {
        required: true,
      },

      NOM_COMPLET: {
        required: data.ID_FOURNISSEUR?.code == 0 ? true : false,
        length: [1, 100],
        alpha: true
      },
      ADRESSE: {
        required: data.ID_FOURNISSEUR?.code == 0 ? true : false,
        length: [1, 255],
        alpha: true
      },
      TEL: {
        required: data.ID_FOURNISSEUR?.code == 0 ? true : false,
        length: [1, 20],
        alpha: true
      },
      EMAIL: {
        required: data.ID_FOURNISSEUR?.code == 0 ? true : false,
        length: [1, 100],
        alpha: true,
        email: true
      },
    },
    {
      ID_REQUISITION: {
        required: "Ce champ est obligatoire",
      },
      ID_FOURNISSEUR: {
        required: "Ce champ est obligatoire",
      },
      NOM_COMPLET: {
        required: "Ce champ est obligatoire",
        length: "Le nom d'entite   ne doit pas depasser max(100 caracteres)",
        alpha: "Le nom d'entite  est invalide"
      },

      ADRESSE: {
        required: "Ce champ est obligatoire",
        length: "L'adresse ne doit pas depasser max(255 caracteres)",
        alpha: "Adresse est invalide"
      },
      TEL: {
        required: "Ce champ est obligatoire",
        length: "Le numéro du téléphone  ne doit pas depasser max(20 chiffres)",
        alpha: "Adresse est invalide"
      },
      EMAIL: {
        required: "Ce champ est obligatoire",
        length: "L'e-mail  ne doit pas depasser max(100 caracteres)",
        alpha: "Adresse est invalide",
        email: "Email n'est pas valide"
      }

    }
  );
  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();

        form.append("ID_REQUISITION", data.ID_REQUISITION?.code);
        form.append("ID_FOURNISSEUR", data.ID_FOURNISSEUR?.code);
        form.append("NOM_COMPLET", data.NOM_COMPLET);
        form.append("ADRESSE", data.ADRESSE);
        form.append("TEL", data.TEL);
        form.append("EMAIL", data.EMAIL);
        const res = await fetchApi(`/produit/commande/createcommande`, {
          method: "POST",
          body: form,
        });

        dispacth(
          setToastAction({
            severity: "success",
            summary: "Commande lance",
            detail: "La commande de l'accessoire a bien été lancé avec succès",
            life: 3000,
          })
        );
        const data_recup = res.result
        const url = `/commande/detail?id=${encodeId(data_recup)}`;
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



  const [newFournisseurOption, setNewFournisseurOption] = useState({ name: "Nouveau fournisseur", code: 0 });
  // Liste déroulante des fournisseurs
  const fetchFournisseurs = useCallback(async () => {
    try {
      const res = await fetchApi("/produit/fournisseurs/fetchfourni?rows=1000000&");
      const updatedFournisseurs = res.result.data.map((catg) => ({
        name: catg.NOM_COMPLET,
        code: catg.IDFOURNISSEUR,
      }));
      // Ajouter l'option 'nouveau' à la liste des catégories
      updatedFournisseurs.unshift(newFournisseurOption);
      setFournisseurs(updatedFournisseurs);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchFournisseurs();
  }, []);




  // Liste déroulante des requisitions
  const fetchRequisitions = useCallback(async () => {
    try {
      const res = await fetchApi(`/produit/requisition/fetch?rows=1000000&statut=${STATUT_REQUIS.RECUE}`);
      const updatedRequisitions = res.result.data.map((catg) => ({
        name: catg.REF_REQUISITION,
        code: catg.ID_REQUISITION,
      }));
      setRequisitions(updatedRequisitions);
    } catch (error) {
      console.log(error);
    }
  }, []);

  useEffect(() => {
    fetchRequisitions();
  }, []);



  function customOptionTemplate(option) {
    const customStyle = {
      color: "#000000",
      border: '1px solid #2e2e2e',
      borderRadius: '5px',
      padding: '5px',
      backgroundColor: '#64B5F6'
    };

    if (option.code === newFournisseurOption.code) {
      return <div style={customStyle}>{option.name}</div>;
    }
    return <div>{option.name}</div>;
  }

  useEffect(() => {
    document.title = "Nouveau"
    dispacth(setBreadCrumbItemsAction([
      {
        path: 'commande',
        name: 'Commandes'
      },
      {
        path: 'commande_add',
        name: 'Nouveau'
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
            <h1 className="mb-3">Commande</h1>
            <div className="d-flex align-items-center">
              <div className="form-group ">

                <Button
                  className=" mb-3 ml-3 button-mobile  px-2 py-1 "
                  label="Retour"
                  size="small"
                  onClick={() => {
                    navigate("/commande");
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

            <div className="row mt-5">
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
                  placeholder="Sélectionner le fournisseur"
                  emptyFilterMessage="Aucun element trouvee"
                  emptyMessage="Aucun element trouvee"
                  name="ID_FOURNISSEUR"
                  onHide={() => {
                    checkFieldData({ target: { name: "ID_FOURNISSEUR" } });
                  }}
                  className={`w-100 ${hasError("ID_FOURNISSEUR") ? "p-invalid" : ""
                    }`}
                  showClear
                  emptyOption={newFournisseurOption}
                  itemTemplate={customOptionTemplate}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("ID_FOURNISSEUR") ? getError("ID_FOURNISSEUR") : ""}
                </div>

              </div>

              <div className="col-md-2">
                <label htmlFor="ID_REQUISITION" className="label mb-1">
                  Réquisition
                </label>
              </div>
              <div className="col-sm">
                <Dropdown
                  value={data.ID_REQUISITION}
                  options={requisitions}
                  onChange={(e) => setValue("ID_REQUISITION", e.value)}
                  optionLabel="name"
                  id="ID_REQUISITION"
                  filter
                  filterBy="name"
                  placeholder="Sélectionner la réquisition"
                  emptyFilterMessage="Aucun element trouvee"
                  emptyMessage="Aucun element trouvee"
                  name="ID_REQUISITION"
                  onHide={() => {
                    checkFieldData({ target: { name: "ID_REQUISITION" } });
                  }}
                  className={`w-100 ${hasError("ID_REQUISITION") ? "p-invalid" : ""
                    }`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("ID_REQUISITION") ? getError("ID_REQUISITION") : ""}
                </div>

              </div>


            </div>

            {data?.ID_FOURNISSEUR?.code == 0 ?

              <>


                <div className="row mt-5">
                  <div className="col-md-2">
                    <label htmlFor="NOM_COMPLET" className="label mb-1">
                      Nom complet
                    </label>
                  </div>

                  <div className="col-sm">
                    <InputText
                      type="text"
                      placeholder="Ecrire le nom complet"
                      id="NOM_COMPLET"
                      name="NOM_COMPLET"
                      value={data.NOM_COMPLET}
                      onChange={handleChange}
                      onBlur={checkFieldData}
                      className={`w-100 ${hasError("NOM_COMPLET") ? "p-invalid" : ""}`}
                    />
                    <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                      {hasError("NOM_COMPLET") ? getError("NOM_COMPLET") : ""}
                    </div>
                  </div>

                  <div className="col-md-2">
                    <label htmlFor="EMAIL" className="label mb-1">
                      Email
                    </label>
                  </div>
                  <div className="col-sm">
                    <InputText
                      type="text"
                      placeholder="Ecrire e-mail"
                      id="EMAIL"
                      name="EMAIL"
                      value={data.EMAIL}
                      onChange={handleChange}
                      onBlur={checkFieldData}
                      className={`w-100 ${hasError("EMAIL") ? "p-invalid" : ""}`}
                    />
                    <div
                      className="invalid-feedback"
                      style={{ minHeight: 21, display: "block" }}
                    >
                      {hasError("EMAIL") ? getError("EMAIL") : ""}
                    </div>
                  </div>


                </div>


                <div className="row mt-5">
                  <div className="col-md-2">
                    <label htmlFor="ADRESSE" className="label mb-1">
                      Adresse
                    </label>
                  </div>
                  <div className="col-sm">
                    <InputText
                      type="text"
                      placeholder="Ecrire l'adresse"
                      id="ADRESSE"
                      name="ADRESSE"
                      value={data.ADRESSE}
                      onChange={handleChange}
                      onBlur={checkFieldData}
                      className={`w-100 ${hasError("ADRESSE") ? "p-invalid" : ""}`}
                    />
                    <div
                      className="invalid-feedback"
                      style={{ minHeight: 21, display: "block" }}
                    >
                      {hasError("ADRESSE") ? getError("ADRESSE") : ""}
                    </div>
                  </div>

                  <div className="col-md-2">
                    <label htmlFor="TEL" className="label mb-1">
                      Téléphone
                    </label>
                  </div>
                  <div className="col-sm">
                    <InputText
                      type="text"
                      placeholder="Ecrire le numéro de téléphone"
                      name="TEL"
                      id="TEL"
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

              </>

              : ''}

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