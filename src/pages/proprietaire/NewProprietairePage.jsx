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
    NOM_PRENOM_RESAUSOCIAUX: '',
    NIF: '',
    RC: '',
    BP: '',
    TELEPHONE: '',
    PROVINCE: '',
    COMMUNE: '',
    ZONNE: '',
    QUARTIER: '',
    AVENUE: '',
    RUE: '',
    NUMERO_RUE: '',
    IS_CENTRE_FISCAL: '',
    SECTEUR_ACTIVITES: '',
    FORME_JURDIQUE: '',
    IS_ASSIJESTI: '',
    IS_ASSIJETTI_TC: '',
    IS_ASSIJETTI_PFL: '',
    IS_TYPE_CONTRIBUABLE: ''
};

export default function Utilisateur_add_page() {
    const dispacth = useDispatch();
    const [data, handleChange, setData, setValue] = useForm(initialForm);
    const [profil, setProfil] = useState([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const { hasError, getError, setErrors, getErrors, checkFieldData, isValidate, setError, } = useFormErrorsHandle(data, {
        NOM_PRENOM_RESAUSOCIAUX: {
            required: true,
            length: [1, 50],
            alpha: true
        },
        NIF: {
            required: true,
            length: [1, 50],
            alpha: true
        },
        RC: {
            required: true,
            length: [1, 50],
            alpha: true
        },
        BP: {
            required: false,
            length: [1, 50],
            alpha: true
        },
        TELEPHONE: {
            required: true,
            length: [1, 50],
            alpha: true
        },
        PROVINCE: {
            required: false,
            length: [1, 50],
            alpha: true
        },
        COMMUNE: {
            required: false,
            length: [1, 50],
            alpha: true
        },
        ZONNE: {
            required: false,
            length: [1, 50],
            alpha: true
        },
        QUARTIER: {
            required: false,
            length: [1, 50],
            alpha: true
        },
        AVENUE: {
            required: false,
            length: [1, 50],
            alpha: true
        },
        RUE: {
            required: false,
            length: [1, 50],
            alpha: true
        },
        NUMERO_RUE: {
            required: false,
            length: [1, 20],
            alpha: true
        },
        IS_CENTRE_FISCAL: {
            required: true,
            length: [1, 20],
            alpha: true
        },
        SECTEUR_ACTIVITES: {
            required: false,
            length: [1, 250],
            alpha: true
        },
        FORME_JURDIQUE: {
            required: false,
            alpha: true
        },
        IS_ASSIJESTI: {
            required: true
        },
        IS_ASSIJETTI_TC: {
            required: true
        },
        IS_ASSIJETTI_PFL: {
            required: true
        },
        IS_TYPE_CONTRIBUABLE: {
            required: true
        },

    }, {
        NOM_PRENOM_RESAUSOCIAUX: {
            required: "Ce champ est obligatoite",
            length: "Le Nom ne doit pas depasser max (50 caracteres)",
            alpha: "Le Nom est invalide"
        },
        NIF: {
            required: "Ce champ est obligatoite",
            length: "Le NIF ne doit pas depasser max (50 caracteres)",
            alpha: "NIF est invalide",
        },
        RC: {
            required: "Ce champ est obligatoite",
            length: "Le RC ne doit pas depasser max (50 caracteres)",
            alpha: "RC est invalide",
        },
        BP: {
            required: false,
            length: "Le BP est invalide",
            alpha: "Le BP est invalide",
        },
        TELEPHONE: {
            required: "Ce champ est obligatoite",
            length: "Le numero de telephone ne doit pas depasser max (12 chiffres)",
            alpha: "le telephone est invalide"
        },
        PROVINCE: {
            required: false,
            length: "La province ne doit pas depasser max (50 caracteres)",
            alpha: "la province est invalide"
        },
        COMMUNE: {
            required: false,
            length: "La commune ne doit pas depasser max (50 caracteres)",
            alpha: "la commune est invalide"
        },
        ZONNE: {
            required: false,
            length: "La zone ne doit pas depasser max (50 caracteres)",
            alpha: "La zonne est invalide"
        },
        QUARTIER: {
            required: false,
            length: "Le quantier/colline ne doit pas depasser max (50 caracteres)",
            alpha: "Le quartier est invalide"
        },
        AVENUE: {
            required: false,
            length: "L'avenu ne doit pas depasser max (50 caracteres)",
            alpha: "L'avenu est invalide"
        },
        RUE: {
            required: false,
            length: "La rue ne doit pas depasser max (50 caracteres)",
            alpha: "La rue est invalide"
        },
        NUMERO_RUE: {
            required: false,
            length: "Le numero de rue ne doit pas depasser max (20 caracteres)",
            alpha: "Le  numero de rue est invalide"
        },
        IS_CENTRE_FISCAL: {
            required: "Ce champ est obligatoite",
            length: "Le centre fiscale ne doit pas depasser max(20 caracteres)",
            alpha: "Le centre fiscale est invalide"
        },
        SECTEUR_ACTIVITES: {
            required: false,
            length: "Le secteur d'activite ne doit pas depasser max (250 caracteres)",
            alpha: "Le secteur d'activite est invalide"
        },
        FORME_JURDIQUE: {
            required: false,
            alpha: "La forme jurdique est invalide"
        },
        IS_ASSIJESTI: {
            required: "Ce champ est obligatoite",
        },
        IS_ASSIJETTI_TC: {
            required: "Ce champ est obligatoite",
        },
        IS_ASSIJETTI_PFL: {
            required: "Ce champ est obligatoite",
        },
        IS_TYPE_CONTRIBUABLE: {
            required: "Ce champ est obligatoite",
        },

    }
    );



    const [isassijeti, setIsassijeti] = useState([{ code: 1, name: 'OUI' }, { code: 0, name: 'NON' }])
    const [isassijettl, setIsassijettl] = useState([{ code: 1, name: 'OUI' }, { code: 0, name: 'NON' }])
    const [isassijetpfl, setIsassijetpfl] = useState([{ code: 1, name: 'OUI' }, { code: 0, name: 'NON' }])
    const [istypecontribuable, setIstypecontribuable] = useState([{ code: 1, name: 'Personne physique' }, { code: 2, name: 'Personne morale' }])

    const handleSubmit = async (e) => {
        try {
            e.preventDefault();
            if (isValidate()) {
                setIsSubmitting(true);
                const form = new FormData();
                form.append("NOM_PRENOM_RESAUSOCIAUX", data.NOM_PRENOM_RESAUSOCIAUX);
                form.append("NIF", data.NIF);
                form.append("TELEPHONE", data.TELEPHONE);
                form.append("RC", data.RC);
                form.append("BP", data.BP);
                form.append("PROVINCE", data.PROVINCE);
                form.append("COMMUNE", data.COMMUNE);
                form.append("ZONNE", data.ZONNE);
                form.append("QUARTIER", data.QUARTIER);
                form.append("AVENUE", data.AVENUE);
                form.append("NUMERO_RUE", data.NUMERO_RUE);
                form.append("IS_CENTRE_FISCAL", data.IS_CENTRE_FISCAL)
                form.append("IS_ASSIJESTI", data.IS_ASSIJESTI?.code);
                form.append("SECTEUR_ACTIVITES", data.SECTEUR_ACTIVITES);
                form.append("FORME_JURDIQUE", data.FORME_JURDIQUE);
                form.append("IS_ASSIJETTI_TC", data.IS_ASSIJETTI_TC?.code);
                form.append("IS_ASSIJETTI_PFL", data.IS_ASSIJETTI_PFL?.code);
                form.append("IS_TYPE_CONTRIBUABLE", data.IS_TYPE_CONTRIBUABLE?.code);

                const res = await fetchApi(`/administration/proprietaire/create`, {
                    method: "POST",
                    body: form,
                });

                dispacth(
                    setToastAction({
                        severity: "success",
                        summary: "Utilisateur enregistré",
                        detail: "L'utilisateur a été enregistré avec succès",
                        life: 3000,
                    })
                );
                navigate("/proprietaire");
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
        document.title = "Proprietaire"
        dispacth(setBreadCrumbItemsAction([
            {
                path: 'proprietaire',
                name: 'Liste'
            },
            {
                path: 'proprietaire_add',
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
            <div className="px-4 py-3 main_content bg-white has_footer"style={{ fontFamily: 'Poppins, sans-serif' }}>
                <div className="">
                    <h1 className="text-900 font-bold mb-3">Nouveau proprietaire</h1>
                    <hr className="w-100" />
                </div>

                <form className="form w-80 mt-5" onSubmit={handleSubmit}>
                    
                    <div className="form-group col-sm">
                        <div className="row">
                            <div className="col-md-2">
                                <label htmlFor="NOM" className="label mb-1">
                                    Nom et Prénom ou raison social
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire le nom et prénom ou raison social"
                                    id="NOM_PRENOM_RESAUSOCIAUX"
                                    name="NOM_PRENOM_RESAUSOCIAUX"
                                    value={data.NOM_PRENOM_RESAUSOCIAUX}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 ${hasError("NOM_PRENOM_RESAUSOCIAUX") ? "p-invalid" : ""}`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("NOM_PRENOM_RESAUSOCIAUX") ? getError("NOM_PRENOM_RESAUSOCIAUX") : ""}
                                </div>
                            </div>

                            <div className="col-md-2">
                                <label htmlFor="NIF" className="label mb-1">
                                    NIF
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire le NIF"
                                    id="NIF"
                                    name="NIF"
                                    value={data.NIF}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 ${hasError("NIF") ? "p-invalid" : ""}`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("NIF") ? getError("NIF") : ""}
                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-md-2">
                                <label htmlFor="TELEPHONE" className="label mb-1">
                                    Téléphone
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    // pattern="[0-9]
                                    // {3}-[0-9]{3}-[0-9]{4}"
                                    placeholder="Ecrire le numéro de téléphone"
                                    id="TELEPHONE"
                                    name="TELEPHONE"
                                    value={data.TELEPHONE}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 ${hasError("TELEPHONE") ? "p-invalid" : ""
                                        }`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("TELEPHONE") ? getError("TELEPHONE") : ""}
                                </div>
                            </div>

                            <div className="col-md-2">
                                <label htmlFor="BP" className="label mb-1">
                                    BP
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire le BP"
                                    name="BP"
                                    id="BP"
                                    value={data.BP}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("BP") ? "p-invalid" : ""
                                        }`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("BP") ? getError("BP") : ""}
                                </div>
                            </div>
                        </div>

                        <div className="row">

                            <div className="col-md-2">
                                <label htmlFor="RC" className="label mb-1">
                                    RC
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="RC"
                                    placeholder="Ecrire le RC"
                                    name="RC"
                                    id="RC"
                                    value={data.RC}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("RC") ? "p-invalid" : ""
                                        }`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("RC") ? getError("RC") : ""}
                                </div>
                            </div>

                            <div className="col-md-2">
                                <label htmlFor="PROVINCE" className="label mb-1">
                                    Province
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire la province"
                                    name="PROVINCE"
                                    id="PROVINCE"
                                    value={data.PROVINCE}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("PROVINCE") ? "p-invalid" : ""
                                        }`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("PROVINCE") ? getError("PROVINCE") : ""}
                                </div>
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-md-2">
                                <label htmlFor="COMMUNE" className="label mb-1">
                                    Commune
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire le commune"
                                    name="COMMUNE"
                                    id="COMMUNE"
                                    value={data.COMMUNE}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("COMMUNE") ? "p-invalid" : ""
                                        }`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("COMMUNE") ? getError("COMMUNE") : ""}
                                </div>
                            </div>
                            <div className="col-md-2">
                                <label htmlFor="ZONNE" className="label mb-1">
                                    Zone
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire la zone"
                                    name="ZONNE"
                                    id="ZONNE"
                                    value={data.ZONNE}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("ZONNE") ? "p-invalid" : ""
                                        }`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("ZONNE") ? getError("ZONNE") : ""}
                                </div>
                            </div>
                        </div>


                        <div className="row">

                            <div className="col-md-2">
                                <label htmlFor="QUARTIER" className="label mb-1">
                                    Quartier/colline
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire le quartier/colline"
                                    name="QUARTIER"
                                    id="QUARTIER"
                                    value={data.QUARTIER}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("QUARTIER") ? "p-invalid" : ""
                                        }`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("QUARTIER") ? getError("QUARTIER") : ""}
                                </div>
                            </div>
                            <div className="col-md-2">
                                <label htmlFor="AVENUE" className="label mb-1">
                                    Avenue
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire l'avenue'"
                                    name="AVENUE"
                                    id="AVENUE"
                                    value={data.AVENUE}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("AVENUE") ? "p-invalid" : ""}`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("AVENUE") ? getError("AVENUE") : ""}
                                </div>
                            </div>
                        </div>

                        <div className="row">

                            <div className="col-md-2">
                                <label htmlFor="RUE" className="label mb-1">
                                    Rue
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire la rue"
                                    name="RUE"
                                    id="RUE"
                                    value={data.RUE}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("RUE") ? "p-invalid" : ""
                                        }`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("RUE") ? getError("RUE") : ""}
                                </div>
                            </div>

                            <div className="col-md-2">
                                <label htmlFor="NUMERO_RUE" className="label mb-1">
                                    Numero de la rue
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire le numero de la rue"
                                    name="NUMERO_RUE"
                                    id="NUMERO_RUE"
                                    value={data.NUMERO_RUE}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("NUMERO_RUE") ? "p-invalid" : ""
                                        }`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("NUMERO_RUE") ? getError("NUMERO_RUE") : ""}
                                </div>
                            </div>
                        </div>

                        <div className="row">

                            <div className="col-md-2">
                                <label htmlFor="IS_CENTRE_FISCAL" className="label mb-1">
                                    Centre fiscal
                                </label>
                            </div>

                            <div className="col-sm">
                                <span style={{ fontSize: '12px' }}> Centre fiscal :DGC,DMC,DPMC</span>
                                <InputText
                                    type="text"
                                    placeholder="Example:DPMC"
                                    name="IS_CENTRE_FISCAL"
                                    id="IS_CENTRE_FISCAL"
                                    value={data.IS_CENTRE_FISCAL}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("IS_CENTRE_FISCAL") ? "p-invalid" : ""
                                        }`}
                                />

                                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                    {hasError("IS_CENTRE_FISCAL") ? getError("IS_CENTRE_FISCAL") : ""}
                                </div>
                            </div>

                            <div className="col-md-2">
                                <label htmlFor="IS_ASSIJESTI" className="label mb-1">
                                    Assujetti à la TVA
                                </label>
                            </div>
                            <div className="col-sm">
                                <Dropdown
                                    value={data.IS_ASSIJESTI}
                                    options={isassijeti}
                                    onChange={(e) => setValue("IS_ASSIJESTI", e.value)}
                                    optionLabel="name"
                                    id="IS_ASSIJESTI"
                                    filter
                                    filterBy="name"
                                    placeholder="Sélectionner "
                                    emptyFilterMessage="Aucun element trouvee"
                                    emptyMessage="Aucun element trouvee"
                                    name="IS_ASSIJESTI"
                                    onHide={() => {
                                        checkFieldData({ target: { name: "IS_ASSIJESTI" } });
                                    }}
                                    className={`w-100 ${hasError("IS_ASSIJESTI") ? "p-invalid" : ""
                                        }`}
                                    showClear
                                />
                                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }} >
                                    {hasError("IS_ASSIJESTI") ? getError("IS_ASSIJESTI") : ""}
                                </div>
                            </div>

                        </div>

                        <div className="row">
                            <div className="col-md-2">
                                <label htmlFor="SECTEUR_ACTIVITES" className="label mb-1">
                                    Secteur d'activite
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire le secteur d'activite"
                                    name="SECTEUR_ACTIVITES"
                                    id="SECTEUR_ACTIVITES"
                                    value={data.SECTEUR_ACTIVITES}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("SECTEUR_ACTIVITES") ? "p-invalid" : ""
                                        }`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("SECTEUR_ACTIVITES") ? getError("SECTEUR_ACTIVITES") : ""}
                                </div>
                            </div>

                            <div className="col-md-2">
                                <label htmlFor="FORME_JURDIQUE" className="label mb-1">
                                    Forme jurdique
                                </label>
                            </div>
                            <div className="col-sm">
                                <InputText
                                    type="text"
                                    placeholder="Ecrire la forme jurdique"
                                    name="FORME_JURDIQUE"
                                    id="FORME_JURDIQUE"
                                    value={data.FORME_JURDIQUE}
                                    onChange={handleChange}
                                    onBlur={checkFieldData}
                                    className={`w-100 is-invalid ${hasError("FORME_JURDIQUE") ? "p-invalid" : ""
                                        }`}
                                />
                                <div
                                    className="invalid-feedback"
                                    style={{ minHeight: 21, display: "block" }}
                                >
                                    {hasError("FORME_JURDIQUE") ? getError("FORME_JURDIQUE") : ""}
                                </div>
                            </div>
                        </div>

                        <div className="row">

                            <div className="col-md-2">
                                <label htmlFor="IS_ASSIJETTI_TC" className="label mb-1">
                                    Assujetti à la taxe de consommation
                                </label>
                            </div>

                            <div className="col-sm">
                                <Dropdown
                                    value={data.IS_ASSIJETTI_TC}
                                    options={isassijettl}
                                    onChange={(e) => setValue("IS_ASSIJETTI_TC", e.value)}
                                    optionLabel="name"
                                    id="IS_ASSIJETTI_TC"
                                    filter
                                    filterBy="name"
                                    placeholder="Sélectionner la reponse"
                                    emptyFilterMessage="Aucun element trouvee"
                                    emptyMessage="Aucun element trouvee"
                                    name="IS_ASSIJETTI_TC"
                                    onHide={() => {
                                        checkFieldData({ target: { name: "IS_ASSIJETTI_TC" } });
                                    }}
                                    className={`w-100 ${hasError("IS_ASSIJETTI_TC") ? "p-invalid" : ""
                                        }`}
                                    showClear
                                />
                                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                    {hasError("IS_ASSIJETTI_TC") ? getError("IS_ASSIJETTI_TC") : ""}
                                </div>
                            </div>

                            <div className="col-md-2">
                                <label htmlFor="IS_ASSIJETTI_PFL" className="label mb-1">
                                    Assujetti au prélèvement forfaitaire libératoire
                                </label>
                            </div>
                            <div className="col-sm">
                                <Dropdown
                                    value={data.IS_ASSIJETTI_PFL}
                                    options={isassijetpfl}
                                    onChange={(e) => setValue("IS_ASSIJETTI_PFL", e.value)}
                                    optionLabel="name"
                                    id="IS_ASSIJETTI_PFL"
                                    filter
                                    filterBy="name"
                                    placeholder="Sélectionner la reponse"
                                    emptyFilterMessage="Aucun element trouvee"
                                    emptyMessage="Aucun element trouvee"
                                    name="IS_ASSIJETTI_PFL"
                                    onHide={() => {
                                        checkFieldData({ target: { name: "IS_ASSIJETTI_PFL" } });
                                    }}
                                    className={`w-100 ${hasError("IS_ASSIJETTI_PFL") ? "p-invalid" : ""
                                        }`}
                                    showClear
                                />
                                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }} >
                                    {hasError("IS_ASSIJETTI_PFL") ? getError("IS_ASSIJETTI_PFL") : ""}
                                </div>
                            </div>

                        </div>

                        <div className="row">
                            <div className="col-md-2">
                                <label htmlFor="IS_TYPE_CONTRIBUABLE" className="label mb-1">
                                    Type de contribuable
                                </label>
                            </div>
                            <div className="col-sm">
                                <Dropdown
                                    value={data.IS_TYPE_CONTRIBUABLE}
                                    options={istypecontribuable}
                                    onChange={(e) => setValue("IS_TYPE_CONTRIBUABLE", e.value)}
                                    optionLabel="name"
                                    id="IS_TYPE_CONTRIBUABLE"
                                    filter
                                    filterBy="name"
                                    placeholder="Sélectionner le type de contribuable"
                                    emptyFilterMessage="Aucun element trouvee"
                                    emptyMessage="Aucun element trouvee"
                                    name="IS_TYPE_CONTRIBUABLE"
                                    onHide={() => {
                                        checkFieldData({ target: { name: "IS_TYPE_CONTRIBUABLE" } });
                                    }}
                                    className={`w-100 ${hasError("IS_TYPE_CONTRIBUABLE") ? "p-invalid" : ""
                                        }`}
                                    showClear
                                />


                                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }}>
                                    {hasError("IS_TYPE_CONTRIBUABLE") ? getError("IS_TYPE_CONTRIBUABLE") : ""}
                                </div>
                            </div>

                            <div className="col-md-2">
                                {/* <label htmlFor="IS_ASSIJESTI" className="label mb-1">
                                    Assujetti à la TVA
                                </label> */}
                            </div>
                            <div className="col-sm">
                                {/* <Dropdown
                                    value={data.IS_ASSIJESTI}
                                    options={isassijeti}
                                    onChange={(e) => setValue("IS_ASSIJESTI", e.value)}
                                    optionLabel="name"
                                    id="IS_ASSIJESTI"
                                    filter
                                    filterBy="name"
                                    placeholder="Sélectionner "
                                    emptyFilterMessage="Aucun element trouvee"
                                    emptyMessage="Aucun element trouvee"
                                    name="IS_ASSIJESTI"
                                    onHide={() => {
                                        checkFieldData({ target: { name: "IS_ASSIJESTI" } });
                                    }}
                                    className={`w-100 ${hasError("IS_ASSIJESTI") ? "p-invalid" : ""
                                        }`}
                                    showClear
                                />
                                <div className="invalid-feedback" style={{ minHeight: 21, display: "block" }} >
                                    {hasError("IS_ASSIJESTI") ? getError("IS_ASSIJESTI") : ""}
                                </div> */}
                            </div>

                        </div>



                    </div>

                    <div style={{ position: "absolute", bottom: 0, right: 0 }} className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white" >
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
