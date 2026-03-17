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
  NOM: "",
  PRENOM: "",
  ID_TYPE_FONCTIONS: null,
  EMAIL: "",
  TELEPHONE: "",
  ADRESSE: ""
};

export default function Comptes_edit_page() {
  const dispacth = useDispatch();
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [showCalendar, setShowCalendar] = useState(false);
  const [profil, setProfil] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fonctions, setFonctions] = useState([]);
  const navigate = useNavigate();
  const { ID_COMPTE } = useParams();
  const [loadingTypes_de_fonctions, setLoadingTypes_de_fonctions] = useState(true);
  const [categories, setCategories] = useState([]);
  const [countries, setCountries] = useState([]);
  const [codes, setCodes] = useState(null);
  const [loadingUtilisateur, setLoadingUtilisateur] = useState(true);
  const [types_de_comptes, setTypes_de_comptes] = useState([])
  const [utilisateur, setUtilisateur] = useState(null);
  const { hasError, getError, setErrors, checkFieldData, isValidate, setError, getErrors, } = useFormErrorsHandle(data,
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
  const handleVisibility = (e) => {
    setShowCalendar(!showCalendar);
  };

  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        //form.append("REF", data.REF);
        form.append("LIBELLE_COMPTE_CAISSE", data.LIBELLE_COMPTE_CAISSE);
        form.append("DEVISE", data.DEVISE);
        form.append("DOMICILIATION_DU_COMPTE", data.DOMICILIATION_DU_COMPTE);
        form.append("SOLDE_INITIAL", data.SOLDE_INITIAL);
        form.append("NOM_DE_LA_BANQUE", data.NOM_DE_LA_BANQUE);
        form.append("CODE_IBAN", data.CODE_IBAN);
        form.append("NUMERO_DE_COMPTE", data.NUMERO_DE_COMPTE);
        //form.append("ETAT", data.ETAT);
        form.append("ID_TYPE_COMPTE", data.ID_TYPE_COMPTE.code);

        const res = await fetchApi(`/comptabilite/comptePaiement/update/${ID_COMPTE}`, {
          method: "PUT",
          body: form,
        });
        dispacth(
          setToastAction({
            severity: "success",
            summary: "Compte modifié",
            detail: "Compte a été modifié avec succès",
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
            firstErrorElement.getBoundingTypes_de_fonctionsRect().top +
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
            firstErrorElement.getBoundingTypes_de_fonctionsRect().top +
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
    (async () => {
      try {
        const res = await fetchApi(`/comptabilite/comptePaiement/FindOne/${ID_COMPTE}`);
        const comp = res.result;
        setUtilisateur(comp);

        //setTypes_de_comptes(comp);
        setData({
          REF: comp?.REF,
          LIBELLE_COMPTE_CAISSE: comp?.LIBELLE_COMPTE_CAISSE,
          DEVISE: comp?.DEVISE,
          DOMICILIATION_DU_COMPTE: comp?.DOMICILIATION_DU_COMPTE,
          SOLDE_INITIAL: comp?.SOLDE_INITIAL,
          NOM_DE_LA_BANQUE: comp?.NOM_DE_LA_BANQUE,
          CODE_IBAN: comp?.CODE_IBAN,
          NUMERO_DE_COMPTE: comp?.NUMERO_DE_COMPTE,
          ETAT: comp?.ETAT,
          
          ID_TYPE_COMPTE: {
            name: comp?.typecompte?.LIBELLE,
            code: comp?.typecompte?.ID_TYPE_COMPTE
          }
        });
      } catch (error) {
        console.log(error);
      } finally {
        setLoadingUtilisateur(false);
      }
    })();
  }, []);

  const fetchFonction = useCallback(async () => {
    try {
      const res = await fetchApi("/comptabilite/typeCompte/fetch?");


      setFonctions(
        res.result.data.map((prof) => {
          return {
            name: prof.LIBELLE,
            code: prof.ID_TYPE_COMPTE,
          };
        })
      );
    } catch (error) {
      console.log(error);
    }
  }, []);
  useEffect(() => {
    dispacth(
      setBreadCrumbItemsAction([
        administration_routes_items.compte,
        administration_routes_items.compte_edit,
      ])
    );
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);

  useEffect(() => {
    fetchFonction()
  },[])
  
  return (
    <>
      {isSubmitting ? <Loading /> : null}
      <div className="px-4 py-3 main_content bg-white has_footer">
        <div className="">
           <h3 className="mb-3">{data.NUMERO_DE_COMPTE}</h3> 
                     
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
                  placeholder="Ecrire libelle"
                  id="LIBELLE_COMPTE_CAISSE"
                  name="LIBELLE_COMPTE_CAISSE"
                  value={data.LIBELLE_COMPTE_CAISSE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("LIBELLE_COMPTE_CAISSE") ? "p-invalid" : ""}`}
                />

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
                  //placeholder="Ecrire libelle d'entite"
                  id="DEVISE"
                  name="DEVISE"
                  value={data.DEVISE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("DEVISE") ? "p-invalid" : ""}`}
                />

              </div>
            </div>
          </div>

         
           <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="NOM" className="label mb-1">
                  Type Compte
                </label>
              </div>
              <div className="col-sm">
                <Dropdown
                  value={data.ID_TYPE_COMPTE}
                  options={fonctions}
                  onChange={(e) => setValue("ID_TYPE_COMPTE", e.value)}
                  optionLabel="name"
                  id="ID_TYPE_COMPTE"
                  filter
                  filterBy="name"
                  placeholder="Sélectionner type fonction"
                  emptyFilterMessage="Aucun élément trouvé"
                  emptyMessage="Aucun élément trouvé"
                  name="ID_TYPE_COMPTE"

                  onHide={() => {
                    checkFieldData({ target: { name: "ID_TYPE_COMPTE" } });
                  }}
                  className={`w-100 ${hasError("ID_TYPE_COMPTE") ? "p-invalid" : ""}`}
                  showClear
                />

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
                  //placeholder="Ecrire libelle d'entite"
                  id="DOMICILIATION_DU_COMPTE"
                  name="DOMICILIATION_DU_COMPTE"
                  value={data.DOMICILIATION_DU_COMPTE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("DOMICILIATION_DU_COMPTE") ? "p-invalid" : ""}`}
                />

              </div>
            </div>
          </div>
          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="SOLDE_INITIAL" className="label mb-1">
                Solde initial
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  //placeholder="Ecrire libelle d'entite"
                  id="SOLDE_INITIAL"
                  name="SOLDE_INITIAL"
                  value={data.SOLDE_INITIAL}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("SOLDE_INITIAL") ? "p-invalid" : ""}`}
                />

              </div>
            </div>
          </div>
          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="NOM_DE_LA_BANQUE" className="label mb-1">
                Nom de la Banque
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  //placeholder="Ecrire libelle d'entite"
                  id="NOM_DE_LA_BANQUE"
                  name="NOM_DE_LA_BANQUE"
                  value={data.NOM_DE_LA_BANQUE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("NOM_DE_LA_BANQUE") ? "p-invalid" : ""}`}
                />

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
                  //placeholder="Ecrire libelle d'entite"
                  id="CODE_IBAN"
                  name="CODE_IBAN"
                  value={data.CODE_IBAN}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("CODE_IBAN") ? "p-invalid" : ""}`}
                />

              </div>
            </div>
          </div>

          <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="NUMERO_DE_COMPTE" className="label mb-1">
                Numero du Compte
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  //placeholder="Ecrire libelle d'entite"
                  id="NUMERO_DE_COMPTE"
                  name="NUMERO_DE_COMPTE"
                  value={data.NUMERO_DE_COMPTE}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("NUMERO_DE_COMPTE") ? "p-invalid" : ""}`}
                />

              </div>
            </div>
          </div>

          {/* <div className="form-group col-sm mt-5">
            <div className="row">
              <div className="col-md-4">
                <label htmlFor="ETAT" className="label mb-1">
                ETAT
                </label>
              </div>
              <div className="col-sm">
                <InputText
                  type="text"
                  //placeholder="Ecrire libelle d'entite"
                  id="ETAT"
                  name="ETAT"
                  value={data.ETAT}
                  onChange={handleChange}
                  onBlur={checkFieldData}
                  className={`w-100 ${hasError("ETAT") ? "p-invalid" : ""}`}
                />

              </div>
            </div>
          </div> */}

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
                navigate("/compte");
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
