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
 {name:'rentabilité et trésorerie',risk:'les coûts engagés progressent plus vite que la valeur des travaux réalisés',good:'mettre à jour le reste-à-faire, les coûts engagés, les situations facturables et un plan d’action chiffré',bad1:'commander davantage sans vérifier le budget restant',bad2:'reporter toute analyse à la clôture du chantier'},
 {name:'communication avec les équipes',risk:'les consignes données oralement sont comprises différemment par les deux équipes',good:'réunir les responsables, reformuler un objectif précis, faire confirmer qui fait quoi et transmettre une consigne écrite avec échéance',bad1:'laisser chaque équipe interpréter la consigne à sa manière',bad2:'reprocher le résultat sans vérifier ce qui a été compris'},
 {name:'répartition des tâches',risk:'plusieurs salariés attendent pendant qu’une tâche urgente reste sans responsable',good:'lister les tâches prioritaires, vérifier les compétences et disponibilités, attribuer un responsable et une échéance à chacune',bad1:'donner toutes les tâches à la personne la plus rapide',bad2:'laisser les salariés choisir sans vérifier les priorités'},
 {name:'annonce d’un retard',risk:'une livraison ou une zone inaccessible menace une date annoncée au client',good:'prévenir dès que le risque est confirmé, expliquer le fait vérifié, mesurer l’impact et proposer un nouveau scénario daté',bad1:'attendre la dernière minute en espérant rattraper le retard',bad2:'annoncer une nouvelle date sans vérifier les moyens nécessaires'},
 {name:'briefing de début de journée',risk:'les salariés démarrent sans connaître les priorités ni les contraintes des autres corps d’état',good:'présenter les objectifs, zones, risques, interfaces, matériel disponible et résultat attendu puis vérifier la compréhension',bad1:'dire simplement de commencer comme la veille',bad2:'transmettre les priorités uniquement à un salarié absent du chantier'},
 {name:'gestion d’un conflit dans l’équipe',risk:'deux salariés se disputent sur la répartition du travail et ralentissent l’avancement',good:'écouter séparément les faits, réunir les personnes, clarifier les rôles et convenir d’une organisation vérifiable',bad1:'prendre parti sans écouter les deux versions',bad2:'ignorer le conflit jusqu’à ce qu’il bloque le chantier'},
 {name:'délégation et suivi',risk:'une tâche est confiée sans résultat attendu ni point de contrôle',good:'préciser le résultat, les limites, les moyens, le délai et le moment de vérification adaptés à la tâche',bad1:'déléguer sans donner de consigne ni rester disponible',bad2:'reprendre systématiquement la tâche sans expliquer les attentes'},
 {name:'gestion des imprévus',risk:'une canalisation existante non repérée est découverte dans la zone prévue',good:'arrêter la tâche concernée, sécuriser, faire constater, vérifier les plans et obtenir une solution validée avant reprise',bad1:'couper ou déplacer le réseau sans vérification',bad2:'faire poursuivre l’équipe en contournant provisoirement le problème sans le signaler'},
 {name:'transmission entre équipes',risk:'l’équipe du lendemain ignore les essais réalisés et les points restant à traiter',good:'préparer une passation avec zone, travaux faits, mesures, réserves, matériel manquant et prochaines actions',bad1:'laisser les informations dans les messages personnels d’un salarié',bad2:'demander à l’équipe suivante de tout redécouvrir'},
 {name:'suivi de productivité',risk:'les quantités posées diminuent alors que les heures restent identiques',good:'comparer les quantités et heures par tâche, observer les obstacles sur place et ajuster l’organisation avec l’équipe',bad1:'accuser immédiatement les salariés de travailler trop lentement',bad2:'augmenter la cadence sans rechercher la cause'},
 {name:'relation avec le client et le conducteur',risk:'le client demande une réponse immédiate sur une modification technique non étudiée',good:'accuser réception, vérifier les conséquences techniques et opérationnelles puis répondre avec une proposition et une validation formalisée',bad1:'promettre oralement une solution avant vérification',bad2:'ne pas répondre et laisser les équipes improviser'}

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
// Banque de questions rédigées individuellement : première série experte par métier.
const SANITARY_BANK=[
{q:'Sur une colonne EF, la pression est correcte en statique mais s’effondre lorsque trois logements tirent de l’eau. Quel relevé permet de localiser le problème ?',a:['Mesurer pression et débit en amont puis à différents points pendant un soutirage simultané','Mesurer uniquement la pression à l’arrêt au pied de colonne','Remplacer les robinets des trois logements'],ok:0},
{q:'Un raccord à sertir fuit après l’essai. Le profil de mâchoire utilisé ne correspond pas à la gamme du raccord. Quelle action est correcte ?',a:['Déposer le raccord, contrôler le tube et reprendre avec le profil prescrit par le fabricant','Effectuer un second sertissage avec la même mâchoire','Ajouter une pâte d’étanchéité à l’extérieur'],ok:0},
{q:'Une boucle ECS est chaude au départ mais le retour reste froid. Le circulateur tourne. Quel contrôle prioriser ?',a:['Vérifier sens de circulation, vannes, équilibrage, air et obstruction du retour','Augmenter la consigne du ballon sans mesure','Isoler le retour pour accélérer le départ'],ok:0},
{q:'Après remplacement d’un réducteur, des coups de bélier apparaissent dans plusieurs logements. Quelle vérification est pertinente ?',a:['Contrôler réglage aval, pression dynamique, dimensionnement et comportement des organes de fermeture','Augmenter la pression aval pour stabiliser le réseau','Supprimer les fixations proches des appareils'],ok:0},
{q:'Une évacuation horizontale se bouche régulièrement malgré une pente apparente. Que faut-il vérifier ?',a:['Pente réelle, contre-pentes, changements de direction, diamètre, ventilation et conditions d’usage','La pression du réseau EF','Le réglage du thermostat ECS'],ok:0},
{q:'Un ballon neuf délivre une eau chaude trouble lors des premiers soutirages. Quelle démarche adopter ?',a:['Suivre la procédure de rinçage et de mise en service du fabricant, puis contrôler la qualité de l’eau','Augmenter la température au maximum immédiatement','Déconnecter le groupe de sécurité'],ok:0},
{q:'Une nourrice est installée dans un placard inaccessible après pose du mobilier. Quel défaut de conception faut-il traiter ?',a:['L’absence d’accès suffisant pour manœuvre, maintenance et repérage des départs','La couleur des poignées','La longueur du flexible de douche'],ok:0},
{q:'Un réseau multicouche présente une ovalisation à l’entrée d’un raccord. Que faire ?',a:['Couper la partie déformée, calibrer et ébavurer selon le système puis refaire avec un raccord compatible','Forcer l’emboîtement avec davantage de lubrifiant','Serrer plus fort la bague du raccord'],ok:0},
{q:'Une chasse d’eau se remplit très lentement alors que les autres appareils fonctionnent normalement. Quelle recherche est logique ?',a:['Contrôler robinet d’arrêt, filtre, flexible et mécanisme de remplissage du WC','Remplacer le réducteur général de l’immeuble immédiatement','Augmenter la pression de toute la colonne'],ok:0},
{q:'Un siphon de douche glougloute quand le WC voisin est utilisé. Quelle hypothèse doit être vérifiée ?',a:['Une variation de pression dans l’évacuation liée à la ventilation ou à la configuration de la chute','Un défaut de température ECS','Un diamètre trop grand de l’alimentation EF'],ok:0},
{q:'Un réseau sanitaire doit traverser un joint de dilatation du bâtiment. Quelle précaution est indispensable ?',a:['Prévoir le dispositif de franchissement adapté au mouvement et validé par la conception','Bloquer rigidement le tube dans le joint','Réduire le diamètre du tube au passage'],ok:0},
{q:'Une fuite est détectée sur une canalisation encastrée mais le tracé exact est inconnu. Quelle méthode limite les dégâts ?',a:['Isoler les tronçons, exploiter plans et indices, puis localiser progressivement avant ouverture ciblée','Casser toute la cloison sur la longueur supposée','Augmenter la pression pour rendre la fuite visible'],ok:0},
{q:'Après désinfection d’un réseau ECS, quelle étape ne doit pas être oubliée avant remise en service ?',a:['Appliquer le protocole de rinçage, contrôler les paramètres requis et consigner les résultats','Mélanger directement l’eau de désinfection avec l’eau potable','Supprimer les points de prélèvement'],ok:0},
{q:'Un disconnecteur présente un écoulement permanent à son évacuation. Quelle attitude est correcte ?',a:['Identifier le type, vérifier les conditions et faire contrôler l’appareil selon sa procédure réglementaire','Boucher l’évacuation pour arrêter l’écoulement','Déposer les organes internes sans isoler le réseau'],ok:0},
{q:'Le compteur général tourne alors que tous les points de puisage sont fermés. Quel contrôle est prioritaire ?',a:['Confirmer l’absence de soutirage, isoler les branches successivement et rechercher une fuite ou un équipement qui remplit','Changer le compteur sans vérification','Fermer le bouclage chauffage'],ok:0},
{q:'Une colonne de chute transmet des bruits importants aux logements. Quel ensemble de facteurs examiner ?',a:['Fixations, désolidarisation acoustique, matériau, changements de direction et vitesse d’écoulement','La température du ballon ECS uniquement','Le diamètre des tubes de chauffage'],ok:0},
{q:'Un mitigeur thermostatique collectif ne stabilise pas la température malgré des alimentations correctes. Que contrôler ?',a:['Filtres, clapets, équilibrage des pressions, plage de fonctionnement et réglage constructeur','Le débit de la VMC cuisine','La pente de la chute EU'],ok:0},
{q:'Un essai d’étanchéité a été interrompu par une baisse de température ambiante. Comment interpréter le résultat ?',a:['Tenir compte des conditions d’essai et du protocole, stabiliser puis reprendre une mesure exploitable','Conclure automatiquement à une fuite','Ajouter de la pression jusqu’à compenser sans relevé'],ok:0},
{q:'Une canalisation cuivre traverse une paroi contenant des matériaux agressifs. Quel point de pose vérifier ?',a:['Protection du tube, fourreau et compatibilité des matériaux au droit de la traversée','La couleur du calorifuge uniquement','La position du thermostat de pièce'],ok:0},
{q:'Plusieurs logements ont une eau chaude tiède uniquement aux heures de pointe. Quelle analyse est la plus utile ?',a:['Comparer températures départ/retour, débit de bouclage et simultanéité des soutirages','Augmenter la pression EF','Remplacer les mousseurs sans relevés'],ok:0}
];
const HEATING_BANK=[
{q:'Une installation bi-tubes chauffe de façon inégale après remplacement de plusieurs radiateurs. Quelle méthode est la plus fiable ?',a:['Relever températures et débits, vérifier préréglages et équilibrer chaque émetteur','Ouvrir toutes les vannes au maximum définitivement','Augmenter la température chaudière sans mesure'],ok:0},
{q:'Le vase d’expansion est correctement dimensionné mais la pression varie fortement. Quel contrôle compléter ?',a:['Vérifier précharge à installation dépressurisée selon procédure, raccordement et état de la membrane','Augmenter la pression de remplissage à chaud','Bloquer la soupape'],ok:0},
{q:'Un plancher chauffant dépasse la température de départ prévue. Quelle sécurité de conception ou de régulation vérifier ?',a:['Limitation de température, régulation mélangeuse et sonde de départ','Le diamètre de la vidange sanitaire','Le réglage de la bouche VMC'],ok:0},
{q:'Un circulateur modulant fonctionne à vitesse élevée avec vannes thermostatiques qui ferment. Quel phénomène rechercher ?',a:['Pression différentielle excessive et stratégie de régulation ou bypass adaptée','Manque d’eau chaude sanitaire','Défaut de pente sur les évacuations'],ok:0},
{q:'Une chaudière se met en défaut après plusieurs minutes à forte demande. Quel ordre de diagnostic est pertinent ?',a:['Relever le code, vérifier les paramètres et débits autorisés, puis suivre la procédure constructeur','Réarmer plusieurs fois sans relever le défaut','Shunter le pressostat pour poursuivre'],ok:0},
{q:'Des boues noires réapparaissent peu après rinçage du chauffage. Que faut-il examiner ?',a:['Qualité du rinçage, corrosion, appoints d’eau, matériaux en présence et traitement adapté','La pression du réseau d’eau froide uniquement','Le diamètre de la VMC'],ok:0},
{q:'Un radiateur est chaud en haut et froid en bas malgré une purge correcte. Quelle piste est sérieuse ?',a:['Dépôts ou circulation insuffisante : contrôler delta T, débit, vanne et état interne','Présence d’air uniquement, à purger indéfiniment','Sonde extérieure mal placée obligatoirement'],ok:0},
{q:'La loi d’eau provoque des cycles courts par temps doux. Quel réglage faut-il analyser ?',a:['Pente, parallèle, hystérésis, puissance minimale et influence de la régulation','La pression du réseau sanitaire','Le débit d’extraction cuisine'],ok:0},
{q:'Un réseau chauffage est rempli avec une eau non conforme aux prescriptions du générateur. Quel risque existe ?',a:['Corrosion, dépôts ou détérioration des composants selon la qualité d’eau','Une augmentation garantie du rendement','Aucun risque si le circuit est fermé'],ok:0},
{q:'Une pompe à chaleur présente des dégivrages très fréquents. Quelle démarche convient ?',a:['Vérifier conditions extérieures, circulation d’air, échangeur, sondes et paramètres selon fabricant','Désactiver définitivement le dégivrage','Augmenter la température de départ au maximum'],ok:0},
{q:'Un ballon tampon est installé mais les cycles restent très courts. Que vérifier ?',a:['Volume utile, schéma hydraulique, débits primaire/secondaire et logique de commande','La section du conduit VMC','Le groupe de sécurité du lavabo'],ok:0},
{q:'Un plancher chauffant met plusieurs heures à réagir après abaissement nocturne. Comment régler intelligemment ?',a:['Tenir compte de l’inertie, réduire les abaissements excessifs et ajuster la régulation progressivement','Multiplier les arrêts courts chaque heure','Augmenter brutalement la température de départ'],ok:0},
{q:'La soupape chauffage goutte uniquement lors de la montée en température. Quelle cause vérifier en premier ?',a:['Vase d’expansion, pression de remplissage et volume de dilatation','Débit d’air de la VMC','Pente des évacuations EU'],ok:0},
{q:'Un échangeur à plaques présente un écart thermique qui se dégrade. Quelle vérification est pertinente ?',a:['Contrôler encrassement, débits, températures et qualité d’eau selon procédure','Supprimer les filtres amont','Augmenter la pression sanitaire'],ok:0},
{q:'Deux circuits de chauffage ont des besoins de température différents. Quelle architecture peut être nécessaire ?',a:['Des circuits hydrauliques adaptés avec régulation et mélange selon conception','Les raccorder sans réglage sur le même départ maximal','Fermer manuellement un circuit chaque matin'],ok:0},
{q:'Un radiateur siffle lorsque la tête thermostatique approche de la fermeture. Quelle piste examiner ?',a:['Pression différentielle, préréglage, sens de circulation et autorité de vanne','La pression du ballon ECS','La vitesse du ventilateur VMC uniquement'],ok:0},
{q:'Une installation est souvent réalimentée en eau. Pourquoi est-ce préoccupant ?',a:['Les appoints répétés peuvent apporter oxygène et minéraux : rechercher la cause de perte de pression','Cela améliore systématiquement la qualité d’eau','Cela remplace l’entretien annuel'],ok:0},
{q:'Une sonde extérieure indique une température incohérente. Quel effet peut-elle avoir ?',a:['Une loi d’eau inadaptée et une température de départ mal pilotée','Une variation de pression sanitaire','Un désamorçage du siphon'],ok:0},
{q:'Après équilibrage, certains émetteurs restent insuffisants uniquement lorsque tous fonctionnent. Quelle mesure aide ?',a:['Mesurer les débits simultanés et vérifier le dimensionnement du circulateur et des tronçons','Mesurer un seul radiateur à l’arrêt','Augmenter la consigne ambiante'],ok:0},
{q:'Une chaudière à condensation fonctionne avec un retour trop chaud. Quelle action peut améliorer les conditions ?',a:['Vérifier débit, équilibrage, loi d’eau et dimensionnement des émetteurs pour abaisser le retour si possible','Fermer le retour chaudière','Augmenter systématiquement la température de départ'],ok:0}
];
const VMC_BANK=[
{q:'Un réseau VMC collectif est conforme au caisson mais les mesures en logements sont faibles. Quelle recherche entreprendre ?',a:['Contrôler continuité, fuites, obstructions, pertes de charge et réglages jusqu’aux terminaux','Augmenter la vitesse du caisson sans contrôle','Remplacer toutes les bouches par des modèles plus grands'],ok:0},
{q:'Une gaine souple est fortement écrasée au-dessus d’un plafond. Quelle conséquence attendre ?',a:['Une hausse des pertes de charge et une baisse possible du débit avec bruit','Une augmentation garantie du débit','Aucun effet si le ventilateur tourne'],ok:0},
{q:'Un caisson collectif transmet ses vibrations à la structure. Quel montage vérifier ?',a:['Plots antivibratiles, châssis, manchettes souples et absence de pont rigide','Fixation rigide supplémentaire','Suppression de tous les supports'],ok:0},
{q:'Les débits sont corrects portes ouvertes mais chutent portes fermées. Quel élément manque peut-être ?',a:['Un passage de transfert d’air suffisant entre pièces selon la conception','Une nourrice sanitaire plus grande','Un vase d’expansion'],ok:0},
{q:'Une entrée d’air acoustique est posée mais le débit entrant est insuffisant. Que vérifier ?',a:['Référence, pose, obstruction, détalonnage et compatibilité avec le débit demandé','La pression du chauffage','Le diamètre du siphon'],ok:0},
{q:'Un réseau VMC traverse un volume non chauffé et présente de l’eau dans les points bas. Quelle correction étudier ?',a:['Isolation adaptée, continuité pare-vapeur, pente et traitement des condensats selon conception','Percer la gaine au hasard','Augmenter l’extraction sans analyser'],ok:0},
{q:'Après remplacement d’un ventilateur, le débit augmente mais le bruit devient excessif. Que faut-il contrôler ?',a:['Point de fonctionnement, réglage, pertes de charge, silencieux et transmission vibratoire','La pression EF','Le réglage du vase chauffage'],ok:0},
{q:'Une bouche hygroréglable reste ouverte en permanence dans une pièce sèche. Quelle vérification est adaptée ?',a:['Vérifier mécanisme, capteur, montage et conditions de fonctionnement du modèle','La bloquer fermée','La remplacer par une grille pleine'],ok:0},
{q:'Les mesures d’une bouche varient fortement selon la position de la porte du logement. Quelle cause possible examiner ?',a:['Équilibre des transferts d’air et dépression du logement','Un défaut de groupe de sécurité ECS','Un mauvais sertissage multicouche'],ok:0},
{q:'Un rejet de VMC est placé trop près d’une prise d’air neuf. Quel risque faut-il évaluer ?',a:['La réintroduction possible de l’air extrait et la conformité de l’implantation','Une hausse de pression du chauffage','Un désamorçage des siphons'],ok:0},
{q:'Un filtre de caisson double flux se colmate rapidement. Quelle analyse est utile ?',a:['Conditions d’environnement, classe et surface du filtre, étanchéité et fréquence d’entretien','Retirer définitivement le filtre','Réduire le diamètre des gaines'],ok:0},
{q:'Un ventilateur fonctionne mais le débit est nul après intervention électrique. Que vérifier sans prendre de risque ?',a:['Consignation si nécessaire, raccordement, sens de rotation et sécurités selon notice','Déposer les protections moteur en fonctionnement','Court-circuiter les sécurités'],ok:0},
{q:'Un clapet coupe-feu a été posé sans accès de maintenance. Quel problème cela crée-t-il ?',a:['L’impossibilité de contrôler et maintenir l’équipement conformément aux exigences','Une amélioration acoustique garantie','Une hausse de débit d’extraction'],ok:0},
{q:'Un réseau présente un sifflement localisé à un registre. Quelle démarche est logique ?',a:['Mesurer pression et débit, vérifier dimensionnement et position de réglage, puis équilibrer','Ouvrir toutes les bouches','Boucher le registre'],ok:0},
{q:'Après nettoyage des conduits, le débit global augmente mais certains logements sont surventilés. Que faire ?',a:['Reprendre l’équilibrage terminal par terminal et consigner les mesures','Réduire arbitrairement la vitesse du caisson','Fermer les entrées d’air des logements concernés'],ok:0},
{q:'Un conduit galva est raccordé avec une fuite d’air au joint. Quelle conséquence et correction ?',a:['Perte de débit utile et déséquilibre : reprendre l’assemblage et l’étanchéité selon le système','Aucun impact sur les branches éloignées','Augmenter la vitesse du ventilateur sans réparer'],ok:0},
{q:'Une VMC double flux présente un rendement de récupération dégradé. Quels points contrôler ?',a:['Filtres, échangeur, bypass, étanchéité, débits équilibrés et évacuation des condensats','Le réducteur de pression sanitaire','La température du radiateur'],ok:0},
{q:'Des odeurs provenant d’un local technique sont aspirées dans le réseau. Quel point vérifier ?',a:['Étanchéité des prises et conduits, implantation des prises d’air et séparation des flux','La couleur des gaines','La pression du réseau chauffage'],ok:0},
{q:'Le débit mesuré à une bouche est instable pendant la journée. Quelle démarche permet de conclure ?',a:['Répéter les mesures dans des conditions définies et vérifier régulation, vent et autres extractions','Retenir la valeur la plus élevée','Modifier le diamètre sans relevé'],ok:0},
{q:'Un réseau VMC collectif a été modifié sans mise à jour des plans. Que doit faire le responsable ?',a:['Relever les modifications réelles, vérifier leur conformité et actualiser les plans de récolement','Conserver les plans initiaux comme s’ils étaient exacts','Supprimer les repères des conduits'],ok:0}
];
// Variantes de cas : 20 problèmes techniques distincts par métier, croisés avec 25 conditions de chantier.
const CASE_CONDITIONS=[
 'lors d’un essai avant fermeture des cloisons',
 'après une intervention de maintenance',
 'sur le dernier étage d’un immeuble collectif',
 'au sous-sol, à proximité du local technique',
 'pendant un pic de consommation simultanée',
 'après une modification du réseau existant',
 'avec un accès limité aux organes de réglage',
 'alors que le client demande une remise en service rapide',
 'après un premier contrôle contradictoire',
 'avec des plans qui ne reflètent pas toutes les modifications',
 'dans une zone occupée qui ne peut pas être coupée longtemps',
 'après le remplacement d’un équipement',
 'avec plusieurs anomalies constatées le même jour',
 'avant la réception d’une tranche de logements',
 'lorsque l’installation fonctionne à charge partielle',
 'après une période d’arrêt prolongée',
 'avec une équipe qui n’a pas réalisé la pose initiale',
 'alors que les mesures varient selon les heures',
 'dans une gaine technique difficile d’accès',
 'après un dégât des eaux signalé par le client',
 'lors d’une mise en service avec plusieurs entreprises présentes',
 'après livraison d’un matériel de référence différente',
 'alors que les essais précédents n’ont pas été consignés',
 'avec une contrainte de bruit dans les logements voisins',
 'avant le passage du bureau de contrôle'
];
const TRAP_PREFIXES=[
 'Question piège : ne confonds pas le symptôme avec sa cause.',
 'Attention au piège : une mesure à l’arrêt ne suffit pas toujours.',
 'Cas expert : plusieurs causes sont possibles, mais une vérification doit venir en premier.',
 'Attention : ne neutralise jamais un organe de sécurité pour gagner du temps.',
 'Question piège : choisis une action vérifiable et traçable, pas une supposition.'
];
const expandExpertBank=(base,label)=>base.flatMap((item,index)=>CASE_CONDITIONS.map((condition,variant)=>{
 const q=(variant%5===0?TRAP_PREFIXES[(index+variant)%TRAP_PREFIXES.length]+' ':'')+label+' — '+item.q+' Contexte : '+condition+'. Quelle démarche retiens-tu ?';
 return {q,a:[...item.a],ok:item.ok};
}));
const SANITARY_500=expandExpertBank(SANITARY_BANK,'Sanitaire');
const HEATING_500=expandExpertBank(HEATING_BANK,'Chauffage');
const VMC_500=expandExpertBank(VMC_BANK,'VMC');
const MANAGEMENT_500=MANAGEMENT_QUESTIONS.filter((_,index)=>index%4===0);
const DIAGNOSTIC_500=expandExpertBank([...QUESTIONS,...BATH,...Object.values(ADVANCED).flat()].slice(0,20),'Diagnostic plomberie');
const QUIZ_500=[...SANITARY_500.slice(0,170),...HEATING_500.slice(0,165),...VMC_500.slice(0,165)];
const CALC_BANK=Array.from({length:1000},(_,i)=>{const n=i+1,flow=((n*7)%97+3),minutes=((n*11)%53+5),total=flow*minutes;return {q:'Exercice de débit n°'+n+' : un débit de '+flow+' L/min est maintenu pendant '+minutes+' minutes. Quel volume est écoulé ?',a:[total+' litres',(total+flow)+' litres',Math.max(1,total-flow)+' litres'],ok:0};});
const MANAGEMENT_BANK=MANAGEMENT_500;
const MIXED_BANK=QUIZ_500;
const shuffle=a=>{const x=[...a];for(let i=x.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[x[i],x[j]]=[x[j],x[i]];}return x;};
const ALL_QUESTIONS=[...QUESTIONS,...BATH,...Object.values(ADVANCED).flat(),...SANITARY_BANK,...HEATING_BANK,...VMC_BANK,...MANAGEMENT_BANK,...CALC_BANK];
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
 function playQuestions(questions,id){const count=(ADVANCED[id]||id==='pipes')?7:5;const pool=id==='pipes'?MANAGEMENT_500:id==='heating'?HEATING_500:id==='vmc_expert'?VMC_500:id==='flow_calc'?CALC_BANK:['diagnostic','bathroom'].includes(id)?DIAGNOSTIC_500:id==='quiz'?MIXED_BANK:id==='site_master'?MANAGEMENT_500:id==='quiz'?MIXED_BANK:ALL_QUESTIONS;let seen=readSeen(id,profile?.id);let available=pool.filter(q=>!seen.includes(questionKey(q)));if(available.length<count){seen=[];available=pool.slice();}const picked=shuffle(available).slice(0,count);writeSeen(id,[...seen,...picked.map(questionKey)],profile?.id);gameState={questions:picked,index:0,score:0,correct:0,wrong:0,answerOffset:Math.floor(Math.random()*3)};drawQuestion();}
 function advanceQuestion(){if(!gameState)return;gameState.index++;if(gameState.index>=gameState.questions.length){save(currentGame,gameState.score);return;}drawQuestion();}
 function startQuestionClock(){let remaining=30;const time=$('[data-question-time]'),bar=$('[data-question-bar]');const paint=()=>{if(time)time.textContent=remaining+' s';if(bar)bar.style.width=(remaining/30*100)+'%';};paint();questionTimer=setInterval(()=>{remaining--;paint();if(remaining<=0){clearQuestionClocks();questionLocked=true;stage.querySelectorAll('[data-answer]').forEach(x=>x.disabled=true);const note=stage.querySelector('[data-question-message]');if(note)note.textContent='Temps écoulé ! 0 point pour cette question.';advanceTimeout=setTimeout(()=>{advanceTimeout=null;advanceQuestion();},850);}},1000);}
 function drawQuestion(){clearQuestionClocks();questionLocked=false;const raw=gameState.questions[gameState.index];const correctAnswer=raw.a[raw.ok];const distractors=shuffle(raw.a.filter((_,index)=>index!==raw.ok));const correctSlot=(gameState.index+gameState.answerOffset)%raw.a.length;const choices=[...distractors];choices.splice(correctSlot,0,correctAnswer);const q={...raw,a:choices,ok:correctSlot};gameState.currentQuestion=q;const id=currentGame;const titles={pipes:'🏗️ Gestionnaire de chantier expert',diagnostic:'🕵️ Diagnostic de panne expert',heating:'🔥 Défi chauffage',vmc_expert:'🌬️ Expert VMC',flow_calc:'📐 Calculs de débit',site_master:'🏗️ Chef de chantier'};const total=gameState.questions.length;stageMsg('<h4>'+(titles[id]||(id==='quiz'?'🧰 Quiz plomberie':'🚿 Répare la salle de bain'))+'</h4><p class="as-game-hint">Question '+(gameState.index+1)+'/'+total+'</p><div class="as-question-clock"><div><strong data-question-time>30 s</strong><span> pour répondre</span></div><div class="as-question-track"><i data-question-bar></i></div></div><h4>'+q.q+'</h4><div class="as-answer-list">'+q.a.map((a,i)=>'<button type="button" data-answer="'+i+'">'+safe(a)+'</button>').join('')+'</div><p class="as-game-hint">Score : '+gameState.score+' points · Bonnes réponses : '+gameState.correct+' · Erreurs : '+gameState.wrong+'</p><p class="as-question-message" data-question-message aria-live="polite"></p><button type="button" class="secondary" data-game-back>Quitter</button>');startQuestionClock();}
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