// ============================================
// DONNÉES DES PROJETS
// ============================================
// Pour ajouter un nouveau projet :
// 1. Ajoutez vos médias dans /public/images/ et /public/videos/
// 2. Copiez un objet projet existant
// 3. Modifiez les informations
// 4. Sauvegardez le fichier

export const projects = [
  {
    "id": 1,
    "slug": "un-homme-qui-dort",
    "pageTransition": "paupieres",
    "title": "Un Homme qui dort - Affiche revisitée",
    "shortTitle": "Un Homme Qui Dort",
    "category": "Affiches",
    "type": "Personnel",
    "year": "2025",
    "context": "Projet personnel - Réinterprétation d'affiche de film",
    "period": "Janvier 2025",
    "duration": "1 semaines",
    "description": "J'ai voulu revisiter l'affiche du film 'Un Homme qui dort' (1974), un classique qui m'a marqué par son atmosphère si particulière. J'ai gardé la typographie originale que j'adore, mais j'ai complètement repensé l'image sur Photoshop : des gros plans texturés et granuleux qui, pour moi, traduisent mieux l'ennui et l'introspection que le vide habituel. Une façon de raconter l'isolement par la matière.",
    "thumbnail": "/images/projects/thumbs/lhommequidort.webp",
    "youtubeId": "LUMifnAPafc",
    "gallery": [
      {
        "src": "/images/projects/lhommequidort.webp",
        "description": "Affiche revisitée du film 'Un Homme qui dort' (1974)."
      },
      {
        "src": "/images/projects/uhqdmockup.webp",
        "description": "Mockup de présentation de l'affiche revisitée 'Un Homme qui dort'."
      }
    ],
    "tags": [
      "Photoshop"
    ],
    "competences": [
      "Conception d'affiche",
      "Retouche photo",
      "Direction artistique",
      "Composition visuelle"
    ],
    "outils": [
      "Adobe Photoshop"
    ]
  },
  {
    "id": 3,
    "slug": "poster-sade-diamond-life",
    "pageTransition": "velours",
    "title": "Poster Tribute : Sade  Diamond Life",
    "shortTitle": "Sade Diamond Life",
    "category": "Affiches",
    "type": "Personnel",
    "year": "2025",
    "context": "Projet personnel - Hommage graphique",
    "period": "Décembre 2024",
    "duration": "1 semaine",
    "description": "Diamond Life de Sade (1984), c'est un album que j'apprécie. J'ai voulu lui rendre hommage à travers un poster réalisé sur Photoshop qui capture cette élégance soul/jazz si particulière, avec un traitement rétro et des tons sépia qui évoquent le vinyle et la nostalgie.",
    "thumbnail": "/images/projects/thumbs/sademockup.webp",
    "gallery": [
      {
        "src": "/images/projects/sade.webp",
        "description": "Poster Tribute original de l'album Diamond Life de Sade."
      },
      {
        "src": "/images/projects/sademockup.webp",
        "description": "Mockup de présentation du poster tribute Sade  Diamond Life."
      }
    ],
    "tags": [
      "Photoshop"
    ],
    "competences": [
      "Design d'affiche",
      "Traitement rétro",
      "Typographie",
      "Composition visuelle"
    ],
    "outils": [
      "Adobe Photoshop"
    ]
  },
  {
    "id": 4,
    "slug": "ux-design-app-veco",
    "pageTransition": "appli",
    "title": "UX Design : Application Veco",
    "shortTitle": "App Veco",
    "category": "UI/UX Design",
    "type": "Universitaire",
    "year": "2025",
    "context": "Projet SAE BUT2 - Conception d'application mobile",
    "period": "Octobre - Novembre 2025",
    "duration": "6 semaines",
    "description": "Projet en équipe  Mon rôle : conception visuelle sur Figma de Veco, application de location de véhicules électriques entre particuliers. Traduction des valeurs de mobilité douce et d'écologie en interface intuitive. Palette verte et naturelle pour ancrer l'univers éco-responsable. Les maquettes couvrent le parcours complet (géolocalisation, réservation, profil utilisateur) avec un design pensé pour rassurer et simplifier la prise en main.",
    "thumbnail": "/images/projects/veco/thumbnail.webp",
    "competences": [
      "Conception d'interfaces mobiles",
      "UX Design",
      "UI Design",
      "Branding",
      "Design System",
      "Travail en équipe",
      "Communication"
    ],
    "outils": [
      "Figma"
    ],
    "gallery": [
      {
        "src": "/images/projects/veco/thumbnail.webp",
        "description": "Présentation de l'application Veco : Vue d'ensemble de l'identité visuelle et du design system de l'application de mobilité électrique."
      },
      {
        "src": "/images/projects/veco/1.webp",
        "description": "Écran d'accueil et d'inscription : Interface de connexion et d'inscription épurée, mettant en avant l'identité visuelle de l'application dès l'ouverture."
      },
      {
        "src": "/images/projects/veco/2.webp",
        "description": "Géolocalisation des véhicules : Vue principale de la carte interactive affichant en temps réel tous les véhicules disponibles autour de la position de l'utilisateur."
      },
      {
        "src": "/images/projects/veco/3.webp",
        "description": "Sélection du véhicule et devis : Fiche détaillée du véhicule sélectionné, présentant ses caractéristiques (modèle, autonomie) ainsi qu'une estimation claire du prix de la course."
      },
      {
        "src": "/images/projects/veco/4.webp",
        "description": "Guidage vers le point de prise en charge : Navigation GPS intégrée guidant l'utilisateur (itinéraire piéton) pour rejoindre l'emplacement exact où son véhicule est garé."
      },
      {
        "src": "/images/projects/veco/5.webp",
        "description": "Filtrage par catégorie \"Vélo-Taxi\" : Activation du mode spécifique \"Vélo-Taxi\" via le sélecteur, filtrant la carte pour n'afficher que les vélos-taxis disponibles à proximité immédiate."
      },
      {
        "src": "/images/projects/veco/6.webp",
        "description": "Saisie de la destination : Interface de recherche intuitive permettant à l'utilisateur de choisir son point d'arrivée ou de sélectionner une destination favorite."
      },
      {
        "src": "/images/projects/veco/7.webp",
        "description": "Validation et Paiement : Écran récapitulatif de la course avec sélection du moyen de paiement sécurisé avant la validation finale."
      },
      {
        "src": "/images/projects/veco/8.webp",
        "description": "Centre d'aide et support : Accès rapide au service client et à la FAQ via le bouton d'aide, pour assister l'utilisateur en cas de problème."
      },
      {
        "src": "/images/projects/veco/9.webp",
        "description": "Profil et Paramètres : Menu de configuration permettant de gérer le compte utilisateur, les préférences de notification et l'historique des trajets."
      }
    ],
    "tags": [
      "Figma",
      "UI Design"
    ]
  },
  {
    "id": 5,
    "slug": "branding-agence-immobiliere",
    "pageTransition": "plan",
    "title": "UI Design & Branding : Agence Immobilière",
    "shortTitle": "Agence Immobilière",
    "category": "UI/UX Design",
    "type": "Universitaire",
    "year": "2025",
    "context": "Projet universitaire - BUT MMI 2ème année",
    "role": "UX Designer & SEO",
    "period": "Septembre - Novembre 2025",
    "duration": "6 semaines",
    "team": {
      "name": "Edem Hamrouni",
      "url": "https://www.edemh.com/"
    },
    "description": "Projet en équipe  Mon rôle : conception de l'identité visuelle et des maquettes sur Figma. Ce projet avait une contrainte intéressante : penser le design pour le SEO dès le départ. Pas juste faire joli, mais créer une structure qui plaise aussi aux moteurs de recherche. J'ai conçu toute l'identité visuelle  logo, Design System  en veillant à ce que tout reste léger et performant. Les maquettes jouent sur la hiérarchie visuelle pour guider naturellement l'utilisateur tout en facilitant l'indexation.",
    "thumbnail": "/images/projects/armorimmo.webp",
    "figmaEmbed": "https://embed.figma.com/proto/IySCrSMWMDsUfz9bO51rrz/Site-Immo-Referencement?page-id=6%3A32&node-id=16-2&viewport=154%2C281%2C0.18&scaling=scale-down&content-scaling=fixed&starting-point-node-id=16%3A2&embed-host=share",
    "gallery": [
      {
        "src": "/images/projects/armorimmo.webp",
        "description": "Identité visuelle et Design System de l'agence immobilière Armor Immo."
      },
      {
        "src": "/images/projects/armorimmomockup1.webp",
        "description": "Mockup de présentation de la page d'accueil du site Armor Immo."
      },
      {
        "src": "/images/projects/armorimmomockup2.webp",
        "description": "Mockup de présentation de la page des lots immobiliers."
      }
    ],
    "tags": [
      "Figma",
      "UI Design",
      "Branding",
      "SEO"
    ],
    "competences": [
      "Conception web",
      "UI/UX Design",
      "Branding",
      "SEO",
      "Design System",
      "Architecture de l'information",
      "Travail en équipe",
      "Esprit d'équipe"
    ],
    "outils": [
      "Figma"
    ]
  },
  {
    "id": 6,
    "slug": "statue-liberte-ascii",
    "pageTransition": "ascii",
    "title": "Statue de la Liberté  De la photo à l'ASCII",
    "shortTitle": "Statue ASCII",
    "category": "Photographie",
    "type": "Personnel",
    "year": "2025",
    "context": "Projet personnel - Expérimentation graphique",
    "period": "Août 2025",
    "duration": "3 jours",
    "description": "Lors de mon voyage à New York, j'ai pris cette photo de la Statue de la Liberté depuis Liberty Island. De retour, j'ai eu envie d'expérimenter sur Photoshop : transformer l'image en caractères ASCII uniquement.",
    "thumbnail": "/images/projects/thumbs/libertemockup.webp",
    "gallery": [
      {
        "src": "/images/projects/Liberté.webp",
        "description": "Statue de la Liberté en art ASCII : Version finale de l'expérimentation graphique transformant la photographie iconique en composition typographique pure."
      },
      {
        "src": "/images/projects/libertemockup.webp",
        "description": "Mockup de présentation du projet Statue de la Liberté en ASCII."
      }
    ],
    "tags": [
      "Photoshop",
      "Photographie"
    ],
    "competences": [
      "Retouche photo",
      "Art ASCII",
      "Expérimentation visuelle",
      "Traitement numérique"
    ],
    "outils": [
      "Adobe Photoshop"
    ]
  },
  {
    "id": 7,
    "slug": "identite-visuelle-a-coeur-ouvert",
    "pageTransition": "battement",
    "title": "À Cœur Ouvert, Identité visuelle d'une ONG",
    "shortTitle": "À Cœur Ouvert",
    "category": "Branding",
    "type": "Universitaire",
    "year": "2025",
    "context": "Projet SAE BUT2 - Création d'identité visuelle",
    "period": "Novembre - Décembre 2025",
    "duration": "8 semaines",
    "description": "À Cœur Ouvert est une ONG fictive de lutte contre les violences conjugales. J'ai créé toute l'identité visuelle sur Illustrator : le logo, la charte graphique, et j'ai aussi rédigé un article portrait sur InDesign donnant la parole à une victime. Le nom évoque un espace de parole sans jugement. Mon défi : trouver le bon équilibre entre une image rassurante et professionnelle, qui inspire confiance et bienveillance. L'ONG se veut inclusive  accueil universel, écoute 24h/24  et l'identité devait refléter ça.",
    "thumbnail": "/images/projects/ACoeurOuvert.svg",
    "role": "Identité visuelle, Logo & Charte graphique",
    "thumbnailMaxHeight": "350px",
    "thumbnailMaxWidth": "400px",
    "pdfFile": "/images/projects/portrait1.pdf",
    "tags": [
      "Branding",
      "Illustrator",
      "InDesign"
    ],
    "competences": [
      "Création d'identité visuelle",
      "Design graphique",
      "Charte graphique",
      "Rédaction de contenu"
    ],
    "outils": [
      "Adobe Illustrator",
      "Adobe InDesign"
    ]
  },
  {
    "id": 8,
    "slug": "affiche-gummo",
    "pageTransition": "pellicule",
    "title": "Gummo  Affiche de film",
    "shortTitle": "Gummo",
    "category": "Affiches",
    "type": "Personnel",
    "year": "2026",
    "context": "Projet personnel - Création d'affiche de film",
    "period": "Janvier 2026",
    "duration": "2 jours",
    "description": "Gummo (1997) d'Harmony Korine, c'est un film qui ne laisse pas indifférent. Expérimental, dérangeant, mais aussi étrangement poétique. J'ai voulu créer une affiche sur Photoshop et Illustrator qui capture cette ambiance si particulière : l'imagerie trash et nostalgique, les couleurs désaturées des années 90, cette atmosphère désenchantée. La typo s'inspire de l'esthétique lo-fi et underground du cinéma indépendant américain de cette époque.",
    "thumbnail": "/images/projects/thumbs/gummomockup.webp",
    "youtubeId": "hYalnCwEd5c",
    "gallery": [
      {
        "src": "/images/projects/Gummo.webp",
        "description": "Affiche originale du film Gummo (1997)."
      },
      {
        "src": "/images/projects/gummomockup.webp",
        "description": "Mockup de présentation de l'affiche du film Gummo."
      }
    ],
    "tags": [
      "Photoshop",
      "Illustrator"
    ],
    "competences": [
      "Conception d'affiche",
      "Direction artistique",
      "Composition visuelle",
      "Typographie"
    ],
    "outils": [
      "Adobe Photoshop",
      "Adobe Illustrator"
    ]
  },
  {
    "id": 11,
    "slug": "batman-dark-knight-jimdo",
    "pageTransition": "batsignal",
    "title": "Batman : The Dark Knight  Site web Jimdo",
    "shortTitle": "The Dark Knight",
    "category": "Développement web",
    "type": "Universitaire",
    "year": "2025",
    "context": "Projet universitaire - BUT MMI 1ère année",
    "period": "2024 - 2025",
    "description": "Création d'un site web sur Jimdo dédié à l'univers de Batman : The Dark Knight. Le site explore l'œuvre et ses projets transversaux  films, séries, jeux vidéo, parcs d'attractions, vêtements, goodies  pour montrer comment une franchise se décline sur différents supports et médias. Réalisation d'un GIF animé intégré en page d'accueil.",
    "thumbnail": "/images/projects/batman-dark-knight.webp",
    "gallery": [
      {
        "src": "/images/projects/batman-dark-knight.webp",
        "description": "Page d'accueil du site Batman : The Dark Knight sur Jimdo."
      }
    ],
    "externalUrl": "https://batmandarknnight.jimdofree.com/",
    "tags": [
      "Jimdo",
      "Web",
      "Rédaction",
      "GIF"
    ],
    "competences": [
      "Création de site web",
      "Rédaction de contenu",
      "Architecture de l'information",
      "Analyse transmédiatique",
      "Veille culturelle",
      "Création de GIF animé"
    ],
    "outils": [
      "Jimdo"
    ]
  },
  {
    "id": 9,
    "slug": "reseau-alumni-iut-bobigny",
    "pageTransition": "reseau",
    "title": "Réseau Alumni  IUT de Bobigny",
    "shortTitle": "Alumni Bobigny",
    "category": "UI/UX Design",
    "type": "Universitaire",
    "year": "2026",
    "context": "Projet SAE  Conception d'une plateforme réseau alumni",
    "period": "Septembre - Décembre 2025",
    "duration": "En cours",
    "description": "Un réseau alumni, c'est bien plus qu'un annuaire : c'est un outil stratégique qui engage une communauté sur le long terme. L'enjeu était de concevoir une plateforme capable de connecter anciens diplômés, entreprises et personnels de l'IUT de Bobigny, tout en restant intuitive et cohérente avec l'image d'un établissement public.",
    "thumbnail": "/images/projects/Alumni.webp",
    "thumbnailMaxHeight": "500px",
    "thumbnailMaxWidth": "600px",
    "role": "Charte graphique & Logo",
    "tags": [
      "Figma",
      "UI Design",
      "UX Design",
      "CRM",
      "Illustrator",
      "Branding",
      "Charte graphique"
    ],
    "competences": [
      "Conception d'interfaces web",
      "UX Design",
      "UI Design",
      "Architecture de l'information",
      "Design System",
      "Responsive Design",
      "Analyse de cahier des charges",
      "Conception CRM",
      "Création de logo",
      "Charte graphique",
      "Identité visuelle",
      "Branding",
      "Direction artistique",
      "Travail en équipe"
    ],
    "outils": [
      "Figma",
      "Adobe Illustrator"
    ]
  },
  {
    "id": 14,
    "slug": "coffret-alicia-keys",
    "pageTransition": "piano",
    "heroImage": "/images/projects/display/alicia-officiel.webp",
    "title": "Coffret 20 Ans Alicia Keys",
    "shortTitle": "Alicia Keys",
    "category": "Branding",
    "type": "Universitaire",
    "layout": "double",
    "year": "2026",
    "context": "Projet SAE401 - IUT de Bobigny, Département MMI",
    "period": "2026",
    "duration": "2 mois",
    "description": "En trinôme, conception de l'identité visuelle complète d'un coffret anniversaire pour les 20 ans de scène d'Alicia Keys : recherche typographique, personnage illustré, pochettes CD, stickers, poster de concert et vinyle collector. Chaque élément s'inscrit dans une direction artistique unifiée, du packaging au grand format urbain.",
    "thumbnail": "/images/projects/officiel.webp",
    "backgroundVideo": { "youtubeId": "QmS_dY4XDCg", "opacity": 0.15 },
    "backgroundMusic": {
      "youtubeIds": ["Ju8Hr50Ckwk", "rywUS-ohqeE", "Urdlvw0SSEc", "J91ti_MpdHA"],
      "volume": 12
    },
    "tags": [
      "Branding",
      "Illustrator",
      "InDesign",
      "Photoshop",
      "Motion Design"
    ],
    "competences": [
      "Direction artistique",
      "Branding",
      "Conception d'affiche",
      "Mise en page (InDesign)",
      "Création d'identité visuelle",
      "Motion design",
      "Design de coffret",
      "Travail en équipe"
    ],
    "outils": [
      "Adobe Illustrator",
      "Adobe InDesign",
      "Adobe Photoshop",
      "Adobe Premiere Pro"
    ],
    "collaborators": [
      { "name": "Eva Poenou", "url": "https://eva-poenou.com/" },
      { "name": "Armeline Ndombasi Kibula", "url": "https://armelinenk.com/index.html" }
    ],
    "subProjects": [
      {
        "key": "typographie",
        "title": "Définir l'univers",
        "context": "Projet SAE401 - Recherche graphique & identité",
        "period": "2026",
        "duration": "2 mois",
        "description": "Tout commence par les mots. Renaissance, Feu, Prestige, Héritage : quatre axes qui orientent l'ensemble du projet. La planche explore trois directions typographiques (massive, calligraphique, épurée) avant de retenir une sans-serif luxe contemporaine, capable de porter vingt ans de carrière sans les écraser.",
        "tags": ["Illustrator"],
        "gallery": [
          { "src": "/images/projects/Titres.webp", "display": "/images/projects/display/alicia-titres.webp", "description": "" }
        ]
      },
      {
        "key": "personnage",
        "title": "Donner un visage au projet",
        "context": "Projet SAE401 - Recherche graphique & identité",
        "period": "2026",
        "duration": "2 mois",
        "description": "Une fois la direction posée, il fallait incarner l'artiste sans tomber dans le portrait. La planche retrace la construction du personnage : références flat design, géométrisation du visage, affinage des proportions, jusqu'à une palette restreinte (ocre, noir, marron, terracotta) qui deviendra la signature chromatique de tout le coffret.",
        "tags": ["Illustrator", "Photoshop"],
        "gallery": [
          { "src": "/images/projects/Personnage.webp", "display": "/images/projects/display/alicia-personnage.webp", "description": "" }
        ]
      },
      {
        "key": "scenographie",
        "title": "Penser l'espace scénique",
        "context": "Projet SAE401 - Recherche graphique & identité",
        "period": "2026",
        "duration": "2 mois",
        "description": "Le coffret ne se limite pas à un objet : il accompagne une tournée. La scénographie proposée place Alicia Keys au piano au centre d'une scène sobre, sol doré brillant, éclairage LED couleur or. L'espace devient extension naturelle de l'identité visuelle : luxe, chaleur, présence.",
        "tags": ["Illustrator", "Photoshop"],
        "gallery": [
          { "src": "/images/projects/Scénographie.webp", "display": "/images/projects/display/alicia-scenographie.webp", "description": "" }
        ]
      },
      {
        "key": "cover-essais",
        "title": "Recherche de cover",
        "context": "Projet SAE401 - Recherche graphique & identité",
        "period": "2026",
        "duration": "2 mois",
        "description": "Différents essais pour la cover dorée du coffret : variations de cadrage, de traitement photo et d'intégration du personnage illustré. Ces explorations permettent de tester la cohérence de la palette or avant de retenir la direction définitive.",
        "tags": ["Illustrator", "Photoshop"],
        "gallery": [
          { "src": "/images/projects/album.webp", "display": "/images/projects/display/alicia-album.webp", "description": "" }
        ]
      },
      {
        "key": "stickers",
        "title": "Les stickers collector",
        "context": "Projet SAE401 - Direction artistique & communication visuelle",
        "period": "2026",
        "duration": "2 mois",
        "description": "Le personnage illustré trouve sa première application concrète sur des stickers circulaires collector. Le lettrage arqué « 20TH ANNIVERSARY TOUR » ancre chaque pièce dans les codes du merchandising premium, des objets pensés pour être gardés.",
        "tags": ["Photoshop", "Illustrator", "InDesign"],
        "gallery": [
          { "src": "/images/projects/A4 - 3.webp", "display": "/images/projects/display/alicia-a4-3.webp", "description": "" }
        ]
      },
      {
        "key": "visuel-officiel",
        "title": "Le visuel officiel",
        "context": "Projet SAE401 - Direction artistique & communication visuelle",
        "period": "2026",
        "duration": "2 mois",
        "description": "Toutes les recherches convergent vers ce visuel : l'identité typographique, la palette, le personnage, l'ambiance dorée. La composition verticale est pensée pour fonctionner aussi bien sur le coffret physique que sur les supports de communication. C'est la pièce centrale du projet.",
        "tags": ["Photoshop", "Illustrator", "InDesign"],
        "gallery": [
          { "src": "/images/projects/officiel.webp", "display": "/images/projects/display/alicia-officiel.webp", "description": "" }
        ]
      },
      {
        "key": "affiche-concert",
        "title": "Poster de concert",
        "context": "Projet SAE401 - Direction artistique & communication visuelle",
        "period": "2026",
        "duration": "2 mois",
        "description": "Un poster simple et direct pour annoncer la tournée anniversaire, appliquant l'identité visuelle du coffret à un format d'affichage classique.",
        "tags": ["Photoshop", "Illustrator", "InDesign"],
        "gallery": [
          { "src": "/images/projects/Affiche.webp", "display": "/images/projects/display/alicia-affiche.webp", "description": "" }
        ]
      },
      {
        "key": "billboard",
        "title": "En grand format urbain",
        "context": "Projet SAE401 - Direction artistique & communication visuelle",
        "period": "2026",
        "duration": "2 mois",
        "description": "Dernier test de robustesse : l'affiche projetée sur un abribus en contexte réel. À cette échelle, chaque choix de composition et de contraste se révèle. Le visuel tient : la typographie reste lisible, l'image conserve sa densité, l'identité dorée s'impose dans l'espace urbain.",
        "tags": ["Photoshop", "Illustrator", "InDesign"],
        "gallery": [
          { "src": "/images/projects/01 Free Billboard Mockup At Bus Stop.webp", "display": "/images/projects/display/alicia-01-free-billboard-mockup-at-bus-stop.webp", "description": "" },
          { "src": "/images/projects/AliciaBus.webp", "display": "/images/projects/display/alicia-bus.webp", "description": "" }
        ]
      },
      {
        "key": "vinyle",
        "title": "La pièce maîtresse",
        "context": "Projet SAE401 - Direction artistique & communication visuelle",
        "period": "2026",
        "duration": "2 mois",
        "description": "Le vinyle collector clôt le coffret, et le projet. Objet de prestige par essence, il porte l'identité visuelle dans sa forme la plus aboutie. Le rond du disque répond aux stickers, la palette dorée rappelle chaque pièce produite. Une cohérence qui boucle vingt ans de musique en un seul objet.",
        "tags": ["Photoshop", "Illustrator", "InDesign"],
        "gallery": [
          { "src": "/images/projects/1-Vinyl Record Mockup.webp", "display": "/images/projects/display/alicia-1-vinyl-record-mockup.webp", "description": "" }
        ]
      }
    ]
  },
  {
    "id": 15,
    "slug": "grand-prix-monaco",
    "pageTransition": "depart",
    "title": "Grand Prix de Monaco",
    "shortTitle": "Grand Prix Monaco",
    "category": "Affiches",
    "type": "Personnel",
    "year": "2026",
    "context": "Projet personnel  Affiche Save the Date",
    "period": "Mars 2026",
    "duration": "2 jours",
    "description": "Affiche Save the Date pour la 83e édition du Grand Prix de Monaco, du 4 au 7 juin 2026. Le rouge domine  couleur de la vitesse et de la Principauté  avec un fond texturé de losanges qui reprend le fuselé d'argent et de gueules des armoiries Grimaldi. Le blason de Monaco ancre l'identité institutionnelle.",
    "thumbnail": "/images/projects/thumbs/monaco-savethedate.webp",
    "tags": [
      "Photoshop",
      "Illustrator"
    ],
    "competences": [
      "Conception d'affiche",
      "Direction artistique",
      "Typographie",
      "Composition visuelle"
    ],
    "outils": [
      "Adobe Photoshop",
      "Adobe Illustrator"
    ],
    "gallery": [
      {
        "src": "/images/projects/formule1.webp",
        "description": "Affiche Save the Date Grand Prix de Monaco."
      },
      {
        "src": "/images/projects/billboardformule.webp",
        "description": "Mockup billboard  Variante Grand Prix de Monaco."
      },
      {
        "src": "/images/projects/formule1OR.webp",
        "description": "Variante dorée  Affiche Save the Date Grand Prix de Monaco."
      },
      {
        "src": "/images/projects/billboardf1.webp",
        "description": "Mockup billboard  Affiche Save the Date Grand Prix de Monaco."
      }
    ]
  },
  {
    "id": 13,
    "slug": "affiche-kaka",
    "pageTransition": "rossoneri",
    "clubTheme": "milan",
    "title": "Affiche Ricardo Kaká",
    "shortTitle": "Ricardo Kaká",
    "category": "Affiches",
    "type": "Personnel",
    "year": "2026",
    "context": "Projet personnel - Affiche typographique autour de Ricardo Kaká",
    "period": "2026",
    "duration": "1 jour",
    "description": "Création d'une affiche graphique autour du footballeur Ricardo Kaká. Un travail typographique et chromographique où la composition visuelle et le traitement de l'image servent le sujet.",
    "thumbnail": "/images/projects/thumbs/kaka.webp",
    "tags": [
      "Photoshop"
    ],
    "competences": [
      "Conception d'affiche",
      "Typographie",
      "Direction artistique",
      "Composition visuelle"
    ],
    "outils": [
      "Adobe Photoshop"
    ],
    "gallery": [
      {
        "src": "/images/projects/rickakagra.webp",
        "description": "Affiche Ricardo Kaká  Version graphique et dégradé."
      },
      {
        "src": "/images/projects/kakabien.webp",
        "description": "Déclinaison couleurs  Version chromée."
      },
      {
        "src": "/images/projects/kakanb.webp",
        "description": "Déclinaison noir & blanc."
      },
      {
        "src": "/images/projects/kakaoui.webp",
        "description": "Déclinaison inversée  Version contrastée."
      }
    ]
  },
  {
    "id": 16,
    "slug": "affiche-balotelli",
    "clubTheme": "inter",
    "pageTransition": "glitch-balotelli",
    "isNew": true,
    "title": "Affiche Mario Balotelli",
    "shortTitle": "Mario Balotelli",
    "category": "Affiches",
    "type": "Personnel",
    "year": "2026",
    "context": "Projet personnel - Affiche sportive pour Nike et l'Inter Milan",
    "period": "2026",
    "duration": "1 jour",
    "description": "Création d'une affiche autour de Mario Balotelli pendant sa période à l'Inter Milan, pensée comme une campagne croisée Nike x Inter. Portrait en profil, dans les couleurs historiques du club.",
    "thumbnail": "/images/projects/thumbs/balotelli.webp",
    "tags": [
      "Photoshop"
    ],
    "competences": [
      "Conception d'affiche",
      "Retouche photo",
      "Direction artistique",
      "Composition visuelle"
    ],
    "outils": [
      "Adobe Photoshop"
    ],
    "gallery": [
      {
        "src": "/images/projects/Balotelli.webp",
        "description": "Affiche Mario Balotelli, campagne croisée Nike x Inter Milan."
      },
      {
        "src": "/images/projects/mockupbalo.webp",
        "description": "Mockup de présentation de l'affiche Mario Balotelli."
      },
      {
        "src": "/images/projects/BalotelliBW.webp",
        "description": "Déclinaison noir & blanc de l'affiche Mario Balotelli."
      }
    ]
  },
  {
    "id": 17,
    "slug": "iris",
    "pageTransition": "bulle",
    "isNew": true,
    "title": "Iris : sculpture de verre liquide",
    "shortTitle": "Iris",
    "category": "Audiovisuel",
    "type": "Personnel",
    "year": "2026",
    "context": "Projet personnel - Création générative et vidéo",
    "period": "Octobre 2026",
    "duration": "2 jours",
    "description": "Iris est une sculpture de verre liquide qui n'existe que dans un shader : des bulles qui fusionnent et se séparent, calculées en temps réel dans TouchDesigner et animées par la musique. Le projet se joue en deux temps : une version studio, puis Anomalie, où Iris apparaît dans un vrai paysage, filmée comme par un caméscope de 2003.",
    "thumbnail": "/images/projects/thumbs/iris-anomalie.webp",
    "video": "/videos/iris.mp4",
    "videoPoster": "/images/projects/iris/poster.webp",
    "videoAspect": "4 / 5",
    "videoControls": false,
    "videoInHero": true,
    "tags": [
      "TouchDesigner",
      "GLSL"
    ],
    "competences": [
      "Création générative",
      "Programmation de shaders",
      "Compositing vidéo",
      "Motion design",
      "Direction artistique",
      "Synchronisation son et image"
    ],
    "outils": [
      "TouchDesigner",
      "GLSL",
      "FFmpeg"
    ],
    "gallery": [
      {
        "src": "/images/projects/iris/impact.webp",
        "description": "Iris au retour des basses : les bulles gonflent, fusionnent et les reflets s'embrasent."
      },
      {
        "src": "/images/projects/iris/calme.webp",
        "description": "Iris pendant le passage calme : deux bulles en suspension, reliées par un fil de matière."
      },
      {
        "src": "/images/projects/iris/pulsation.webp",
        "description": "Iris en pleine pulsation, la surface irisée déformée par le rythme."
      }
    ]
  },
  {
    "id": 18,
    "slug": "portrait-ouzbek",
    "isNew": true,
    "title": "Portrait ouzbek : mosaïque de savoir-faire",
    "shortTitle": "Portrait ouzbek",
    "category": "Audiovisuel",
    "type": "Personnel",
    "year": "2026",
    "context": "Projet personnel - Création générative",
    "period": "Octobre 2026",
    "duration": "1 jour",
    "description": "Un portrait peint d'un homme ouzbek, recomposé en direct par une grille de tuiles. Chaque tuile emprunte un savoir-faire d'Asie centrale : ikat, suzani, girih, céramique de Samarcande et lettres de l'alphabet arabo-persan. Toutes les trois secondes, la mosaïque se remélange en une vague qui part du visage. Calculé dans un shader GLSL sous TouchDesigner.",
    "thumbnail": "/images/projects/thumbs/portrait-ouzbek.webp",
    "video": "/videos/portrait-ouzbek.mp4",
    "videoPoster": "/images/projects/portrait-ouzbek/poster.webp",
    "videoAspect": "720 / 1082",
    "videoControls": false,
    "videoInHero": true,
    "tags": [
      "TouchDesigner",
      "GLSL"
    ],
    "competences": [
      "Création générative",
      "Programmation de shaders",
      "Recherche de motifs",
      "Direction artistique",
      "Motion design"
    ],
    "outils": [
      "TouchDesigner",
      "GLSL",
      "Python",
      "FFmpeg"
    ],
    "process": {
      "compare": {
        "before": "/images/projects/portrait-ouzbek/original.webp",
        "after": "/images/projects/portrait-ouzbek/01_equilibre.webp",
        "label": {
          "fr": "Le tableau d'origine et sa version en tuiles",
          "en": "The original painting and its tiled version"
        }
      }
    },
    "gallery": [
      {
        "src": "/images/projects/portrait-ouzbek/01_equilibre.webp",
        "description": "Équilibre : la moitié des cases gardent la peinture, l'autre moitié devient motif."
      },
      {
        "src": "/images/projects/portrait-ouzbek/03_dense.webp",
        "description": "Dense : presque tout le personnage est recouvert de tuiles."
      },
      {
        "src": "/images/projects/portrait-ouzbek/06_mosaique_fine.webp",
        "description": "Mosaïque fine : dix colonnes au lieu de six, des tuiles plus petites."
      },
      {
        "src": "/images/projects/portrait-ouzbek/08_detoure.webp",
        "description": "Détouré : le personnage seul, sans le fond du tableau."
      }
    ]
  },
  {
    "id": 19,
    "slug": "inventaire-le-sommeil",
    "pageTransition": "amorce",
    "isNew": true,
    "title": "Inventaire & Le Sommeil",
    "shortTitle": "Inventaire & Le Sommeil",
    "listTitle": "Inventaire",
    "category": "Audiovisuel",
    "type": "Personnel",
    "layout": "double",
    "year": "2026",
    "context": "Projet personnel - Montage d'archives",
    "period": "Octobre 2026",
    "duration": "1 semaine",
    "description": "Deux courts films de montage construits uniquement à partir d'archives : chronophotographies, films muets, films scientifiques, gravures et photographies anciennes. Le découpage, l'étalonnage noir et blanc et la musique originale sont générés image par image dans un même patch TouchDesigner.",
    "thumbnail": "/images/projects/thumbs/inventaire.webp",
    "tags": [
      "TouchDesigner",
      "Python",
      "GLSL"
    ],
    "competences": [
      "Montage",
      "Recherche d'archives",
      "Étalonnage",
      "Création générative",
      "Composition musicale",
      "Synchronisation son et image"
    ],
    "outils": [
      "TouchDesigner",
      "Python",
      "GLSL",
      "FFmpeg"
    ],
    "subProjects": [
      {
        "key": "inventaire",
        "title": "Inventaire",
        "period": "Octobre 2026",
        "duration": "3 jours",
        "description": "Un catalogue du monde vu par les premières machines à image, en 25 secondes et 56 plans. Quatre actes, Mouvement, Corps, Vivant et Cosmos, reliés par des rimes visuelles : une silhouette de cheval répond à une autre, une radiographie à un geste. Muybridge, Marey, les Lumière, Méliès, les premiers rayons X de 1897, Haeckel et la Lune de 1865. Chaque image est montrée entière, sans recadrage.",
        "video": "/videos/inventaire.mp4",
        "videoPoster": "/images/projects/inventaire/poster.webp",
        "tags": [
          "TouchDesigner",
          "Python",
          "GLSL"
        ],
        "gallery": [
          {
            "src": "/images/projects/inventaire/corps.webp",
            "description": "Acte II, Corps : radiographies et premiers films aux rayons X."
          },
          {
            "src": "/images/projects/inventaire/vivant.webp",
            "description": "Acte III, Vivant : planches de Haeckel et de Hooke."
          },
          {
            "src": "/images/projects/inventaire/cosmos.webp",
            "description": "Acte IV, Cosmos : éclipse de 1900 et Lune de 1865."
          }
        ]
      },
      {
        "key": "le-sommeil",
        "title": "Le Sommeil",
        "period": "Octobre 2026",
        "duration": "3 jours",
        "description": "Ce que l'archive fait remonter quand on la regarde trop vite : 103 plans en 28 secondes, montés au rythme d'une publicité à partir de 105 sources. Nosferatu, Caligari, Jekyll et Hyde, mannequins des essais nucléaires de 1955, photographies spirites, gravures de Goya et de Doré. Aucune image n'apparaît plus de deux fois ; la musique place un impact sur chacune des coupes. Images du domaine public, sauf deux planches de Gautier d'Agoty (Wellcome Collection, CC BY 4.0).",
        "video": "/videos/le-sommeil.mp4",
        "videoPoster": "/images/projects/le-sommeil/poster.webp",
        "tags": [
          "TouchDesigner",
          "Python",
          "GLSL"
        ],
        "gallery": [
          {
            "src": "/images/projects/le-sommeil/apparitions.webp",
            "description": "Apparitions : photographies spirites et Œil-ballon d'Odilon Redon."
          },
          {
            "src": "/images/projects/le-sommeil/caligari.webp",
            "description": "Plan tenu sur le docteur Caligari (1920)."
          },
          {
            "src": "/images/projects/le-sommeil/ombres.webp",
            "description": "Les ombres de Caligari et de Nosferatu."
          }
        ]
      }
    ]
  },
  {
    "id": 23,
    "slug": "grille-mouvante",
    "pageTransition": "cloisons",
    "isNew": true,
    "title": "Grille mouvante : une composition générative à manipuler",
    "shortTitle": "Grille mouvante",
    "category": "Développement web",
    "type": "Personnel",
    "year": "2026",
    "context": "Projet personnel - Design génératif interactif",
    "period": "Novembre 2026",
    "duration": "2 jours",
    "description": "Une grille qui se coupe, fusionne et glisse sans arrêt, avec dans chaque case une des vingt-deux formes animées. Écrite en p5.js, elle se manipule directement sur cette page, et peut même danser sur ta musique.",
    "thumbnail": "/images/projects/thumbs/grille-mouvante.webp",
    "playground": "grille",
    "tags": [
      "p5.js",
      "JavaScript",
      "Design génératif"
    ],
    "competences": [
      "Design génératif",
      "Programmation créative",
      "Motion design",
      "Design d'interaction",
      "Développement web"
    ],
    "outils": [
      "p5.js",
      "JavaScript",
      "React"
    ],
    "gallery": [
      {
        "src": "/images/projects/grille-mouvante/tropical.webp",
        "description": "Palette Tropical : zigzags, rayures, damier, cibles et arcs-en-ciel."
      },
      {
        "src": "/images/projects/grille-mouvante/bauhaus.webp",
        "description": "Palette Bauhaus : arcs-en-ciel, quarts de cercle, damier et étoiles."
      },
      {
        "src": "/images/projects/grille-mouvante/nuit-chic.webp",
        "description": "Palette Nuit chic : la même grille, une autre ambiance."
      },
      {
        "src": "/images/projects/grille-mouvante/pop-portrait.webp",
        "description": "Palette Pop en format vertical : les formes se répètent en tuiles dans les cases allongées."
      },
      {
        "src": "/images/projects/grille-mouvante/trace-main.webp",
        "description": "Un changement de forme en cours : des cases réduites à leur contour, dessinées à la plume avant d'être recoloriées."
      }
    ]
  },
  {
    "id": 24,
    "slug": "tapis",
    "pageTransition": "tissage",
    "isNew": true,
    "title": "Tapis : sept compositions pixel en mouvement",
    "shortTitle": "Tapis",
    "category": "Audiovisuel",
    "type": "Personnel",
    "year": "2026",
    "context": "Projet personnel - Motion design génératif",
    "period": "Novembre 2026",
    "duration": "2 jours",
    "description": "Une série d'animations génératives en pixels, inspirées des tapis et de leurs motifs. Une même grille de cases carrées produit sept compositions : spirale, cercles, losanges, carrés, étoile, bandes et octogone. Des cadres avancent depuis le centre, des amas grossissent et se résorbent, et chaque case change de motif à son propre rythme, d'un coup et sans fondu. Le système a ensuite servi à dessiner une photo de profil et une bannière.",
    "thumbnail": "/images/projects/thumbs/tapis.webp",
    "video": "/videos/tapis-cercles.mp4",
    "videoPoster": "/images/projects/tapis/poster-cercles.webp",
    "videoAspect": "1 / 1",
    "videoMaxWidth": "720px",
    "videoInHero": true,
    "tags": [
      "TouchDesigner",
      "GLSL",
      "Python"
    ],
    "competences": [
      "Motion design",
      "Design génératif",
      "Programmation de shaders",
      "Identité visuelle",
      "Direction artistique"
    ],
    "outils": [
      "TouchDesigner",
      "GLSL",
      "Python",
      "FFmpeg"
    ],
    "gallery": [
      {
        "src": "/images/projects/tapis/cercles.webp",
        "description": "Cercles : les cadres avancent par anneaux depuis la croix centrale."
      },
      {
        "src": "/images/projects/tapis/carres.webp",
        "description": "Carrés : la même règle, avec des anneaux carrés."
      },
      {
        "src": "/images/projects/tapis/losanges.webp",
        "description": "Losanges : les anneaux suivent les diagonales de la grille."
      },
      {
        "src": "/images/projects/tapis/bandes.webp",
        "description": "Bandes : les cadres partent de l'axe horizontal, vers le haut et vers le bas."
      },
      {
        "src": "/images/projects/tapis/r-1.webp",
        "description": "Photo de profil : un R caché, dont les cases sont les seules à porter des rayures horizontales."
      },
      {
        "src": "/images/projects/tapis/banniere.webp",
        "description": "La bannière, en cases plus grosses."
      }
    ]
  }
];

// ============================================
// EXPÉRIENCES PROFESSIONNELLES
// ============================================
// Section réservée aux stages et alternances
// À remplir au fur et à mesure de vos expériences
export const experiencesPro = [
  // EXEMPLE - À décommenter et remplir après votre stage BUT2 :
  /*
  {
    id: "exp-1",
    title: "Stage BUT2 - [Nom de l'entreprise]",
    category: "Expériences Pro",
    year: "2026",
    period: "Avril - Juin 2026",
    duration: "12 semaines",
    company: "Nom de l'entreprise",
    location: "Ville, Pays",
    context: "Stage de 2ème année de BUT MMI",
    description: "Description de vos missions et réalisations pendant le stage. Soyez précis sur VOS contributions personnelles.",
    tags: ["Compétences utilisées"],
    thumbnail: "/images/projects/stage-thumbnail.jpg",
    // Optionnel :
    gallery: [],
    achievements: [
      "Réalisation 1",
      "Réalisation 2",
      "Réalisation 3"
    ]
  }
  */
];

// ============================================
// PROJETS EN COURS (WORK IN PROGRESS)
// ============================================
export const workInProgressProjects = [
  {
    id: "wip-1",
    title: "Refonte Portfolio Personnel",
    category: "Développement web",
    status: "En cours",
    progress: 75,
    estimatedCompletion: "Février 2025",
    description: "Amélioration continue du portfolio avec nouvelles fonctionnalités et optimisations.",
    thumbnail: "/images/projects/veco/thumbnail.webp" // Placeholder
  },
  {
    id: "wip-2",
    title: "Projet Motion Design",
    category: "Motion design",
    status: "En préparation",
    progress: 30,
    estimatedCompletion: "Mars 2025",
    description: "Création d'une animation motion design pour un projet personnel.",
    thumbnail: "/images/projects/sade.webp" // Placeholder
  }
];

// ============================================
// COMPÉTENCES PAR CATÉGORIES
// ============================================
export const skillCategories = [
  {
    category: "DESIGN GRAPHIQUE",
    skills: ["Photoshop", "Illustrator", "Figma", "InDesign", "Canva", "Lightroom", "Affinity"]
  },
  {
    category: "DÉVELOPPEMENT WEB",
    skills: ["HTML/CSS", "JavaScript", "React", "WordPress", "PHP"]
  },
  {
    category: "AUDIOVISUEL",
    skills: ["Premiere Pro", "DaVinci Resolve", "Blender"]
  },
  {
    category: "BUREAUTIQUE",
    skills: ["Excel", "Word", "PowerPoint"]
  }
];

// Export des skills en tableau plat pour compatibilité
export const skills = skillCategories.flatMap(cat => cat.skills);

// ============================================
// TEMPLATE POUR AJOUTER UN NOUVEAU PROJET
// ============================================
// Décommentez et modifiez ce template :
/*
{
  id: 5, // Incrémentez le numéro
  title: "Titre de votre projet",
  category: "Design graphique" | "Développement web" | "Motion design" | "Photographie",
  year: "2024",
  description: "Description courte et impactante de votre projet",
  video: "/videos/votre-video.mp4", // Placez la vidéo dans /public/videos/
  thumbnail: "/images/projects/votre-image.jpg" // Placez l'image dans /public/images/projects/
}
*/
