import { lazy } from "react";
import { Route } from "react-router-dom";
import { encodeId } from "../../utils/IdEncryption";
const  Produits_edit_page = lazy(()=>import("../../pages/produit/Produits_edit_page"));
const Mouvement_Stock_liste_page = lazy(() => import("../../pages/mouvements/Mouvement_stock_liste_page"));
const EditProprietaireage = lazy(() => import("../../pages/proprietaire/EditProprietaireage"));
const NewProprietairePage = lazy(() => import("../../pages/proprietaire/NewProprietairePage"));
const ProprietaireListPage = lazy(() => import("../../pages/proprietaire/ProprietaireListPage"));

const UniteMesure_edit_page = lazy(() => import("../../pages/uniteMesure/UniteMesure_edit_page"));
const Produits_add_page = lazy(() => import("../../pages/produit/Produits_add_page"));
const Produits_liste_page = lazy(() => import("../../pages/produit/Produits_liste_page"));
const Reception_new_page = lazy(() => import("../../pages/reception/Reception_new_page"));
const Reception_liste_page = lazy(() => import("../../pages/reception/Reception_liste_page"));
const Reception_details_liste_page = lazy(() => import("../../pages/reception/Reception_details_liste_page"));
const Reception_details_com_page = lazy(() => import("../../pages/reception/Reception_details_com_page"));
const Statut_reception_edit_page = lazy(() => import("../../pages/parametre/statut_reception/Statut_reception_edit_page"));
const Statut_reception_liste_page = lazy(() => import("../../pages/parametre/statut_reception/Statut_reception_liste_page"));
const Statut_paiement_edit_page = lazy(() => import("../../pages/parametre/statut_paiement/Statut_paiement_edit_page"));
const Statut_paiement_liste_page = lazy(() => import("../../pages/parametre/statut_paiement/Statut_paiement_liste_page"));
const Statut_vente_edit_page = lazy(() => import("../../pages/parametre/statut_vente/Statut_vente_edit_page"));
const Statut_vente_liste_page = lazy(() => import("../../pages/parametre/statut_vente/Statut_vente_liste_page"));
const Fournisseur_add_page = lazy(() => import("../../pages/fournisseur/Fournisseur_add_page"));
const Fournisseur_edit_page = lazy(() => import("../../pages/fournisseur/Fournisseur_edit_page"));
const Fournisseur_liste_page = lazy(() => import("../../pages/fournisseur/Fournisseur_liste_page"));
const Commande_liste_page = lazy(() => import("../../pages/commande/Commande_liste_page"));
const Commande_details_com_page = lazy(() => import("../../pages/commande/Commande_details_com_page"));

const Categories_liste_page = lazy(() => import("../../pages/categories/Categories_liste_page"));
const Categories_add_page = lazy(() => import("../../pages/categories/Categories_add_page"));
const Categories_edit_page = lazy(() => import("../../pages/categories/Categories_edit_page"));
const Utilisateur_liste_page = lazy(() => import("../../pages/utilisateurs/Utilisateur_liste_page"));
const Utilisateur_add_page = lazy(() => import("../../pages/utilisateurs/Utilisateur_add_page"));
const Utilisateur_edit_page = lazy(() => import("../../pages/utilisateurs/Utilisateur_edit_page"));
const Profil_liste_page = lazy(() => import("../../pages/profil/Profil_liste_page"));
const Profil_add_page = lazy(() => import("../../pages/profil/Profil_add_page"));
const Profil_edit_page = lazy(() => import("../../pages/profil/Profil_edit_page"));
const Session_utilisateur_liste_page = lazy(() => import("../../pages/session/Session_utilisateur_liste_page"));
const All_Clients_Liste_Page = lazy(() => import("../../pages/Clients/All_Clients_Liste_Page"));
const Add_Client_Page = lazy(() => import("../../pages/Clients/Add_Client_Page"));
const Edit_Client_Page = lazy(() => import("../../pages/Clients/Edit_Client_Page"));
const Add_Vente_Page = lazy(() => import("../../pages/Ventes/vente/Add_Vente_Page"));
const All_Ventes_Listes_Page = lazy(() => import("../../pages/Ventes/vente/All_Ventes_Listes_Page"));
const Detail_Vente_Page = lazy(() => import("../../pages/Ventes/vente/Detail_Vente_Page"));
const Paiement_liste_page = lazy(() => import("../../pages/comptabilite/paiement/Paiement_liste_page"));
const Details_Liste_Vente_Page = lazy(() => import("../../pages/Ventes/vente/Details_Liste_Vente_Page"))
const Detail_paiement = lazy(() => import("../../pages/comptabilite/paiement/Detail_paiement"));
const Comptes_liste_page = lazy(() => import("../../pages/comptabilite/compte/Comptes_liste_page"));
const Comptes_add_page = lazy(() => import("../../pages/comptabilite/compte/Comptes_add_page"));
const Comptes_edit_page = lazy(() => import("../../pages/comptabilite/compte/Comptes_edit_page"));
const Types_de_compte_page_Edit = lazy(() => import("../../pages/comptabilite/types_de_compte/Types_de_compte_edit_page"));
const Types_de_compte_liste_page = lazy(() => import("../../pages/comptabilite/types_de_compte/Types_de_compte_liste_page"));
const OperationAprouv_payement = lazy(() => import("../../pages/comptabilite/paiement/OperationAprouv_payement"));
const OperationAprouv_payement_view = lazy(() => import("../../pages/comptabilite/paiement/OperationAprouv_payement_view"));
const Transferts_liste_pages = lazy(() => import("../../pages/comptabilite/Transferts/Transferts_liste_pages"))
const Ajouter_Transfert_page = lazy(() => import("../../pages/comptabilite/Transferts/Ajouter_Transfert_page"))
const Tableaudebord = lazy(() => import("../../pages/dashboard/Tableaudebord"));
const CreateRapport = lazy(() => import("../../pages/activitesjournaliers/rapportjournaliers/CreateRapport"))
const Changepwd = lazy(() => import("../../pages/utilisateurs/ChangepwdUserPage"));
const RapportJournalier_Detail_liste_page = lazy(() => import("../../pages/activitesjournaliers/rapportjournaliers/RapportJournalier_Detail_liste_page"));
const RapportJournalier_Details_page = lazy(() => import("../../pages/activitesjournaliers/rapportjournaliers/RapportJournalier_Details_page"));
const RapportJournalier_liste_page = lazy(() => import("../../pages/activitesjournaliers/rapportjournaliers/RapportJournalier_liste_page"));
const modifyProfil_user = lazy(() => import("../../pages/utilisateurs/Modify_profiluserpage"));
const UniteMesure_add_page = lazy(() => import("../../pages/uniteMesure/UniteMesure_add_page"));
const UniteMesure_liste_page = lazy(() => import("../../pages/uniteMesure/UniteMesure_liste_page"));


//

export const administration_routes_items = {
  //Rapport
  journalier: {
    path: "journalier",
    name: "Liste",
    component: RapportJournalier_liste_page,
  },
  journalier_detail_pagedetail_old: {
    path: "journalier/detail/:ID_RAPPORT_JOURNALIER",
    name: "Détails",
    component: () => {
      const { ID_RAPPORT_JOURNALIER } = useParams()
      return <Navigate to={`/journalier/detail/${encodeId(ID_RAPPORT_JOURNALIER)}`} />
    }
  },
  journalier_detail_page: {
    path: "journalier/detail",
    name: "Détails",
    component: RapportJournalier_Details_page,
  },

  journalier_detail_pagedetail: {
    path: "journalier/detail/:ID_RAPPORT_JOURNALIER",
    name: "Détails",
    component: RapportJournalier_Details_page,
  },
  journalier_add: {
    path: "journalier/new",
    name: "Créqration du rapport",
    component: CreateRapport,
  },
  detailrapportliste: {
    path: "detailrapportliste",
    name: "Liste",
    component: RapportJournalier_Detail_liste_page,
  },




  mouvements: {
    path: "mouvements",
    name: "Mouvements du stock",
    component: Mouvement_Stock_liste_page,
  },

  // rapport =====================
  rapport: {
    path: "rapport",
    name: "Tableau de bord",
    component: Tableaudebord,
  },

  //delailsreception=====================
  detailsreception: {
    path: "detailsreception",
    name: "Liste",
    component: Reception_details_liste_page,
  },

  reception_details: {
    path: "reception/detail",
    name: "Détails",
    component: Reception_details_com_page,
  },

  reception_details_page: {
    path: "reception/detail/:ID_RECEPTION",
    name: "Détails",
    component: Reception_details_com_page,
  },
  reception_details_page_old: {
    path: "reception/detail/:ID_RECEPTION",
    name: "Détails",
    component: () => {
      const { ID_RECEPTION } = useParams()
      return <Navigate to={`/reception/detail/${encodeId(ID_RECEPTION)}`} />
    }
  },

  reception: {
    path: "reception",
    name: "Liste",
    component: Reception_liste_page,
  },
  reception_add: {
    path: "reception/add",
    name: "Nouveau",
    component: Reception_new_page,
  },
  fournisseurs: {
    path: "fournisseurs",
    name: "Liste",
    component: Fournisseur_liste_page,
  },
  fournisseurs_add: {
    path: "fournisseurs/new",
    name: 'Nouveau',
    component: Fournisseur_add_page,
  },
  fournisseurs_edit: {
    path: "fournisseurs/edit/:ID_FOURNISSEUR",
    name: 'Modifier',
    component: Fournisseur_edit_page,
  },


  commande: {
    path: "commande",
    name: "Liste",
    component: Commande_liste_page,
  },

  commande_detail_page: {
    path: "commande/detail",
    name: "Détails",
    component: Commande_details_com_page,
  },

  commande_detail_pagedetail: {
    path: "commande/detail/:ID_COMMANDE",
    name: "Détails",
    component: Commande_details_com_page,
  },


  proprietaire: {
    path: "proprietaire",
    name: "Liste",
    component: ProprietaireListPage,
  },
  proprietaire_add: {
    path: "proprietaire/add",
    name: "nouveau",
    component: NewProprietairePage,
  },

  proprietaire_edit: {
    path: "proprietaire/edit/:ID_PROPRIETAIRE",
    name: "Editer",
    component: EditProprietaireage,
  },

  statutreception: {
    path: "statutreception",
    name: "Liste",
    component: Statut_reception_liste_page,
  },

  edit_statutreception: {
    path: "statutreception/edit/:IDSTATUT_RECEPTION",
    name: "Modifier ",
    component: Statut_reception_edit_page,

  },
  statutpaiement: {
    path: "statutpaiement",
    name: "Liste",
    component: Statut_paiement_liste_page,
  },

  edit_statutpaiement: {
    path: "statutpaiement/edit/:ID_STATUT_PAIEMENT",
    name: "Modifier ",
    component: Statut_paiement_edit_page,
  },
  statutvente: {
    path: "statutvente",
    name: "Liste",
    component: Statut_vente_liste_page,
  },

  edit_statutvente: {
    path: "statutvente/edit/:ID_STATUT_VENTE",
    name: "Modifier ",
    component: Statut_vente_edit_page,
  },



 
  //categories============
  categories: {
    path: "categories",
    name: "Liste",
    component: Categories_liste_page,
  },
  add_categories: {
    path: "categories/add",
    name: "Nouveau categories",
    component: Categories_add_page,
  },
  edit_categories: {
    path: "categories/edit/:ID_CATEGORIE",
    name: "categories",
    component: Categories_edit_page,
  },


  //unite de mesure============
  uniteMesure: {
    path: "uniteMesure",
    name: "Liste",
    component: UniteMesure_liste_page,
  },
  add_uniteMesure: {
    path: "uniteMesure/add",
    name: "Nouveau unite de mesure",
    component: UniteMesure_add_page,
  },
  edit_uniteMesure: {
    path: "uniteMesure/edit/:ID_UNITM",
    name: "unite de mesure",
    component: UniteMesure_edit_page,
  },

  produit: {
    path: "produits",
    name: "Liste",
    component: Produits_liste_page,
  },
  add_produits: {
    path: "produits/add",
    name: "Nouveau produits",
    component: Produits_add_page,
  },
  edit_produits: {
    path: "produits/edit/:ID_PRODUITS",
    name: "Modifier",
    component: Produits_edit_page,
  },





  // administration=========================

  Sessionutilisateurs: {
    path: "Sessionutilisateurs",
    name: "Sessions des utilisateurs",
    component: Session_utilisateur_liste_page,
  },

  utilisateurs: {
    path: "utilisateurs",
    name: "Utilisateurs",
    component: Utilisateur_liste_page,
  },

  utilisateurs_page: {
    path: "utilisateurs/:ID_UTILISATEUR",
    name: "Liste",
    component: Utilisateur_liste_page,
  },


  new_utilisateurs: {
    path: "utilisateurs/new",
    name: "Nouveau ",
    component: Utilisateur_add_page,
  },
  edit_utilisateurs: {
    path: "utilisateurs/edit/:ID_UTILISATEUR",
    name: "Modifier",
    component: Utilisateur_edit_page,
  },
  edit_utilisateur_old: {
    path: "utilisateurs/edit/:ID_UTILISATEUR",
    name: "Modifier",
    component: () => {
      const { ID_UTILISATEUR } = useParams()
      return <Navigate to={`/utilisateurs/edit/${encodeId(ID_UTILISATEUR)}`} />
    }
  },


  Changepwd: {
    path: "changepwd",
    name: "Changement Mot de passe",
    component: Changepwd,
  },
  modify_utilisateur: {
    path: "utilisateur/u/:ID_UTILISATEUR",
    name: "Modifier utilisateur",
    component: modifyProfil_user
  },
  modify_utilisateur_old: {
    path: "utilisateur/u/:ID_UTILISATEUR",
    name: "Modifier utilisateur",
    component: () => {
      const { ID_UTILISATEUR } = useParams()
      return <Navigate to={`/utilisateur/u/${encodeId(ID_UTILISATEUR)}`} />
    }
  },

  profil: {
    path: "profil",
    name: "Profil",
    component: Profil_liste_page
  },
  add_profil: {
    path: "profil/add",
    name: "Nouveau profil",
    component: Profil_add_page
  },
  edit_profil: {
    path: "profil/edit/:ID_PROFIL",
    name: "Editer le profil",
    component: Profil_edit_page
  },
  Clients: {
    path: "Clients",
    name: "Clients",
    component: All_Clients_Liste_Page
  },
  client_page: {
    path: "clients/:ID_CLIENT",
    name: "Client",
    component: All_Clients_Liste_Page
  },
  Add_Client: {
    path: "Client/new",
    name: "Nouveau Client",
    component: Add_Client_Page
  },
  Edit_Client: {
    path: "Client/edit/:ID_CLIENT",
    name: "Editer Client",
    component: Edit_Client_Page
  },
  Ventes: {
    path: "Ventes",
    name: "Ventes",
    component: All_Ventes_Listes_Page
  },
  Add_Ventes: {
    path: "Vente/New",
    name: "Nouveau Vente",
    component: Add_Vente_Page
  },
  DetailVente: {
    path: "vent/detail",
    name: "Detail vente",
    component: Detail_Vente_Page

  },
  Detail_Liste_Vente: {
    path: "vent/details/:ID_VENTE",
    name: 'Detail vente',
    component: Detail_Vente_Page
  },
  Paiements: {
    path: "Paiements",
    name: " Listes des Paiements",
    component: Paiement_liste_page
  },
  DetailVentePage: {
    path: "DetailsListeVentePage",
    name: "Details Des Ventes ",
    component: Details_Liste_Vente_Page

  },
  detailPaie: {
    path: 'detailPaie',
    name: "Detail Paiement",
    component: Detail_paiement
  },
  compte: {
    path: "compte",
    name: "Liste",
    component: Comptes_liste_page
  },
  compte_add: {
    path: "compte/add",
    name: 'Nouveau',
    component: Comptes_add_page
  },
  compte_edit: {
    path: "compte/edit/:ID_COMPTE",
    name: 'Modifier',
    component: Comptes_edit_page
  },
  typecompte: {
    path: "typecompte",
    name: "Liste",
    component: Types_de_compte_liste_page
  },
  typecompte_edit: {
    path: "typecompte/edit/:ID_TYPE_COMPTE",
    name: "Modifer",
    component: Types_de_compte_page_Edit
  },

  paiement: {
    path: 'paiement',
    name: "Paiements",
    component: Paiement_liste_page
  },
  operationaprouvpayement: {
    path: "paiement/aprrouv/:ID_PAIEMENT",
    name: "Payement",
    component: OperationAprouv_payement
  },

  operationaprouvpayement_view: {
    path: "paiement/details/:ID_PAIEMENT",
    name: "Payement",
    component: OperationAprouv_payement_view
  },
  /////////////////////////////////Transferts///////////////////////////////
  Transferts: {
    path: "Transferts",
    name: "Transferts",
    component: Transferts_liste_pages

  },
  NewTransferts: {
    path: "Transferts/new",
    name: " Nouveau Transfert",
    component: Ajouter_Transfert_page

  },
  New_Transferts: {
    path: "Transfert/new/:ID_COMPTE",
    name: " Nouveau Transfert",
    component: Ajouter_Transfert_page

  },


}
var administration_routes = []
for (let key in administration_routes_items) {
  const route = administration_routes_items[key]
  administration_routes.push(<Route path={route.path} Component={route.component} key={route.path} />)
}

export default administration_routes