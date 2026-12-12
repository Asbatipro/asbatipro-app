export function setupChampionBanner(root,db){
 if(!root||root.querySelector('[data-as-champion-banner]'))return;
 const banner=document.createElement('section');banner.className='as-champion-banner';banner.dataset.asChampionBanner='1';
 banner.innerHTML='<div class="as-champion-title">🏆 CHAMPIONS AS BATIPRO</div><div class="as-champion-columns"><div class="as-champion-item"><span>🥇 Champion de la semaine</span><strong data-champion-week>Chargement…</strong><small data-champion-week-score></small></div><div class="as-champion-item"><span>🏆 Champion du mois</span><strong data-champion-month>Chargement…</strong><small data-champion-month-score></small></div></div><p>Les champions restent affichés à toute l’équipe jusqu’au prochain classement.</p>';
 const heading=root.querySelector(':scope > h2')||root.querySelector('.phone-tools > h2');
 if(heading)heading.after(banner);else root.prepend(banner);
 const update=async(period,key)=>{const name=banner.querySelector('[data-champion-'+key+']'),score=banner.querySelector('[data-champion-'+key+'-score]');if(!db){name.textContent='Classement indisponible';score.textContent='';return;}const {data,error}=await db.rpc('get_game_leaderboard',{p_period:period});if(error){name.textContent='Indisponible';score.textContent='';return;}const champ=data?.[0];name.textContent=champ?.player_name||'À décrocher !';score.textContent=champ?Number(champ.total_score||0).toLocaleString('fr-FR')+' points':'Le premier champion sera bientôt affiché';};
 const refresh=()=>{update('week','week');update('month','month');};
 root.refreshAsBatiProChampions=refresh;refresh();
}
const GAMES=[
 {id:'pipes',name:'Gestionnaire de chantier expert',icon:'🏗️',desc:'Pilote budget, équipes, planning, approvisionnements et imprévus.',best:1050},
 {id:'leak',name:'Trouve la fuite',icon:'💧',desc:'Repère la fuite avant la fin du temps.',best:350},
 {id:'memory',name:'Mémoire du plombier',icon:'🧠',desc:'Retrouve les paires d’outils du métier.',best:400},
 {id:'quiz',name:'Quiz plomberie',icon:'🧰',desc:'5 questions plomberie, chauffage et VMC.',best:500},
 {id:'bathroom',name:'Répare la salle de bain',icon:'🚿',desc:'Choisis les bonnes étapes de réparation.',best:500},
 {id:'diagnostic',name:'Diagnostic de panne expert',icon:'🕵️',desc:'Analyse les symptômes et trouve l’origine des pannes.',best:1050},
 {id:'heating',name:'Défi chauffage',icon:'🔥',desc:'Résous des situations de chauffage plus techniques.',best:1050},
 {id:'vmc_expert',name:'Expert VMC',icon:'🌬️',desc:'Débit, équilibrage et diagnostic de ventilation.',best:1050},
 {id:'flow_calc',name:'Calculs de débit',icon:'📐',desc:'Résous des calculs de débit et de volume.',best:1050},
 {id:'site_master',name:'Chef de chantier',icon:'🏗️',desc:'Organise les étapes et sécurise les interventions.',best:1050}
];
const QUESTIONS=[
 {q:'Quel outil sert à couper proprement un tube multicouche ?',a:['Coupe-tube adapté','Marteau','Pince multiprise'],ok:0},
 {q:'Quel élément distribue l’eau vers plusieurs circuits ?',a:['Un siphon','Une nourrice','Un coude PVC'],ok:1},
 {q:'À quoi sert une bouche d’extraction VMC ?',a:['À extraire l’air du logement','À chauffer une pièce','À augmenter la pression d’eau'],ok:0},
 {q:'Quel appareil permet de vérifier une pression ?',a:['Un niveau','Un manomètre','Un mètre ruban'],ok:1},
 {q:'Avant une intervention sur un circuit, que faut-il faire ?',a:['Sécuriser et isoler l’installation','Ouvrir toutes les vannes','Démonter sans contrôle'],ok:0},
 {q:'Quel élément évacue les eaux usées d’un lavabo ?',a:['Le siphon','Le radiateur','Le thermostat'],ok:0},
 {q:'Quel équipement chauffe l’eau sanitaire ?',a:['Un caisson VMC','Un ballon d’eau chaude','Un collecteur chauffage'],ok:1},
 {q:'Quel appareil mesure le débit d’air ?',a:['Un anémomètre','Un thermomètre','Une clé à molette'],ok:0},
 {q:'À quoi sert un robinet thermostatique ?',a:['À régler la température du radiateur','À filtrer l’eau','À mesurer un débit'],ok:0},
 {q:'Quel matériau est couramment utilisé pour les évacuations ?',a:['PVC','Cuivre électrique','Laine minérale'],ok:0}
];
const BATH=[
 {q:'Tu commences une réparation de fuite sous un lavabo. Quelle est la première étape ?',a:['Couper l’arrivée d’eau','Mettre du silicone directement','Changer le meuble'],ok:0},
 {q:'Après avoir démonté le siphon, que fais-tu ?',a:['Contrôler et nettoyer les joints','Peindre le mur','Ouvrir l’eau à fond'],ok:0},
 {q:'Avant de remonter un raccord, tu dois…',a:['Vérifier l’état et la compatibilité des pièces','Forcer le raccord','Mélanger des pièces incompatibles'],ok:0},
 {q:'Après remontage, la bonne vérification est…',a:['Faire un essai d’étanchéité','Cacher immédiatement le raccord','Quitter sans essai'],ok:0},
 {q:'Pour terminer correctement, tu dois…',a:['Contrôler l’absence de fuite et nettoyer','Laisser couler l’eau','Ne rien signaler'],ok:0}
];
const ADVANCED={
 diagnostic:[
  {q:'Un raccord fuit uniquement quand le réseau est en pression. Quel contrôle faire en premier ?',a:['Contrôler le serrage et l’état du joint après mise en sécurité','Ajouter du silicone autour du raccord','Augmenter encore la pression'],ok:0},
  {q:'Un radiateur reste froid en partie haute mais chaud en bas. Quelle cause est la plus probable ?',a:['Présence d’air dans le radiateur','Débit d’air VMC trop élevé','Thermostat du ballon'],ok:0},
  {q:'La pression du circuit chauffage baisse régulièrement sans fuite visible. Quelle démarche est la plus pertinente ?',a:['Contrôler soupape, purgeurs, vase d’expansion et rechercher une fuite','Rajouter de l’eau chaque jour sans contrôle','Fermer toutes les vannes au hasard'],ok:0},
  {q:'Un siphon se désamorce et des odeurs remontent. Quel point vérifier ?',a:['La ventilation de la chute et la configuration de l’évacuation','La température du radiateur','Le diamètre du câble électrique'],ok:0},
  {q:'Un groupe de sécurité de ballon goutte pendant la chauffe. Quelle explication est généralement normale ?',a:['La dilatation de l’eau provoque une évacuation pendant la chauffe','Le ballon est forcément percé','La VMC aspire l’eau'],ok:0},
  {q:'Un débit faible touche tous les points d’eau froide. Quelle vérification est prioritaire ?',a:['Vanne générale, filtre et pression d’alimentation','Changer tous les mousseurs immédiatement','Augmenter la température ECS'],ok:0},
  {q:'Après intervention, quelle méthode valide le mieux l’étanchéité ?',a:['Essai adapté au réseau, inspection des assemblages et traçabilité','Un simple coup d’œil de loin','Attendre que le client signale une fuite'],ok:0},
  {q:"Un robinet d’arrêt est difficile à manœuvrer après plusieurs années. Quelle action est adaptée ?",a:["Identifier le modèle et l’état, isoler le réseau si nécessaire puis remplacer l’organe défectueux","Forcer jusqu’à casser la tige","Pulvériser un produit non compatible dans l’eau"],ok:0},
  {q:"Une installation présente une pression statique correcte mais un débit très faible en usage. Quelle piste examiner ?",a:["Une restriction, un filtre colmaté ou une perte de charge excessive","Un vase d’expansion chauffage trop grand uniquement","Une bouche VMC trop ouverte"],ok:0},
  {q:"Après remplacement d’un ballon, l’eau chaude présente des variations anormales. Quel contrôle est pertinent ?",a:["Vérifier raccordements, réglage, mitigeur éventuel et fonctionnement selon notice","Augmenter sans limite la consigne","Fermer l’arrivée d’eau froide"],ok:0},
  {q:"Une canalisation vibre quand un appareil se déclenche. Que rechercher ?",a:["Fixations, vitesse d’écoulement, pression et phénomène de coup de bélier","Le coloris du tube","Le réglage de la lumière"],ok:0},
  {q:"Un défaut revient après réarmement d’une chaudière. Quelle attitude adopter ?",a:["Relever le code, contrôler les causes autorisées et suivre la notice ou faire intervenir le technicien compétent","Shunter la sécurité","Répéter les réarmements sans diagnostic"],ok:0}

 ],
 heating:[
  {q:'Deux radiateurs proches chauffent bien, les derniers du circuit restent froids. Quelle action de réglage envisager ?',a:['Équilibrer les débits et contrôler les organes de réglage','Fermer les radiateurs proches définitivement','Augmenter uniquement la température ambiante'],ok:0},
  {q:'À quoi sert principalement le vase d’expansion ?',a:['À absorber la variation de volume de l’eau quand elle chauffe','À filtrer les boues','À accélérer le circulateur'],ok:0},
  {q:'Quel est le rôle d’un circulateur ?',a:['Assurer la circulation de l’eau dans le circuit','Maintenir la pression sanitaire','Évacuer les condensats'],ok:0},
  {q:'Avant de remplacer un circulateur, que faut-il contrôler ?',a:['Alimentation, commande, vannes, présence d’air et blocage éventuel','Uniquement la couleur du boîtier','La bouche VMC la plus proche'],ok:0},
  {q:'Pourquoi installer un pot à boues sur un circuit chauffage ?',a:['Retenir les particules et protéger les équipements','Augmenter la dureté de l’eau','Remplacer le vase d’expansion'],ok:0},
  {q:'Un radiateur est chaud en entrée et froid en sortie avec faible circulation. Quel contrôle est utile ?',a:['Vérifier l’ouverture des vannes, le réglage et l’embouage possible','Remplacer systématiquement la chaudière','Augmenter la vitesse sans diagnostic'],ok:0},
  {q:'Après remplissage d’un circuit chauffage, quelle opération est essentielle ?',a:['Purger l’air, remettre en pression selon prescriptions et vérifier l’étanchéité','Laisser les purgeurs ouverts en permanence','Vidanger immédiatement'],ok:0},
  {q:"Un radiateur chauffe mal après remplacement de la tête thermostatique. Que contrôler ?",a:["Le pointeau, le corps de vanne, le sens de montage et le débit","La bouche d’extraction cuisine","Le siphon du lavabo"],ok:0},
  {q:"Quel risque peut provoquer un vase d’expansion sous-gonflé ou défaillant ?",a:["Des variations de pression importantes et des rejets par la soupape","Une hausse du débit VMC","Une baisse de pression du réseau incendie uniquement"],ok:0},
  {q:"Pourquoi installer un filtre ou pot à boues selon la conception du circuit ?",a:["Limiter les particules qui peuvent encrasser les échangeurs et organes","Augmenter le pH sans contrôle","Remplacer le circulateur"],ok:0},
  {q:"Une pompe tourne mais le circuit ne chauffe pas correctement. Quel contrôle effectuer ?",a:["Présence d’air, vannes, sens de circulation et conditions hydrauliques","Le thermostat du réfrigérateur","La section de l’évacuation WC"],ok:0},
  {q:"Quel est l’intérêt d’une régulation avec sonde extérieure bien paramétrée ?",a:["Adapter la température de départ aux conditions extérieures","Maintenir toujours la température maximale","Remplacer les organes de sécurité"],ok:0}

 ],
 vmc_expert:[
  {q:'Quel instrument permet de mesurer la vitesse de l’air dans une bouche ?',a:['Un anémomètre','Un manomètre hydraulique','Un multimètre'],ok:0},
  {q:'Une bouche hygroréglable adapte principalement son ouverture selon…',a:['L’humidité de l’air','La pression du réseau EF','La température du radiateur'],ok:0},
  {q:'Une VMC est bruyante après remplacement du caisson. Quel contrôle est pertinent ?',a:['Support antivibratile, raccordements souples et réseau','La pression du ballon ECS','Le diamètre du cuivre sanitaire'],ok:0},
  {q:'Pourquoi équilibrer un réseau VMC collectif ?',a:['Pour répartir les débits conformément aux objectifs de ventilation','Pour rendre toutes les bouches totalement fermées','Pour augmenter la pression d’eau'],ok:0},
  {q:'Une bouche aspire très peu malgré un caisson en marche. Que vérifier ?',a:['Obstruction, réseau, fuites, réglage et sens de rotation selon matériel','Changer la bouche sans diagnostic','Boucher les entrées d’air'],ok:0},
  {q:'Quel est le rôle d’une entrée d’air dans une installation simple flux ?',a:['Permettre l’arrivée d’air neuf dans les pièces principales','Évacuer les eaux usées','Alimenter le chauffage'],ok:0},
  {q:'Après nettoyage du réseau, quelle vérification terminer ?',a:['Mesurer les débits et vérifier le fonctionnement de chaque bouche','Peindre les conduits','Fermer les entrées d’air'],ok:0},
  {q:"Une bouche est raccordée à une gaine de diamètre inadapté. Quel effet est possible ?",a:["Débit perturbé, pertes de charge et bruit","Augmentation garantie du rendement","Aucun effet sur l’installation"],ok:0},
  {q:"Pourquoi éviter les coudes serrés et écrasements de gaine ?",a:["Ils augmentent les pertes de charge et peuvent dégrader le débit","Ils réduisent toujours le bruit","Ils remplacent les réglages"],ok:0},
  {q:"Après changement du caisson, le sens de rotation ou le raccordement doit être vérifié. Pourquoi ?",a:["Pour garantir le fonctionnement prévu et le débit d’extraction","Pour modifier la pression sanitaire","Pour chauffer l’air extrait"],ok:0},
  {q:"Quel élément doit être contrôlé lors de l’entretien d’une VMC ?",a:["État des filtres, ventilateur, conduits, bouches et entrées d’air selon le système","Uniquement la couleur du caisson","Le vase d’expansion chauffage"],ok:0},
  {q:"Un réseau collectif dessert plusieurs logements. Quel risque crée un mauvais équilibrage ?",a:["Certains logements peuvent être sur- ou sous-ventilés","Tous les débits deviennent identiques automatiquement","La pression EF augmente"],ok:0}

 ],
 flow_calc:[
  {q:'Un débit de 12 litres par minute correspond à combien de litres en 5 minutes ?',a:['60 litres','17 litres','120 litres'],ok:0},
  {q:'Un conduit transporte 180 m³/h. Quel débit cela représente-t-il en m³/min ?',a:['3 m³/min','18 m³/min','30 m³/min'],ok:0},
  {q:'Une pièce mesure 5 m × 4 m × 2,5 m. Quel est son volume ?',a:['50 m³','20 m³','40 m³'],ok:0},
  {q:'Un appareil consomme 2 litres par minute pendant 15 minutes. Quel volume est utilisé ?',a:['30 litres','17 litres','150 litres'],ok:0},
  {q:'Un réseau doit évacuer 90 m³/h répartis également sur 3 bouches. Quel débit moyen par bouche ?',a:['30 m³/h','45 m³/h','270 m³/h'],ok:0},
  {q:'Une fuite perd 0,5 litre par minute. Quelle perte en une heure ?',a:['30 litres','5 litres','15 litres'],ok:0},
  {q:'Un débit de 600 litres par heure équivaut à combien de litres par minute ?',a:['10 L/min','60 L/min','100 L/min'],ok:0},
  {q:"Un réseau extrait 420 m³/h sur 6 bouches identiques. Quel débit moyen par bouche ?",a:["70 m³/h","60 m³/h","84 m³/h"],ok:0},
  {q:"Un local de 8 m × 5 m × 2,5 m a quel volume ?",a:["100 m³","40 m³","80 m³"],ok:0},
  {q:"Une fuite de 1,5 L/min persiste pendant 20 minutes. Quelle quantité s’écoule ?",a:["30 litres","21,5 litres","45 litres"],ok:0},
  {q:"Un débit de 0,05 m³/s correspond à combien de m³/h ?",a:["180 m³/h","50 m³/h","300 m³/h"],ok:0},
  {q:"Un débit total de 200 m³/h est réparti en 3 parts égales. Quel débit par part, arrondi au dixième ?",a:["66,7 m³/h","60 m³/h","70,0 m³/h"],ok:0}

 ],
 site_master:[
  {q:'Tu arrives sur un chantier avec une fuite active. Quelle est la priorité ?',a:['Sécuriser, isoler l’alimentation et protéger les personnes et les biens','Commencer les finitions','Prendre les mesures du carrelage'],ok:0},
  {q:'Avant de fermer une cloison après travaux, que faut-il faire ?',a:['Contrôler, tester et documenter les réseaux selon les prescriptions','Fermer dès que les tubes sont posés','Cacher les raccords sans contrôle'],ok:0},
  {q:'Un plan ne correspond pas à l’installation existante. Quelle conduite tenir ?',a:['Faire relever l’écart et obtenir validation avant modification importante','Modifier sans prévenir','Ignorer le plan et ne rien noter'],ok:0},
  {q:'Une livraison de matériel est incomplète. Quelle action évite un blocage ?',a:['Identifier les manquants, prévenir le responsable et organiser la suite','Dissimuler le manque','Installer une pièce non compatible'],ok:0},
  {q:'Deux corps d’état doivent intervenir dans la même zone. Que faire ?',a:['Coordonner l’ordre d’intervention et sécuriser la zone','Les laisser travailler simultanément sans échange','Bloquer les accès sans prévenir'],ok:0},
  {q:'Quel élément doit figurer dans un bon compte rendu journalier ?',a:['Travaux réalisés, quantités, réserves, photos utiles et besoins','Seulement le prénom du salarié','Uniquement l’heure de départ'],ok:0},
  {q:'Une réserve est constatée à la réception. Quelle est la bonne pratique ?',a:['La décrire précisément, la localiser et suivre sa levée','La supprimer du compte rendu','Dire oralement que tout est terminé'],ok:0},
  {q:"Une zone de travail est occupée par plusieurs entreprises. Quelle mesure est prioritaire avant une intervention en hauteur ?",a:["Coordonner les interventions, baliser la zone et vérifier les protections collectives","Commencer sans prévenir les autres équipes","Retirer les protections pour gagner du temps"],ok:0},
  {q:"Un équipement livré ne correspond pas à la référence validée. Que faire ?",a:["Mettre en attente, vérifier la conformité et obtenir une validation avant pose","Le poser en adaptant les raccords au hasard","Jeter l’emballage et ne rien signaler"],ok:0},
  {q:"Une réservation technique est trop petite pour le réseau prévu. Quelle démarche adopter ?",a:["Faire constater l’écart et obtenir une solution validée avant modification","Forcer le passage et abîmer l’isolant","Couper une armature sans autorisation"],ok:0},
  {q:"Un essai révèle une anomalie avant réception. Que faut-il faire ?",a:["Consigner le résultat, corriger la cause et refaire le contrôle requis","Masquer l’anomalie","Signer la réception sans réserve"],ok:0},
  {q:"Des plans de récolement sont demandés en fin de chantier. Que doivent-ils refléter ?",a:["L’installation réellement exécutée et ses modifications validées","Le plan initial même s’il est faux","Uniquement les matériaux commandés"],ok:0}

 ]
};
const MANAGEMENT=[
 {q:'Tu diriges un chantier de 18 logements. Le planning prévoit la fermeture des gaines demain, mais les essais de pression de 4 colonnes ne sont pas terminés. Le conducteur réclame le délai. Quelle décision prends-tu ?',a:['Tu bloques la fermeture des zones concernées, organises les essais, traces les résultats et annonces un planning de rattrapage réaliste','Tu autorises la fermeture et prévois de tester après, en espérant ne pas devoir rouvrir','Tu demandes aux équipes de signer les essais pour respecter le planning'],ok:0},
 {q:'Deux équipes sont prévues demain : une pour les colonnes EF/ECS et une pour les sanitaires. La livraison des nourrices est annoncée avec 48 h de retard. Comment limites-tu le temps mort ?',a:['Tu vérifies les tâches réellement indépendantes, réaffectes une équipe sur des zones prêtes et confirmes la nouvelle séquence sans masquer le retard','Tu maintiens tout le monde sur place et les fais attendre la livraison','Tu remplaces les nourrices par des références non validées'],ok:0},
 {q:'Ton budget main-d’œuvre est consommé à 65 % alors que le chantier n’est réalisé qu’à 40 %. Quelle est la première analyse utile ?',a:['Comparer heures prévues/réelles par tâche et zone, quantités posées, reprises, accès et causes des écarts avant de réviser le plan','Réduire immédiatement les contrôles et les essais pour économiser','Ajouter des heures au devis sans vérifier les écarts'],ok:0},
 {q:'Le client ajoute 12 salles de bains en cours de chantier et veut conserver la date de livraison. Que fais-tu avant d’accepter ?',a:['Chiffrer l’impact sur quantités, main-d’œuvre, approvisionnement, interfaces et délai, puis obtenir un accord écrit sur les moyens et conséquences','Dire oui oralement pour garder le client','Demander aux salariés d’accélérer sans modifier le planning'],ok:0},
 {q:'Un sous-traitant bloque l’accès à une gaine technique où ton équipe doit intervenir. Le retard menace le chemin critique. Quelle action est la plus professionnelle ?',a:['Faire un point de coordination avec les responsables, fixer un créneau d’accès confirmé et réordonner les tâches possibles en attendant','Envoyer ton équipe forcer l’accès','Déclarer le chantier terminé dans ton compte rendu'],ok:0},
 {q:'À la réception intermédiaire, 15 réserves sont relevées, dont 5 empêchent la pose des équipements. Comment organises-tu la levée ?',a:['Classer par criticité et dépendances, affecter un responsable et une échéance à chaque réserve, puis contrôler la clôture','Traiter les réserves dans l’ordre où elles ont été écrites, sans distinguer les blocages','Demander à l’équipe de corriger uniquement les réserves les plus visibles'],ok:0},
 {q:'Tu constates que les heures supplémentaires font grimper le coût, mais que le retard vient surtout de logements non libérés par le gros œuvre. Quelle décision protège la marge ?',a:['Tracer les logements indisponibles, notifier l’impact, déplacer les équipes sur des zones libérées et mettre à jour le planning et les coûts','Continuer les heures supplémentaires dans les zones inaccessibles','Imputer automatiquement le retard à tes plombiers'],ok:0},
 {q:'Une commande de tubes et raccords dépasse de 20 % le quantitatif prévu. Avant de valider l’achat complémentaire, que vérifies-tu ?',a:['Les métrés exécutés, pertes et chutes, modifications validées, stock disponible et commandes déjà passées','Tu commandes immédiatement pour éviter toute discussion','Tu refuses toute commande, même si les quantités sont justifiées'],ok:0},
 {q:'Un salarié signale qu’un autre corps d’état a percé une canalisation déjà posée derrière une cloison. Quelle conduite tenir ?',a:['Sécuriser et isoler, documenter avec photos et localisation, informer les responsables, faire réparer puis refaire les contrôles avant fermeture','Cacher la zone et poursuivre les finitions','Réparer sans photo ni information pour ne pas créer de conflit'],ok:0},
 {q:'À mi-chantier, tu prévois une perte de marge de 8 %. Les causes sont des reprises, des attentes et des fournitures supplémentaires. Quel plan d’action est le plus solide ?',a:['Ventiler les écarts par cause, distinguer ce qui est imputable ou non, chiffrer les travaux supplémentaires justifiés et établir un plan de productivité mesurable','Demander à tous les salariés de travailler plus vite sans modifier l’organisation','Supprimer les contrôles qualité pour récupérer la marge'],ok:0},
 {q:'Le planning affiche 3 jours de marge avant la date contractuelle. Une tâche critique prend 2 jours de plus et une livraison incertaine peut ajouter 2 jours. Quelle réaction est adaptée ?',a:['Mettre à jour le chemin critique, sécuriser la livraison, préparer un scénario de repli et informer rapidement les parties concernées','Attendre la date de livraison avant de prévenir qui que ce soit','Décaler des tâches sans vérifier leurs dépendances'],ok:0},
 {q:'Le chantier approche de la livraison. Les travaux semblent terminés, mais il manque les plans de récolement, PV d’essais et notices. Que fais-tu ?',a:['Préparer une liste documentaire avec responsables et dates, vérifier la conformité des pièces et intégrer leur remise au processus de réception','Considérer le chantier fini puisque les équipements sont posés','Créer des documents après coup sans vérifier la réalité exécutée'],ok:0}
];
const MANAGEMENT_TOPICS=[
 {name:'budget main-d’œuvre',risk:'les heures consommées dépassent le pourcentage d’avancement',good:'comparer les heures prévues et réelles par tâche, mesurer les quantités produites et corriger l’affectation des équipes',bad1:'supprimer les contrôles et les essais pour économiser du temps',bad2:'ajouter des heures au budget sans analyser les écarts'},
 {name:'approvisionnement',risk:'une livraison essentielle est annoncée en retard',good:'confirmer la date fournisseur, vérifier le stock, sécuriser une référence validée et replanifier les tâches indépendantes',bad1:'poser un matériel de remplacement non validé',bad2:'laisser toute l’équipe attendre sans réorganiser le travail'},
 {name:'planning et chemin critique',risk:'une tâche déterminante prend du retard et réduit la marge du calendrier',good:'mettre à jour les dépendances, chiffrer l’impact, préparer un scénario de rattrapage réaliste et alerter les interlocuteurs',bad1:'décaler des tâches au hasard sans vérifier leurs dépendances',bad2:'attendre la date finale pour annoncer le retard'},
 {name:'coordination des entreprises',risk:'un autre corps d’état empêche l’accès à une zone de travail',good:'obtenir un créneau confirmé avec les responsables, tracer le blocage et déplacer temporairement l’équipe vers une zone libérée',bad1:'forcer l’accès sans coordination',bad2:'laisser les salariés sur place sans tâche ni information'},
 {name:'qualité et autocontrôle',risk:'une non-conformité est découverte avant la fermeture d’une cloison',good:'arrêter la fermeture de la zone, localiser l’écart, corriger, réaliser les contrôles requis et conserver les preuves',bad1:'masquer l’écart pour tenir le délai',bad2:'fermer puis attendre une éventuelle réclamation'},
 {name:'sécurité',risk:'une intervention présente un risque de coactivité ou de chute',good:'arrêter la tâche exposée, baliser, vérifier les protections et coordonner la reprise avec les responsables',bad1:'continuer rapidement pour réduire la durée d’exposition',bad2:'retirer les protections collectives pour faciliter le passage'},
 {name:'travaux supplémentaires',risk:'le client demande une modification qui change les quantités et les délais',good:'décrire la demande, évaluer coût, ressources et délai, puis obtenir une validation écrite avant exécution',bad1:'accepter oralement sans chiffrage',bad2:'réaliser les travaux puis tenter de les facturer sans justificatif'},
 {name:'gestion des équipes',risk:'l’absence imprévue d’un salarié désorganise une équipe',good:'réévaluer les compétences disponibles, prioriser les tâches réalisables et réaffecter les ressources sans compromettre la sécurité',bad1:'confier une tâche spécialisée à une personne non compétente',bad2:'maintenir le planning initial sans ajustement'},
 {name:'réserves et réception',risk:'plusieurs réserves bloquent la livraison de certaines zones',good:'classer les réserves par criticité et dépendance, désigner un responsable et une échéance, puis vérifier leur levée',bad1:'traiter uniquement les réserves les plus visibles',bad2:'déclarer la zone terminée sans contrôle'},
 {name:'rentabilité et trésorerie',risk:'les coûts engagés progressent plus vite que la valeur des travaux réalisés',good:'mettre à jour le reste-à-faire, les coûts engagés, les situations facturables et un plan d’action chiffré',bad1:'commander davantage sans vérifier le budget restant',bad2:'reporter toute analyse à la clôture du chantier'}
];
const MANAGEMENT_CONTEXTS=[
 'sur un immeuble neuf de 24 logements',
 'sur une rénovation occupée avec accès limités',
 'sur un chantier de bureaux avec livraison ferme',
 'sur une résidence de 6 bâtiments en phasage',
 'sur un chantier avec sous-traitants multiples',
 'sur une opération avec trois niveaux de sous-sol',
 'sur un chantier en site occupé avec nuisances à limiter',
 'sur une opération avec réception par tranches',
 'sur un chantier éloigné avec déplacements coûteux',
 'sur une opération où le client suit les indicateurs chaque semaine'
];
const MANAGEMENT_CONSTRAINTS=[
 'alors que la réception est prévue dans 10 jours',
 'avec une équipe réduite de deux personnes cette semaine',
 'alors que 30 % du budget de main-d’œuvre reste disponible',
 'après deux semaines de dérive du planning',
 'avec une livraison fournisseur non confirmée',
 'alors que deux entreprises travaillent dans la même zone',
 'avec une demande de compte rendu avant 17 heures',
 'alors que plusieurs logements ne sont pas encore accessibles',
 'sans augmenter le coût total validé',
 'alors que le client exige une décision dans la journée'
];
const MANAGEMENT_QUESTIONS=MANAGEMENT_TOPICS.flatMap((topic,ti)=>MANAGEMENT_CONTEXTS.flatMap((context,ci)=>MANAGEMENT_CONSTRAINTS.map((constraint,xi)=>{
 const n=ti*100+ci*10+xi+1;
 return {q:'Cas de gestion n°'+n+' — '+context+', '+constraint+'. Problème : '+topic.risk+'. Quelle décision de responsable prends-tu ?',a:[topic.good,topic.bad1,topic.bad2],ok:0};
})));
const shuffle=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
const ALL_QUESTIONS=[...QUESTIONS,...BATH,...Object.values(ADVANCED).flat(),...MANAGEMENT,...MANAGEMENT_QUESTIONS];
const questionKey=q=>q.q;
const readSeen=(id,playerId)=>{try{return JSON.parse(localStorage.getItem('asb_games_seen_'+(playerId||'player')+'_'+id)||'[]');}catch(_){return[];}};
const writeSeen=(id,seen,playerId)=>{try{localStorage.setItem('asb_games_seen_'+(playerId||'player')+'_'+id,JSON.stringify(seen.slice(-ALL_QUESTIONS.length)));}catch(_){}};

const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function setupGames(root,db,profile){
 if(!root||root.dataset.gamesReady)return;root.dataset.gamesReady='1';
 root.classList.add('as-games-tool');
 root.innerHTML='<h3>🎮 Jeux du plombier</h3><p class="muted">Joue, bats tes records et défie tes collègues !</p><div class="as-games-tabs"><button type="button" class="active" data-game-tab="games">🎮 Les jeux</button><button type="button" data-game-tab="ranking">🏆 Classement</button><button type="button" data-game-tab="records">⭐ Mes records</button></div><div class="as-games-body"><div data-game-view="games"><div class="as-games-list">'+GAMES.map(g=>'<button type="button" class="as-game-card" data-play="'+g.id+'"><span class="as-game-icon">'+g.icon+'</span><span><b>'+g.name+'</b><small>'+g.desc+'</small></span><i>›</i></button>').join('')+'</div><div class="as-game-stage" hidden></div></div><div data-game-view="ranking" hidden><div class="as-ranking-head"><h4>🏆 Les meilleurs joueurs</h4><select data-rank-period><option value="week">Cette semaine</option><option value="month">Ce mois</option><option value="all">Tous les temps</option></select></div><p class="muted">Le classement additionne le meilleur score de chaque jeu par joueur sur la période.</p><div data-ranking-list class="as-ranking-list">Chargement du classement…</div></div><div data-game-view="records" hidden><h4>⭐ Tes meilleurs scores</h4><div data-my-records class="as-my-records">Chargement…</div></div></div><p class="as-game-footnote">Les jeux sont là pour se détendre. Joue uniquement pendant les pauses, jamais pendant une intervention ou en conduisant.</p>';
 const $=s=>root.querySelector(s),body=$('.as-games-body'),stage=$('.as-game-stage');
 let startedAt=0,currentGame=null,gameState=null,questionTimer=null,advanceTimeout=null,questionLocked=false;
 const clearQuestionClocks=()=>{if(questionTimer){clearInterval(questionTimer);questionTimer=null;}if(advanceTimeout){clearTimeout(advanceTimeout);advanceTimeout=null;}};
 const switchTab=tab=>{root.querySelectorAll('[data-game-view]').forEach(v=>v.hidden=v.dataset.gameView!==tab);root.querySelectorAll('[data-game-tab]').forEach(b=>b.classList.toggle('active',b.dataset.gameTab===tab));};
 root.querySelectorAll('[data-game-tab]').forEach(b=>b.addEventListener('click',()=>{switchTab(b.dataset.gameTab);if(b.dataset.gameTab==='ranking')loadRanking();if(b.dataset.gameTab==='records')loadRecords();}));
 const elapsed=()=>Math.max(0,Date.now()-startedAt);
 const stageMsg=(html)=>{stage.hidden=false;stage.innerHTML=html;};
 const back=()=>{clearQuestionClocks();stage.hidden=true;stage.innerHTML='';currentGame=null;gameState=null;};
 const save=async(id,score)=>{clearQuestionClocks();score=Math.max(0,Math.round(score));if(!db||!profile?.id){stageMsg('<p class="as-game-result">Partie terminée : '+score+' points.<br><small>La sauvegarde des records sera disponible après connexion à la base de données.</small></p><button class="secondary" data-game-back>Retour aux jeux</button>');return;}const {error}=await db.from('game_scores').insert({employee_id:profile.id,game_id:id,score,duration_ms:Math.min(3600000,elapsed())});if(!error){const page=root.closest('.tools-page');page?.refreshAsBatiProChampions?.();}if(error){stageMsg('<p class="as-game-result">Score : '+score+' points.<br><small>Impossible d’enregistrer le record : '+safe(error.message)+'</small></p><button class="secondary" data-game-back>Retour aux jeux</button>');return;}stageMsg('<div class="as-game-result"><span>🏆</span><h4>Bien joué !</h4><strong>'+score+' points</strong><p>Ton score est enregistré. Va voir si tu es dans le classement !</p></div><button class="primary" data-game-ranking>Voir le classement</button> <button class="secondary" data-game-back>Retour aux jeux</button>');};
 const begin=id=>{currentGame=id;startedAt=Date.now();switchTab('games');if(id==='pipes')playQuestions(MANAGEMENT,'pipes');if(id==='leak')playLeak();if(id==='memory')playMemory();if(id==='quiz')playQuestions(QUESTIONS,'quiz');if(id==='bathroom')playQuestions(BATH,'bathroom');if(ADVANCED[id])playQuestions(ADVANCED[id],id);};
 function playPipes(){const target=Array.from({length:7},(_,i)=>i===0?0:i===6?2:Math.floor(Math.random()*4)),orient=target.map(()=>Math.floor(Math.random()*4));gameState={target,orient,moves:0};const draw=()=>stageMsg('<h4>🔧 Raccorde les tuyaux</h4><p>Appuie sur chaque tuyau pour le tourner. Aligne les 7 pièces pour laisser passer l’eau.</p><div class="as-pipe-row">'+orient.map((o,i)=>'<button type="button" class="as-pipe-piece" data-pipe="'+i+'" style="--turn:'+o*90+'deg"><span>'+(i%2===0?'└':'─')+'</span></button>').join('')+'</div><div class="as-game-hint">Déplacements : '+gameState.moves+'</div><button type="button" class="secondary" data-game-back>Abandonner</button>');draw();}
 function playLeak(){const leak=Math.floor(Math.random()*20);gameState={leak,tries:0,found:false};stageMsg('<h4>💧 Trouve la fuite</h4><p>Une seule case cache la fuite. Trouve-la en 3 essais maximum !</p><div class="as-leak-grid">'+Array.from({length:20},(_,i)=>'<button type="button" data-leak="'+i+'">🚰</button>').join('')+'</div><p class="as-game-hint" data-leak-hint>Essais restants : 3</p><button type="button" class="secondary" data-game-back>Abandonner</button>');}
 function playMemory(){const icons=shuffle(['🔧','🔩','🚿','🪠','🔩','🚰','🧰','🪠','🚰','🔧','🚿','🧰','🔨','🧲','🔧','🔨']);gameState={icons,open:[],matched:[],moves:0,locked:false};const draw=()=>stageMsg('<h4>🧠 Mémoire du plombier</h4><p>Retrouve les 8 paires d’outils.</p><div class="as-memory-grid">'+icons.map((v,i)=>'<button type="button" data-memory="'+i+'" '+(gameState.matched.includes(i)?'disabled':'')+'>'+(gameState.open.includes(i)||gameState.matched.includes(i)?v:'?')+'</button>').join('')+'</div><p class="as-game-hint">Paires : '+gameState.matched.length/2+'/8 · Coups : '+gameState.moves+'</p><button type="button" class="secondary" data-game-back>Abandonner</button>');draw();}
 function playQuestions(questions,id){const count=(ADVANCED[id]||id==='pipes')?7:5;const pool=id==='pipes'?MANAGEMENT_QUESTIONS:ALL_QUESTIONS;let seen=readSeen(id,profile?.id);let available=pool.filter(q=>!seen.includes(questionKey(q)));if(available.length<count){seen=[];available=pool.slice();}const picked=shuffle(available).slice(0,count);writeSeen(id,[...seen,...picked.map(questionKey)],profile?.id);gameState={questions:picked,index:0,score:0,correct:0,wrong:0};drawQuestion();}
 function advanceQuestion(){if(!gameState)return;gameState.index++;if(gameState.index>=gameState.questions.length){save(currentGame,gameState.score);return;}drawQuestion();}
 function startQuestionClock(){let remaining=30;const time=$('[data-question-time]'),bar=$('[data-question-bar]');const paint=()=>{if(time)time.textContent=remaining+' s';if(bar)bar.style.width=(remaining/30*100)+'%';};paint();questionTimer=setInterval(()=>{remaining--;paint();if(remaining<=0){clearQuestionClocks();questionLocked=true;stage.querySelectorAll('[data-answer]').forEach(x=>x.disabled=true);const note=stage.querySelector('[data-question-message]');if(note)note.textContent='Temps écoulé ! 0 point pour cette question.';advanceTimeout=setTimeout(()=>{advanceTimeout=null;advanceQuestion();},850);}},1000);}
 function drawQuestion(){clearQuestionClocks();questionLocked=false;const raw=gameState.questions[gameState.index];const choices=shuffle(raw.a.map((text,index)=>({text,correct:index===raw.ok})));const q={...raw,a:choices.map(x=>x.text),ok:choices.findIndex(x=>x.correct)};gameState.currentQuestion=q;const id=currentGame;const titles={pipes:'🏗️ Gestionnaire de chantier expert',diagnostic:'🕵️ Diagnostic de panne expert',heating:'🔥 Défi chauffage',vmc_expert:'🌬️ Expert VMC',flow_calc:'📐 Calculs de débit',site_master:'🏗️ Chef de chantier'};const total=gameState.questions.length;stageMsg('<h4>'+(titles[id]||(id==='quiz'?'🧰 Quiz plomberie':'🚿 Répare la salle de bain'))+'</h4><p class="as-game-hint">Question '+(gameState.index+1)+'/'+total+'</p><div class="as-question-clock"><div><strong data-question-time>30 s</strong><span> pour répondre</span></div><div class="as-question-track"><i data-question-bar></i></div></div><h4>'+q.q+'</h4><div class="as-answer-list">'+q.a.map((a,i)=>'<button type="button" data-answer="'+i+'">'+safe(a)+'</button>').join('')+'</div><p class="as-game-hint">Score : '+gameState.score+' points · Bonnes réponses : '+gameState.correct+' · Erreurs : '+gameState.wrong+'</p><p class="as-question-message" data-question-message aria-live="polite"></p><button type="button" class="secondary" data-game-back>Quitter</button>');startQuestionClock();}
 async function loadRanking(){const box=$('[data-ranking-list]');box.textContent='Chargement…';if(!db){box.textContent='Classement indisponible.';return;}const period=$('[data-rank-period]').value;const {data,error}=await db.rpc('get_game_leaderboard',{p_period:period});if(error){box.textContent='Classement indisponible : '+error.message;return;}const rows=data||[];box.innerHTML=rows.length?rows.map((r,i)=>'<div class="as-rank-row"><span class="as-rank-medal">'+(['🥇','🥈','🥉'][i]||('#'+(i+1)))+'</span><b>'+safe(r.player_name||'Salarié')+'</b><span>'+Number(r.total_score||0).toLocaleString('fr-FR')+' pts</span></div>').join(''):'Aucun score pour cette période. Lance la première partie !';}
 async function loadRecords(){const box=$('[data-my-records]');box.textContent='Chargement…';if(!db||!profile?.id){box.textContent='Records indisponibles.';return;}const {data,error}=await db.from('game_scores').select('game_id,score,created_at').eq('employee_id',profile.id).order('score',{ascending:false}).limit(500);if(error){box.textContent='Impossible de charger tes records : '+error.message;return;}const best={};for(const r of data||[])best[r.game_id]=Math.max(best[r.game_id]||0,r.score);box.innerHTML=GAMES.map(g=>'<div class="as-record-row"><span>'+g.icon+' '+g.name+'</span><b>'+(best[g.id]||0).toLocaleString('fr-FR')+' pts</b></div>').join('');}
 root.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;
  if(b.dataset.play){begin(b.dataset.play);return;}
  if(b.hasAttribute('data-game-back')){back();return;}
  if(b.hasAttribute('data-game-ranking')){back();switchTab('ranking');loadRanking();return;}
  if(b.hasAttribute('data-pipe')){const i=Number(b.dataset.pipe);gameState.orient[i]=(gameState.orient[i]+1)%4;gameState.moves++;if(gameState.orient.every((v,j)=>v===gameState.target[j])){const score=Math.max(0,500-gameState.moves*18-Math.floor(elapsed()/1000)*3);await save('pipes',score);}else playPipesRedraw();return;}
  if(b.hasAttribute('data-leak')){if(gameState.found)return;gameState.tries++;const i=Number(b.dataset.leak);b.disabled=true;if(i===gameState.leak){gameState.found=true;b.textContent='💦';const score=Math.max(0,350-(gameState.tries-1)*90-Math.floor(elapsed()/1000)*4);await save('leak',score);}else{b.textContent='✓';const hint=$('[data-leak-hint]');if(hint)hint.textContent='Essais restants : '+(3-gameState.tries);if(gameState.tries>=3){gameState.found=true;await save('leak',0);}}return;}
  if(b.hasAttribute('data-memory')){const i=Number(b.dataset.memory);if(gameState.locked||gameState.open.includes(i)||gameState.matched.includes(i))return;gameState.open.push(i);if(gameState.open.length===2){gameState.moves++;const [a,c]=gameState.open;if(gameState.icons[a]===gameState.icons[c]){gameState.matched.push(a,c);gameState.open=[];if(gameState.matched.length===16){const score=Math.max(0,500-gameState.moves*14-Math.floor(elapsed()/1000)*3);await save('memory',score);return;}}else{gameState.locked=true;setTimeout(()=>{gameState.open=[];gameState.locked=false;drawMemory();},650);}}drawMemory();return;}
  if(b.hasAttribute('data-answer')){if(questionLocked||!gameState)return;questionLocked=true;clearQuestionClocks();const q=gameState.currentQuestion||gameState.questions[gameState.index];if(Number(b.dataset.answer)===q.ok){gameState.correct++;gameState.score+=(ADVANCED[currentGame]||currentGame==='pipes')?150:100;}else{gameState.wrong++;gameState.score=Math.max(0,gameState.score-((ADVANCED[currentGame]||currentGame==='pipes')?100:50));}advanceQuestion();return;}
 });
 function playPipesRedraw(){const old=stage.querySelector('.as-pipe-row');if(!old)return;old.innerHTML=gameState.orient.map((o,i)=>'<button type="button" class="as-pipe-piece" data-pipe="'+i+'" style="--turn:'+o*90+'deg"><span>'+(i%2===0?'└':'─')+'</span></button>').join('');const hint=stage.querySelector('.as-game-hint');if(hint)hint.textContent='Déplacements : '+gameState.moves;}
 function drawMemory(){const grid=stage.querySelector('.as-memory-grid');if(!grid)return;grid.innerHTML=gameState.icons.map((v,i)=>'<button type="button" data-memory="'+i+'" '+(gameState.matched.includes(i)?'disabled':'')+'>'+(gameState.open.includes(i)||gameState.matched.includes(i)?v:'?')+'</button>').join('');const hint=stage.querySelector('.as-game-hint');if(hint)hint.textContent='Paires : '+gameState.matched.length/2+'/8 · Coups : '+gameState.moves;}
 $('[data-rank-period]').addEventListener('change',loadRanking);
}