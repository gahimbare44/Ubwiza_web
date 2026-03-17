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
import wait from "../../../helpers/wait";
import Loading from "../../../components/app/Loading";
import { useNavigate } from "react-router-dom";
import { InputMask } from "primereact/inputmask";

const initialForm = {

  // REF:"",
  LIBELLE_COMPTE_CAISSE:"",
  ID_TYPE_COMPTE:null,
  DEVISE:"",
  DOMICILIATION_DU_COMPTE:"",
  SOLDE_INITIAL:"",
  NOM_DE_LA_BANQUE:"",
  CODE_IBAN:"",
  NUMERO_DE_COMPTE:"",
 


};

export default function Comptes_add_page() {
  const dispacth = useDispatch();
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [fonctions, setFonctions] = useState([]);
  const [types_de_comptes, settypes_de_comptes] = useState([])
  const [codes, setCodes] = useState([])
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

      LIBELLE_COMPTE_CAISSE: {
        required: true,
        length: [2, 30],
        alpha: true
      },
      ID_TYPE_COMPTE: {
        required: true,
      },
      DEVISE: {
        required: true,
        length: [2, 30],
        alpha: true,

      },
      DOMICILIATION_DU_COMPTE: {
        required: true,
        length: [2, 25],
        alpha: true
      },
      SOLDE_INITIAL: {
        required: true,
        decimal: true

      },
      NOM_DE_LA_BANQUE: {
        required: true,
        length: [2, 25],

      },
      CODE_IBAN: {
        required: true,
        length: [2, 25],

      },
      NUMERO_DE_COMPTE: {
        required: true,
        length: [2, 25],

      },



    },
      {


        LIBELLE_COMPTE_CAISSE: {
          required: "Ce champ est obligatoire",
          length: "Libelle compte caise ne doit pas depasser max(30 caracteres)",
        },
        DOMICILIATION_DU_COMPTE: {
          required: "Ce champ est obligatoire",
          length: "Le domiciliation ne doit etre depasser max(25 carateres)",

        },
        ID_TYPE_COMPTE: {
          required: "Ce champ est obligatoire",
        },
        DEVISE: {
          required: "Ce champ est obligatoire",
          length: "Le devise  ne doit etre depasser max(30 carateres)",

        },
        SOLDE_INITIAL: {
          required: "Ce champ est obligatoire",
          decimal: "Le solde initiale doit etre un nombre reel"
        },
        NOM_DE_LA_BANQUE: {
          required: "Ce champ est obligatoire",
          length: "Le nom de la banque ne doit pas depasser max(25 caracteres)",
        },
        CODE_IBAN: {
          required: "Ce champ est obligatoire",
          length: "CODE IBAN ne doit pas depasser max(25 caracteres)",
        },
        NUMERO_DE_COMPTE: {
          required: "Ce champ est obligatoire",
          length: "Numero du compte ne doit pas depasser max(25 caracteres)",
        },

      }
  );

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("REF", data.REF);
        form.append("LIBELLE_COMPTE_CAISSE", data.LIBELLE_COMPTE_CAISSE);
        form.append("DEVISE", data.DEVISE);
        form.append("DOMICILIATION_DU_COMPTE", data.DOMICILIATION_DU_COMPTE);
        form.append("ADRESSE", data.ADRESSE);
        form.append("SOLDE_INITIAL", data.SOLDE_INITIAL);
        form.append("NOM_DE_LA_BANQUE", data.NOM_DE_LA_BANQUE);
        form.append("CODE_IBAN", data.CODE_IBAN);
        form.append("NUMERO_DE_COMPTE", data.NUMERO_DE_COMPTE);
        form.append("ETAT", data.ETAT);
        form.append("ID_TYPE_COMPTE", data.ID_TYPE_COMPTE?.code);
   
        const res = await fetchApi(`/comptabilite/comptePaiement/create`, {
          method: "POST",
          body: form,
        });

        dispacth(
          setToastAction({
            severity: "success",
            summary: "Compte enregistré",
            detail: "Le Compte a été enregistré avec succès",
            life: 3000,
          })
        );
        navigate("/compte");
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

  // Liste deroularantes des profiles

  useEffect(() => {
    (async () => {
      
        try {
          const res = await fetchApi("/comptabilite/typeCompte/fetch?")
          settypes_de_comptes(res.result.data.map(count => {
            return {
              
              name: count.LIBELLE,
              code: count.ID_TYPE_COMPTE,
            }
          }))
        setCodes(res)
        } catch (error) {
          console.log(error)
        }
      
    })()
  }, [])

  // const fetchType_compte = useCallback(async () => {
  //   try {
  //     const res = await fetchApi("/administration/types_de_compte/fetch?");    
  //     settypes_de_comptes(
  //       res.result.data.map((count) => {
  //         return {
  //           name: count.LIBELLE,
  //           code: count.ID_TYPE_COMPTE,
  //         };
  //       })
  //     );
  //     setCodes(res)
  //   } catch (error) {
  //     console.log(error);
  //   }
  // }, []);

  // useEffect(()=>{
  //   fetchType_compte()
  // },[])
  
  useEffect(() => {
    dispacth(
      setBreadCrumbItemsAction([
        administration_routes_items.compte,
        administration_routes_items.compte_add,
      ])
    );
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);

  

  const invalidClass = (name) => (hasError(name) ? "is-invalid" : "");
  return (
    <>
      {isSubmitting ? <Loading /> : null}
      <div className="px-4 py-3 main_content bg-white has_footer">
        <div className="">
          <h1 className="mb-3">Nouveau Compte</h1>
          <hr className="w-100" />
        </div>
        <form className="form w-75 mt-5" onSubmit={handleSubmit}>
          
          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="LIBELLE_COMPTE_CAISSE" className="label mb-1">
                Libelle 
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire Libelle "
                  id="LIBELLE_COMPTE_CAISSE"
                  name="LIBELLE_COMPTE_CAISSE"
                  value={data.LIBELLE_COMPTE_CAISSE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("LIBELLE_COMPTE_CAISSE") ? "p-invalid" : ""}`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("LIBELLE_COMPTE_CAISSE") ? getError("LIBELLE_COMPTE_CAISSE") : ""}
                </div>
              </div>
            </div>
          </div>

          

          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="ID_TYPE_COMPTE" className="label mb-1">
                  Types compte
                </label>
              </div>
              <div className="col-sm">
                <Dropdown
                  value={data.ID_TYPE_COMPTE}
                  options={types_de_comptes}
                  onChange={(e) => setValue("ID_TYPE_COMPTE", e.value)}
                  optionLabel="name"
                  id="ID_TYPE_COMPTE"
                  filter
                  filterBy="name"
                  placeholder="Sélectionner type compte"
                  emptyFilterMessage="Aucun élément trouvé"
                  emptyMessage="Aucun élément trouvé"
                  name="ID_TYPE_COMPTE"
                  onHide={() => {
                    checkFieldData({ target: { name: "ID_TYPE_COMPTE" } });
                  }}
                  className={`w-100 ${hasError("ID_TYPE_COMPTE") ? "p-invalid" : ""}`}
                  showClear
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("ID_TYPE_COMPTE") ? getError("ID_TYPE_COMPTE") : ""}
                </div>
              </div>
            </div>
          </div>

          

          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">


                <label htmlFor="DEVISE" className="label mb-1">
                Devise
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire le Devise"
                  id="DEVISE"
                  name="DEVISE"
                  value={data.DEVISE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("DEVISE") ? "p-invalid" : ""}`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("DEVISE") ? getError("DEVISE") : ""}
                </div>
              </div>
            </div>
          </div>

          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="DOMICILIATION_DU_COMPTE" className="label mb-1">
                Domiciliation du compte
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire  Domiciliation du compte"
                  id="DOMICILIATION_DU_COMPTE"
                  name="DOMICILIATION_DU_COMPTE"
                  value={data.DOMICILIATION_DU_COMPTE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("DOMICILIATION_DU_COMPTE") ? "p-invalid" : ""}`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("DOMICILIATION_DU_COMPTE") ? getError("DOMICILIATION_DU_COMPTE") : ""}
                </div>
              </div>
            </div>
          </div>




          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">


                <label htmlFor="SOLDE_INITIAL" className="label mb-1">
                Solde Initial
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire Solde Initial"
                  id="SOLDE_INITIAL"
                  name="SOLDE_INITIAL"
                  value={data.SOLDE_INITIAL}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("SOLDE_INITIAL") ? "p-invalid" : ""}`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("SOLDE_INITIAL") ? getError("SOLDE_INITIAL") : ""}
                </div>
              </div>
            </div>
          </div>

          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="NOM_DE_LA_BANQUE" className="label mb-1">
                Nom de la banque
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire le Nom de la banque"
                  id="NOM_DE_LA_BANQUE"
                  name="NOM_DE_LA_BANQUE"
                  value={data.NOM_DE_LA_BANQUE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("NOM_DE_LA_BANQUE") ? "p-invalid" : ""}`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("NOM_DE_LA_BANQUE") ? getError("NOM_DE_LA_BANQUE") : ""}
                </div>
              </div>
            </div>
          </div>


          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="CODE_IBAN" className="label mb-1">
                Code Iban
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire le Code Iban"
                  id="CODE_IBAN"
                  name="CODE_IBAN"
                  value={data.CODE_IBAN}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("CODE_IBAN") ? "p-invalid" : ""}`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("CODE_IBAN") ? getError("CODE_IBAN") : ""}
                </div>
              </div>
            </div>
          </div>

          
          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="NUMERO_DE_COMPTE" className="label mb-1">
                Numero du compte
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  placeholder="Ecrire le Numero du compte"
                  id="NUMERO_DE_COMPTE"
                  name="NUMERO_DE_COMPTE"
                  value={data.NUMERO_DE_COMPTE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("NUMERO_DE_COMPTE") ? "p-invalid" : ""}`}
                />
                <div
                  className="invalid-feedback"
                  style={{ minHeight: 21, display: "block" }}
                >
                  {hasError("NUMERO_DE_COMPTE") ? getError("NUMERO_DE_COMPTE") : ""}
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
