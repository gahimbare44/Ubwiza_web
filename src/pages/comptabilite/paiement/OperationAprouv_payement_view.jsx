import { useCallback, useEffect, useRef, useState } from "react";
import { useDispatch } from "react-redux";
import {setBreadCrumbItemsAction,setToastAction,} from "../../../store/actions/appActions";
import { Button } from "primereact/button";
import moment from "moment";
import fetchApi from "../../../helpers/fetchApi";
import Loading from "../../../components/app/Loading";
import { useNavigate, useParams } from "react-router-dom";
import { ConfirmDialog, confirmDialog } from "primereact/confirmdialog";
import statutPayementColor from "../../../helpers/statutPayementColor";
import { Dialog } from "primereact/dialog";
import { decodeId } from "../../../utils/IdEncryption";
import requisition from "../../../../public/images/requisition.png";

export default function OperationAprouv_payement_view() {
  const dispacth = useDispatch();
  const urlParams = new URLSearchParams(window.location.search);
  const id = urlParams.get("id");
  const Idrls = decodeId(id);
  const { ID_PAIEMENT: encodedStr } = useParams();
  const ID_PAIEMENT = decodeId(encodedStr);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const navigate = useNavigate();
  const [loadingpaiements, setLoadingpaiements] = useState(true);
  const [paiements, setPaiements] = useState([]);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    document.title = "Paiement";
    dispacth(
      setBreadCrumbItemsAction([
        {
          path: "paiement",
          name: "Paiement",
        },
        {
          path: "operationaprouvpayement_view",
          name: "Paiement",
        },
      ])
    );
    return () => {
      dispacth(setBreadCrumbItemsAction([]));
    };
  }, []);

  //liste les data listes des paiements
  const FindonePaiement = useCallback(async () => {
    try {
      setLoadingpaiements(true);
      const baseurl = `/ventes/paiements/fetchOnePaiements/${ID_PAIEMENT}`;
      var url = await fetchApi(baseurl);
      const res = url;
      const cmde = res.result;
      console.log(cmde, "cmdecmdecmdecmdecmde");
      setPaiements(cmde);
    } catch (error) {
      console.log(error);
    } finally {
      setLoadingpaiements(false);
    }
  }, [ID_PAIEMENT]);

  useEffect(() => {
    FindonePaiement();
  }, [ID_PAIEMENT]);

  const invalidClass = (name) => (hasError(name) ? "is-invalid" : "");
  if (loadingpaiements) {
    return (
      <div
        className="d-flex justify-content-center align-items-center h-100 w-100"
        id="loadingmobile"
      >
        <div className="spinner-border" role="status" />
      </div>
    );
  }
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
        <p className="m-0">
          {paiements?.COMMANTAIRE ? paiements?.COMMANTAIRE : "-"}
        </p>
      </Dialog>

      <div className="px-4 py-3 main_content bg-white has_footer">
        <div className="row ">
          <div className="d-flex align-items-center justify-content-between w-100">
            <div className=" row  ">
              <div className="d-flex align-items-center justify-content-between ">
                <div className=" card shadow-4 d-flex round-indicator hide-on-mobile">
                  <Image
                    src={requisition}
                    alt="Image"
                    imageClassName="rounded-4 object-fit-cover hide-on-mobile"
                    imageStyle={{ width: "150px", height: "150px" }}
                  />
                </div>

                <div className="col-sm ml-4 " id="no-margin-left">
                  <div className="form-group col-sm">
                    <div className="row">
                      <div className="col-md-4">
                        <label className="label mb-1"> Nº</label>
                      </div>
                      <div className="col-sm">
                        :
                        <span className="font-bold">
                          {paiements?.REF_PAIEMENT}
                        </span>{" "}
                      </div>
                    </div>
                  </div>

                  <div className="form-group col-sm ">
                    <div className="row">
                      <div className="col-md-4">
                        <label className="label mb-1">Comptable</label>
                      </div>

                      <div className="col-sm ">
                        {" "}
                        :
                        {paiements.utilisateurcompt ? (
                          <span className="font-bold ml-1">
                            {paiements.utilisateurcompt.NOM}&nbsp;
                            {paiements.utilisateurcompt.PRENOM}
                          </span>
                        ) : (
                          "-"
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <Button
              className=" mt-3 ml-3 button-mobile  px-2 py-1  "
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
          <div
            className="d-flex align-items-center justify-content-between w-100 "
            style={{ flexDirection: "row-reverse" }}
          >
            {/* <div> </div> */}
            {paiements?.statut_paiement ? (
              <div
                className="d-flex align-items-center py-1 px-2 rounded  text-center w-max"
                style={{
                  backgroundColor: statutPayementColor(
                    paiements.statut_paiement?.ID_STATUT_PAIEMENT
                  ).backgroundColor,
                  color: statutPayementColor(
                    paiements.statut_paiement?.ID_STATUT_PAIEMENT
                  ).textColor,
                }}
              >
                <span
                  className="mb-1"
                  dangerouslySetInnerHTML={{
                    __html: statutPayementColor(
                      paiements.statut_paiement?.ID_STATUT_PAIEMENT
                    ).icon,
                  }}
                />
                <span className="ml-1" style={{ fontSize: 13 }}>
                  {paiements.statut_paiement
                    ? paiements.statut_paiement.DESCRIPTION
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
                  <label className="label mb-1"> Nº&nbsp;de&nbsp;vente</label>
                </div>
                <div className="col-sm">
                  {" "}
                  :
                  {paiements.TYPE_VENT == 1 ? (
                    <span className="font-bold">
                      {" "}
                      {paiements?.venteP?.NUMERO_VENTE
                        ? paiements?.venteP?.NUMERO_VENTE
                        : "-"}
                    </span>
                  ) : (
                    <span className="font-bold">
                      {" "}
                      {paiements?.venteServ?.NUMERO_VENTE_SERV
                        ? paiements?.venteServ?.NUMERO_VENTE_SERV
                        : "-"}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1">
                    Type&nbsp;de&nbsp;paiement
                  </label>
                </div>
                <div className="col-sm">
                  {" "}
                  :
                  <span className="font-bold">
                    {paiements?.typepaiem ? (
                      <span>{paiements?.typepaiem?.DESCRIPTION}</span>
                    ) : (
                      "-"
                    )}
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1">
                    Date&nbsp;de&nbsp;paiement
                  </label>
                </div>
                <div className="col-sm">
                  {" "}
                  :
                  <span className="font-bold">
                    {paiements?.DATE_PAIEMENT
                      ? moment(paiements?.DATE_PAIEMENT).format("DD/MM/YYYY ")
                      : "-"}
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1"> Motif&nbsp;annulation</label>
                </div>
                <div className="col-sm">
                  {" "}
                  :
                  <span className="font-bold">
                    {/* {paiements?.MOTIF_ANNULATION ? paiements?.MOTIF_ANNULATION : '-'} */}

                    {paiements?.COMMANTAIRE != null ? (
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

          <div className="column w-50 mt-3 ">
            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1">Montant&nbsp;total</label>
                </div>

                {paiements.TYPE_VENT == 1 ? (
                  <div className="col-sm">
                    {" "}
                    :{" "}
                    <span className="font-bold">
                      {paiements?.venteP?.TOTAL_VENTE
                        ? parseInt(
                            paiements?.venteP?.TOTAL_VENTE
                          ).toLocaleString("fr-FR")
                        : 0}{" "}
                      Fbu
                    </span>{" "}
                  </div>
                ) : (
                  <div className="col-sm">
                    {" "}
                    :{" "}
                    <span className="font-bold">
                      {paiements?.venteServ?.TOTAL_VENTE_SERV
                        ? parseInt(
                            paiements?.venteServ?.TOTAL_VENTE_SERV
                          ).toLocaleString("fr-FR")
                        : 0}{" "}
                      Fbu
                    </span>{" "}
                  </div>
                )}
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1">Montant&nbsp;payé</label>
                </div>
                <div className="col-sm">
                  {" "}
                  :
                  <span className="font-bold">
                    {paiements?.MONTANT_PAYE
                      ? parseInt(paiements?.MONTANT_PAYE).toLocaleString(
                          "fr-FR"
                        )
                      : 0}
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1">Compte</label>
                </div>
                <div className="col-sm">
                  {" "}
                  :
                  <span className="font-bold">
                    {paiements?.compte
                      ? paiements?.compte?.LIBELLE_COMPTE_CAISSE
                      : "-"}{" "}
                    |
                    {paiements?.compte
                      ? parseInt(
                          paiements?.compte?.MONTANT_DISPONIBLE
                        ).toLocaleString("fr-FR")
                      : 0}{" "}
                    Fbu
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />

            <div className="form-group col-sm">
              <div className="row">
                <div className="col-md-4">
                  <label className="label mb-1">
                    {" "}
                    Date&nbsp;de&nbsp;creation
                  </label>
                </div>
                <div className="col-sm">
                  :
                  <span className="font-bold">
                    {" "}
                    {paiements?.DATE_INSERTION
                      ? moment(paiements?.DATE_INSERTION).format("DD/MM/YYYY ")
                      : "-"}
                  </span>
                </div>
              </div>
            </div>
            <hr className="mt-1" />
          </div>
        </div>

        <div
          style={{ position: "absolute", bottom: 0, right: 0 }}
          className="w-100 d-flex justify-content-end shadow-4 pb-3 pr-5 bg-white"
        >
          <div className="mt-7"></div>
        </div>
      </div>
    </>
  );
}
