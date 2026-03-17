import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {
  setBreadCrumbItemsAction,
  setToastAction,
} from "../../store/actions/appActions";
import { Button } from "primereact/button";
import { useForm } from "../../hooks/useForm";
import { useFormErrorsHandle } from "../../hooks/useFormErrorsHandle";
import moment from "moment";
import fetchApi from "../../helpers/fetchApi";
import wait from "../../helpers/wait";
import Loading from "../../components/app/Loading";
import { useNavigate, useParams } from "react-router-dom";
import { Image } from "primereact/image";
import commande from "../../../public/images/commande.jpg";
import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import statutCommandempColor from "../../helpers/statutCommandeMpsColor";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import { InputTextarea } from "primereact/inputtextarea";
import STATUT_BON_COMMANDE_MP from "../../constants/STATUT_BON_COMMANDE_MP";
import { Dialog } from "primereact/dialog";
import "../../styles/app/commande.css";

const initialForm = {
  TRAITEMENT_COMMANDE: "",
  COMMENTAIRE: "",
};
export default function ValidationCommde_provin_approvi_page() {
  const dispacth = useDispatch();
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id");
  const { ID_BON_COMM_MP } = useParams();
  const [data, handleChange, setData, setValue] = useForm(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [loadingModes, setLoadingModes] = useState(true);
  const [selectedItems, setSelectedItems] = useState(null);
  const [selectAll, setSelectAll] = useState(false);
  const [modes, setModes] = useState([]);
  const [dropdownVisibleFactureProf, setDropdownVisibleFactureProf] =
    useState(false);
  const [iconVisibleFactureProf, setIconVisibleFactureProf] = useState(true);
  const [loading, setLoading] = useState(true);
  const [ldetails, setLdetails] = useState([]);
  const [visible, setVisible] = useState(false);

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
      COMMENTAIRE: {
        required: true,
        alpha: true,
      },
    },
    {
      COMMENTAIRE: {
        required: "Ce champ est obligatoire",
        alpha: "La commentaire est invalide",
      },
    }
  );
  const handleSubmit = async (e) => {
    try {
      e.preventDefault();
      if (isValidate()) {
        setIsSubmitting(true);
        const form = new FormData();
        form.append("COMMENTAIRE", data.COMMENTAIRE);
        const res = await fetchApi(
          `/administration/paiement/RefuserCommandeMp/${ID_BON_COMM_MP}`,
          {
            method: "put",
            body: form,
          }
        );

        dispacth(
          setToastAction({
            severity: "success",
            summary: "Commande retour",
            detail: "La commande  bien été  retourne dans une commande ",
            life: 3000,
          })
        );
        Findonecommande();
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

  // paiement/valid/:ID_BON_COMM_MP

  useEffect(() => {
    document.title = "Commande des M.P";
    dispacth(
      setBreadCrumbItemsAction([
        {
          path: "paiement/statutFacture",
          name: "Détail Commande",
        },
        {
          path: "paiement/valid/",
          name: "Commande",
        },
      ])
    );
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);

  //liste les data listes commandes des matieres premieres
  const Findonecommande = useCallback(async () => {
    try {
      setLoadingModes(true);
      const baseurl = id
        ? `/administration/commandMp/findonecommandemp/${id}`
        : `/administration/commandMp/findonecommandemp/${ID_BON_COMM_MP}`;
      var url = await fetchApi(baseurl);
      const res = url;
      const cmde = res.result;
      setModes(cmde);

      setData({
        NUMERO_COMMANDE_MP: cmde.NUMERO_COMMANDE_MP,
        ID_FOURNISSEUR: {
          name: cmde.fournisseurs.NOM_ENTITE,
          code: cmde.fournisseurs.ID_FOURNISSEUR,
        },
        DATE_COMMANDE_MP: new Date(cmde.DATE_COMMANDE_MP),
      });
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingModes(false);
    }
  }, [id, ID_BON_COMM_MP]);

  useEffect(() => {
    Findonecommande();
  }, [id, ID_BON_COMM_MP]);

  //liste les data listes commandes des matieres premieres
  const FindListeDetailsCommdeMp = useCallback(async () => {
    try {
      setLoading(true);
      const baseurl = id
        ? `/administration/commandMp/findListeDetailCommdeMp/${id}`
        : `/administration/commandMp/findListeDetailCommdeMp/${ID_BON_COMM_MP}`;
      var url = await fetchApi(baseurl);
      const res = url;
      console.log(res);
      setLdetails(res.result);
      setSelectedItems(res.result);
      setSelectAll(true);
    } catch (error) {
      console.log(error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    FindListeDetailsCommdeMp();
  }, []);

  //approuvation de la commande
  const handleApprouvee = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: "#ecc5c5", backgroundSize: "cover" },
      headerClassName: "text-black",
      header: "Approbation de la commande ",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment valider la commande pour effectuer une
            opération de paiement ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleApprouveeItems(itemsIds);
      },
    });
  };

  const handleApprouveeItems = async (id) => {
    try {
      const res = await fetchApi(
        `/administration/paiement/validercommande/${id}`,
        {
          method: "get",
        }
      );
      dispacth(
        setToastAction({
          severity: "success",
          summary: "Validation effectué ",
          detail: "La validation de la commande a bien été fait avec succès",
          life: 3000,
        })
      );
      Findonecommande();
    } catch (error) {
      console.log(error);
      dispacth(
        setToastAction({
          severity: "error",
          summary: "Erreur du système",
          detail: "Erreur du système, réessayez plus tard",
          life: 3000,
        })
      );
    } finally {
    }
  };

  //Envoyer la facture proformat au comptabilite
  const handleAnnuler = (e, itemsIds) => {
    e.preventDefault();
    e.stopPropagation();
    confirmDialog({
      headerStyle: { backgroundColor: "#ecc5c5", backgroundSize: "cover" },
      headerClassName: "text-black",
      header: "Annulation de la commande ",
      message: (
        <div className="d-flex flex-column align-items-center">
          <div className="text-center mt-5">
            Voulez-vous vraiment annuler la commande pour n'est pas continue le
            processus de paiement ?
          </div>
        </div>
      ),

      acceptClassName: "p-button-danger",
      acceptLabel: "Oui",
      rejectLabel: "Non",
      accept: () => {
        handleAnnulerItems(itemsIds);
      },
    });
  };

  const handleAnnulerItems = async (id) => {
    try {
      const res = await fetchApi(
        `/administration/paiement/Annulercommannde/${id}`,
        {
          method: "get",
        }
      );
      dispacth(
        setToastAction({
          severity: "success",
          summary: "L'annulation effectuée",
          detail: "L'annulation de la commande a bien ete effectue avec succès",
          life: 3000,
        })
      );
      Findonecommande();
    } catch (error) {
      console.log(error);
      dispacth(
        setToastAction({
          severity: "error",
          summary: "Erreur du système",
          detail: "Erreur du système, réessayez plus tard",
          life: 3000,
        })
      );
    } finally {
    }
  };

  const toggleDropdownFactureProf = () => {
    setDropdownVisibleFactureProf(!dropdownVisibleFactureProf);
    setIconVisibleFactureProf(!iconVisibleFactureProf);
  };

  const invalidClass = (name) => (hasError(name) ? "is-invalid" : "");
  return (
    <>
      <ConfirmDialog />
      {isSubmitting ? <Loading /> : null}
      <Dialog
        header="Détails"
        visible={visible}
        style={{ width: "50vw" }}
        onHide={() => {
          if (!visible) return;
          setVisible(false);
        }}
      >
        <p className="m-0">{modes.COMMENTAIRE}</p>
      </Dialog>

      <div className="px-4 py-3 main_content bg-white has_footer">
        <div className="row ">
          <div className="d-flex align-items-center justify-content-between w-100">
            <div className=" row  ">
              <div className="d-flex align-items-center justify-content-between ">
                <div className=" card shadow-4 is-mobile d-flex round-indicator hide-on-mobile">
                  <Image
                    src={commande}
                    alt="Image"
                    imageClassName="rounded-4 object-fit-cover hide-on-mobile"
                    imageStyle={{ width: "150px", height: "150px" }}
                  />
                </div>

                <div className="col-sm ml-4 " id="no-margin-left">
                  <div className="form-group col-sm">
                    <div className="row">
                      <div className="col-md-3">
                        <label className="label mb-1"> Nº</label>
                      </div>
                      <div className="col-sm">
                        :{" "}
                        <span className="font-bold">
                          {modes?.NUMERO_COMMANDE_MP}
                        </span>{" "}
                      </div>
                    </div>
                  </div>

                  <div className="form-group col-sm ">
                    <div className="row">
                      <div className="col-md-3">
                        <label className="label mb-1">Gérant</label>
                      </div>
                      <div className="col-sm ">
                        :{" "}
                        <span className="font-bold">
                          {modes?.utilisateur_demande?.NOM}{" "}
                          {modes?.utilisateur_demande?.PRENOM}
                        </span>{" "}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Button
              className=" mt-3 ml-3 button-mobile  px-2 py-1 "
              style={{ marginBottom: "10%" }}
              label="Retour"
              size="small"
              onClick={() => {
                navigate("/paiement");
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

        <div className="row">
          <div className="d-flex align-items-center justify-content-between w-100">
            <div> </div>
            {modes?.statutbonCommendeMP ? (
              <div
                className="d-flex align-items-center py-1 px-2 rounded  text-center w-max"
                style={{
                  backgroundColor: statutCommandempColor(
                    modes.statutbonCommendeMP?.ID_STATUT_BON_DE_COMMANDE_MP
                  ).backgroundColor,
                  color: statutCommandempColor(
                    modes.statutbonCommendeMP?.ID_STATUT_BON_DE_COMMANDE_MP
                  ).textColor,
                }}
              >
                <span
                  className="mb-1"
                  dangerouslySetInnerHTML={{
                    __html: statutCommandempColor(
                      modes.statutbonCommendeMP?.ID_STATUT_BON_DE_COMMANDE_MP
                    ).icon,
                  }}
                />
                <span className="ml-1" style={{ fontSize: 13 }}>
                  {modes.statutbonCommendeMP
                    ? modes.statutbonCommendeMP.DESCRIPTION
                    : "-"}
                </span>
              </div>
            ) : (
              "-"
            )}
          </div>
        </div>

        <div className="row ">
          <div className="column w-50 mt-3">
            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Fournisseur</label>
                </div>
                <div className="col-sm">
                  :
                  <span className="font-bold">
                    {modes?.fournisseurs?.NOM_ENTITE
                      ? modes?.fournisseurs?.NOM_ENTITE
                      : "-"}
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Comptable </label>
                </div>
                <div className="col-sm">
                  {" "}
                  :{" "}
                  <span className="font-bold">
                    {modes?.utilisateur_valide ? (
                      <span>
                        {modes?.utilisateur_valide?.NOM
                          ? modes?.utilisateur_valide?.NOM
                          : "-"}{" "}
                        {modes?.utilisateur_valide?.PRENOM
                          ? modes?.utilisateur_valide?.PRENOM
                          : "-"}
                      </span>
                    ) : (
                      "-"
                    )}
                  </span>{" "}
                </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Facture proforma</label>
                </div>
                <div className="col-sm">
                  {" "}
                  :{" "}
                  <span className="font-bold">
                    {modes?.FACTURE_PROFORMAT ? (
                      <Image
                        src={
                          modes?.FACTURE_PROFORMAT || ".factureProformaImage"
                        }
                        alt="Image"
                        className="rounded"
                        imageClassName="rounded "
                        width="20"
                        height="20"
                        imageStyle={{ objectFit: "cover" }}
                        preview
                      />
                    ) : (
                      "-"
                    )}
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />
          </div>

          <div className="column w-50 mt-3 ">
            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Montant Total </label>
                </div>
                <div className="col-sm">
                  :{" "}
                  <span className="font-bold">
                    {modes?.MONTANT_TOTAL
                      ? parseInt(modes?.MONTANT_TOTAL).toLocaleString("fr-FR")
                      : 0}{" "}
                    Fbu
                  </span>{" "}
                </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Date </label>
                </div>
                <div className="col-sm">
                  :
                  <span className="font-bold">
                    {" "}
                    {moment(modes?.DATE_COMMANDE_MP).format("DD/MM/YYYY ")}
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Commentaire</label>
                </div>

                <div className="col-sm">
                  :{" "}
                  <span className="font-bold">
                    {modes?.COMMENTAIRE ? (
                      <span
                        className="cursor-pointer"
                        onClick={() => setVisible(true)}
                      >
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          fill="currentColor"
                          class="bi bi-info-circle-fill"
                          viewBox="0 0 16 16"
                        >
                          <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m.93-9.412-1 4.705c-.07.34.029.533.304.533.194 0 .487-.07.686-.246l-.088.416c-.287.346-.92.598-1.465.598-.703 0-1.002-.422-.808-1.319l.738-3.468c.064-.293.006-.399-.287-.47l-.451-.081.082-.381 2.29-.287zM8 5.5a1 1 0 1 1 0-2 1 1 0 0 1 0 2" />
                        </svg>
                      </span>
                    ) : (
                      "-"
                    )}
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />
          </div>
        </div>

        <div className=" rounded my-2 pr-1 bg-white">
          <h6>Détails de commande</h6>
          <DataTable
            value={ldetails}
            editMode="row"
            size="small"
            dataKey="ID_LISTE"
            style={{ padding: 2, paddingRight: 0 }}
            emptyMessage="Aucun détail de commande trouvé"
            resizableColumns
          >
            <Column
              field=""
              header="#"
              headerStyle={{ fontSize: 14 }}
              body={(rowData, rowIndex) => {
                const index = ldetails.indexOf(rowData) + 1;
                return <span>{index}</span>;
              }}
            />

            <Column
              field="ID_CATEGORIES_PRODUITS"
              header="Produit"
              headerStyle={{ fontSize: 14 }}
              body={(item) => item?.stockMp?.prduitMp?.Nom_Produit}
            />

            <Column
              field="QUANTITE"
              header="Quantité"
              headerStyle={{ fontSize: 14 }}
              body={(item) => {
                return (
                  <span>
                    {item?.QUANTITE
                      ? parseFloat(item?.QUANTITE).toLocaleString("fr-FR")
                      : 0}{" "}
                    kg
                  </span>
                );
              }}
            />

            <Column
              field="PRIX_UNITAIRE"
              header="Prix unitaire"
              headerStyle={{ fontSize: 14 }}
              body={(item) => {
                return (
                  <span>
                    {item.PRIX_UNITAIRE
                      ? parseInt(item.PRIX_UNITAIRE).toLocaleString("fr-FR")
                      : 0}{" "}
                    Fbu
                  </span>
                );
              }}
            />

            <Column
              field="price"
              header="Prix total"
              headerStyle={{ fontSize: 14 }}
              body={(item) => {
                return item.PRIX_UNITAIRE !== 0 ? (
                  <span>
                    {item?.QUANTITE && item?.PRIX_UNITAIRE
                      ? (
                          parseFloat(item?.QUANTITE) *
                          parseInt(item?.PRIX_UNITAIRE)
                        ).toLocaleString("fr")
                      : 0}{" "}
                    Fbu
                  </span>
                ) : (
                  "-"
                );
              }}
            />
          </DataTable>
        </div>

        <form className="form w-100 mt-6" onSubmit={handleSubmit}>
          <div className="  d-flex round-indicator w-100">
            <div className="form-group col-sm">
              <div className="row">
                {dropdownVisibleFactureProf && (
                  <div className="col-sm-8 mt-5  w-100">
                    <InputTextarea
                      type="text"
                      placeholder="Taper votre commenteur ici"
                      id="COMMENTAIRE"
                      name="COMMENTAIRE"
                      value={data.COMMENTAIRE}
                      onChange={handleChange}
                      onBlur={checkFieldData}
                      rows={5}
                      cols={30}
                      className={`w-100 ${
                        hasError("COMMENTAIRE") ? "p-invalid" : ""
                      }`}
                    />
                    <div
                      className="invalid-feedback"
                      style={{ minHeight: 21, display: "block" }}
                    >
                      {hasError("COMMENTAIRE") ? getError("COMMENTAIRE") : ""}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div
            style={{ position: "absolute", bottom: 0, right: 0 }}
            className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white"
          >
            {dropdownVisibleFactureProf ? (
              <>
                <Button
                  label="Envoyer"
                  type="submit"
                  className="mt-3 ml-3"
                  size="small"
                  disabled={isSubmitting}
                />
                <Button
                  label="Retour"
                  className="mt-3 ml-3"
                  size="small"
                  onClick={toggleDropdownFactureProf}
                />
              </>
            ) : (
              <>
                {modes?.ID_STATUT_BON_DE_COMMANDE_MP !=
                  STATUT_BON_COMMANDE_MP.PROFORMA_ENVOYEE &&
                modes?.ID_STATUT_BON_DE_COMMANDE_MP !=
                  STATUT_BON_COMMANDE_MP.PROFORMA_RENVOYEE ? (
                  <>
                    <Button
                      className=" mt-3 ml-3 button-mobile "
                      size="small"
                      onClick={(e) => {
                        handleApprouvee(e, ID_BON_COMM_MP);
                      }}
                      disabled
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        fill="currentColor"
                        class="bi bi-check-circle-fill"
                        viewBox="0 0 16 16"
                      >
                        <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z" />
                      </svg>
                      <span className="ml-1" style={{ fontWeight: "bold" }}>
                        Approuver
                      </span>
                    </Button>

                    <Button
                      className=" mt-3 ml-3 button-mobile "
                      size="small"
                      onClick={(e) => {
                        handleAnnuler(e, ID_BON_COMM_MP);
                      }}
                      disabled
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        fill="currentColor"
                        class="bi bi-x-circle-fill"
                        viewBox="0 0 16 16"
                      >
                        <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M5.354 4.646a.5.5 0 1 0-.708.708L7.293 8l-2.647 2.646a.5.5 0 0 0 .708.708L8 8.707l2.646 2.647a.5.5 0 0 0 .708-.708L8.707 8l2.647-2.646a.5.5 0 0 0-.708-.708L8 7.293z" />
                      </svg>
                      <span className="ml-1" style={{ fontWeight: "bold" }}>
                        Annuler
                      </span>
                    </Button>

                    {/* <Button
                      label="Refuser"
                      className="mt-3 ml-3"
                      size="small"
                      onClick={toggleDropdownFactureProf}
                      disabled
                    /> */}
                  </>
                ) : (
                  <>
                    <Button
                      className=" mt-3 ml-3 button-mobile "
                      size="small"
                      onClick={(e) => {
                        handleApprouvee(e, ID_BON_COMM_MP);
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        fill="currentColor"
                        class="bi bi-check-circle-fill"
                        viewBox="0 0 16 16"
                      >
                        <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0m-3.97-3.03a.75.75 0 0 0-1.08.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-.01-1.05z" />
                      </svg>
                      <span className="ml-1" style={{ fontWeight: "bold" }}>
                        Approuver
                      </span>
                    </Button>

                    <Button
                      className=" mt-3 ml-3 button-mobile "
                      size="small"
                      onClick={(e) => {
                        handleAnnuler(e, ID_BON_COMM_MP);
                      }}
                    >
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="20"
                        height="20"
                        fill="currentColor"
                        class="bi bi-x-circle-fill"
                        viewBox="0 0 16 16"
                      >
                        <path d="M16 8A8 8 0 1 1 0 8a8 8 0 0 1 16 0M5.354 4.646a.5.5 0 1 0-.708.708L7.293 8l-2.647 2.646a.5.5 0 0 0 .708.708L8 8.707l2.646 2.647a.5.5 0 0 0 .708-.708L8.707 8l2.647-2.646a.5.5 0 0 0-.708-.708L8 7.293z" />
                      </svg>
                      <span className="ml-1" style={{ fontWeight: "bold" }}>
                        Annuler
                      </span>
                    </Button>

                    {/* <Button
                      label="Refuser"
                      className="mt-3 ml-3"
                      size="small"
                      onClick={toggleDropdownFactureProf}
                    /> */}
                  </>
                )}
              </>
            )}
          </div>
        </form>
      </div>
    </>
  );
}
