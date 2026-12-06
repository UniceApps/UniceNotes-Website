# Politique de confidentialité - UniceNotes <img style="border-radius: 15%; align-items: center;" height="28" src="https://notes.metrixmedia.fr/favicon.png">

**Dernière mise à jour : 6 décembre 2026**

La présente politique explique comment MetrixMedia (« **nous** ») traite les données personnelles des utilisateurs de l'application mobile **UniceNotes** (« **l'application** »), application non officielle destinée aux étudiants de l'Université Côte d'Azur.

**Questions ?** Écrivez-nous à [privacy@metrixmedia.fr](mailto:privacy@metrixmedia.fr).

## Résumé

- **UniceNotes n'a pas de compte utilisateur et ne possède aucun serveur qui stocke vos données.** Vos identifiants, notes, emploi du temps, solde Izly et informations d'émargement restent sur votre appareil.
- L'application communique **directement** depuis votre appareil avec les services que vous choisissez de connecter (Université Côte d'Azur, PronoteCampus, Izly, SoWeSign). Nous ne recevons pas ces données.
- Votre mot de passe universitaire est saisi sur la page officielle de connexion de l'université (CAS) et **n'est jamais transmis à l'application**.
- Nous utilisons des outils de **diagnostic et de mesure de performance** (Measure, Expo Insights, Expo Observe) pour détecter les plantages et améliorer l'application. Ils ne reçoivent ni vos notes, ni vos identifiants, ni vos données Izly.
- Nous ne vendons aucune donnée et n'affichons pas de publicité.

## Table des matières

1. Responsable du traitement
2. Quelles données sont traitées ?
3. Où sont stockées vos données ?
4. Services tiers auxquels vous vous connectez
5. Diagnostic et statistiques
6. Autorisations de l'appareil
7. Bases légales
8. Durée de conservation
9. Transferts hors de l'Union européenne
10. Sécurité
11. Mineurs
12. Vos droits
13. Modifications de cette politique
14. Contact

## 1. Responsable du traitement

MetrixMedia, éditeur de l'application UniceNotes. Contact : [privacy@metrixmedia.fr](mailto:privacy@metrixmedia.fr).

UniceNotes est un projet indépendant. Il n'est ni édité ni approuvé par l'Université Côte d'Azur, Index Education (Pronote), le CROUS / Izly ou SoWeSign. Chacun de ces organismes reste responsable des données qu'il détient sur vous.

## 2. Quelles données sont traitées ?

Selon les services que vous activez, l'application traite :

| Service | Données traitées par l'application |
|---|---|
| **Compte UniCA** | Identifiant CAS, numéro étudiant, nom, adresse e-mail, formation, année d'inscription, date de fin du compte. Le numéro de carte étudiante n'est pas conservé. |
| **Emploi du temps (ADE)** | Code ADE (numéro étudiant ou identifiant de formation), cours, salles et salles libres. |
| **Notes (PronoteCampus)** | Identifiant de connexion, jeton d'application (renouvelé à chaque connexion), identifiants techniques de l'appareil, nom. **Les notes sont gardées en mémoire uniquement, elles ne sont pas enregistrées.** |
| **Izly** | Jetons de session, clé de signature du QR code de paiement, code secret à 6 chiffres, nom, dernier solde connu, opérations. |
| **Émargement (SoWeSign)** | Jetons de session, code d'établissement, nom, cours, **signature manuscrite** que vous dessinez pour émarger, contenu du QR code d'émargement scanné. |
| **Préférences** | Thème, réglages (notifications, retours haptiques, Live Activities, jours fériés, etc.), salles et services épinglés, cours marqués comme examens. |

Nous ne traitons pas de données sensibles au sens de l'article 9 du RGPD.

## 3. Où sont stockées vos données ?

**Uniquement sur votre appareil :**

- les identifiants et jetons de session sont chiffrés dans le **trousseau iOS (Keychain)** ou le **Keystore Android** ;
- les préférences, l'emploi du temps hors ligne et les données des widgets sont stockés localement par l'application ;
- les widgets, les Live Activities et les raccourcis (Siri / Raccourcis) lisent ces données localement.

Les données d'un service sont supprimées lorsque vous vous en déconnectez. Toutes les données sont supprimées lorsque vous désinstallez l'application.

## 4. Services tiers auxquels vous vous connectez

Lorsque vous activez un service, l'application échange **directement** avec lui pour afficher vos informations ou effectuer l'action demandée (consulter un solde, afficher un QR code de paiement, émarger) :

- **Université Côte d'Azur** : connexion CAS, emploi du temps ADE, services de l'ENT ;
- **PronoteCampus (Index Education)** : notes (Polytech) ;
- **Izly (CROUS / S-money)** : solde, paiement par QR code, opérations ;
- **SoWeSign** : émargement par QR code et signature.

Ces échanges sont régis par les politiques de confidentialité de chacun de ces services. Les services de l'ENT ouverts dans l'application (Moodle, messagerie, etc.) s'affichent dans une vue web et relèvent également de leurs propres politiques.

L'application interroge aussi notre API (`uniceapi.metrixmedia.fr`) pour savoir si une mise à jour est disponible et afficher d'éventuelles annonces. **Aucune donnée personnelle n'est envoyée** à cette occasion, hormis les informations techniques inhérentes à toute requête internet (adresse IP).

## 5. Diagnostic et statistiques

Pour détecter les plantages et améliorer la stabilité et les performances, l'application utilise :

- **Measure** (measure.sh) : rapports de plantage et d'erreur, performances, informations techniques sur l'appareil (modèle, système, version de l'application) et sur les écrans parcourus au moment d'un incident ;
- **Expo Insights** et **Expo Observe** (Expo / 650 Industries, Inc.) : statistiques d'utilisation anonymisées (lancements, version de l'application, système, pays approximatif) et mesures de performance.

Ces outils ne reçoivent **ni vos identifiants, ni vos notes, ni vos données Izly ou SoWeSign**. Les données sont pseudonymisées (identifiant d'installation aléatoire) et ne servent qu'au bon fonctionnement de l'application, jamais à la publicité ou au profilage.

## 6. Autorisations de l'appareil

- **Appareil photo** : scanner un QR code (émargement ou services de l'ENT). Les images ne sont ni enregistrées ni transmises, seul le contenu du QR code est utilisé.
- **Notifications** : rappels **locaux** d'examens (24 h avant) et Live Activities. Ces notifications sont programmées sur l'appareil, aucun serveur ne vous envoie de notifications.
- **Retours haptiques**, **widgets**, **icône alternative** : aucune donnée personnelle collectée.

Vous pouvez modifier ces autorisations à tout moment dans les réglages de votre appareil ou de l'application.

## 7. Bases légales

- **Exécution du service demandé** (art. 6.1.b RGPD) : affichage de vos notes, emploi du temps, solde Izly, émargement, etc., lorsque vous activez ces services ;
- **Intérêt légitime** (art. 6.1.f RGPD) : diagnostic des plantages et mesure de performance, limités au strict nécessaire et pseudonymisés ;
- **Consentement** (art. 6.1.a RGPD) : autorisations de l'appareil (appareil photo, notifications), retirables à tout moment.

## 8. Durée de conservation

- **Données sur l'appareil** : jusqu'à votre déconnexion du service concerné ou la désinstallation de l'application. Les notes Pronote ne sont jamais enregistrées.
- **Données de diagnostic** : conservées par nos prestataires pendant **60 jours au maximum**, puis supprimées ou agrégées de façon anonyme.

## 9. Transferts hors de l'Union européenne

Certains prestataires de diagnostic (notamment Expo, aux États-Unis) peuvent traiter des données hors de l'Union européenne. Ces transferts sont encadrés par les **clauses contractuelles types** de la Commission européenne et/ou le **Data Privacy Framework UE–États-Unis**.

## 10. Sécurité

Les identifiants et jetons sont chiffrés par le système (Keychain / Keystore). Toutes les communications se font en HTTPS. Votre mot de passe universitaire n'est jamais connu de l'application. Aucune mesure n'étant infaillible, nous vous recommandons de protéger votre appareil par un code ou la biométrie.

## 11. Mineurs

L'application s'adresse aux étudiants de l'enseignement supérieur. Conformément à l'article 45 de la loi Informatique et Libertés, les utilisateurs de moins de 15 ans doivent obtenir l'accord d'un titulaire de l'autorité parentale.

## 12. Vos droits

Conformément au RGPD et à la loi Informatique et Libertés, vous disposez des droits d'accès, de rectification, d'effacement, de limitation, d'opposition et de portabilité, ainsi que du droit de définir des directives sur le sort de vos données après votre décès.

Comme vos données sont stockées sur votre appareil, vous pouvez les **effacer immédiatement** en vous déconnectant d'un service ou en désinstallant l'application. Pour les données détenues par l'université, Pronote, Izly ou SoWeSign, adressez-vous directement à ces organismes.

Pour toute demande, y compris concernant les données de diagnostic : [privacy@metrixmedia.fr](mailto:privacy@metrixmedia.fr) ou [notes.metrixmedia.fr/support](https://notes.metrixmedia.fr/support). Nous répondons dans un délai d'un mois.

Vous pouvez également introduire une réclamation auprès de la **CNIL** ([www.cnil.fr](https://www.cnil.fr)) ou de l'autorité de protection des données de votre pays.

## 13. Modifications de cette politique

Nous pouvons mettre à jour cette politique, notamment lorsque de nouvelles fonctionnalités sont ajoutées. La date de dernière mise à jour figure en haut de la page. En cas de changement important, nous vous en informerons dans l'application.

## 14. Contact

MetrixMedia — [privacy@metrixmedia.fr](mailto:privacy@metrixmedia.fr) — [notes.metrixmedia.fr/support](https://notes.metrixmedia.fr/support)

Hugo Meleiro, pour MetrixMedia - [contact@hugofnm.fr](mailto:contact@hugofnm.fr)
