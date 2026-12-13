import base64, os, weasyprint

ASSETS = "/home/niang/Documents/Master-2/Dev_Web_Avancer/StageConnect/docs/pentest/captures_et_logo/"
OUT    = "/home/niang/Documents/Master-2/Dev_Web_Avancer/StageConnect/docs/SPEECH_OWASP_ZeroTrust.pdf"

def b64(path):
    ext = os.path.splitext(path)[1].lower().lstrip('.')
    mime = {'jpg':'image/jpeg','jpeg':'image/jpeg','png':'image/png'}.get(ext,'image/png')
    with open(path,'rb') as f:
        return f"data:{mime};base64,{base64.b64encode(f.read()).decode()}"

flag = b64(ASSETS + "flag_senegal.jpg")
logo = b64(ASSETS + "logo_uadb.jpg")

SLIDES = [
    {
        "num": "01 / 20",
        "titre": "OWASP Top 10 2025 & Zero Trust",
        "speech": """
Bonjour à tous. Nous allons vous présenter aujourd'hui les dix catégories de risques les plus critiques pour la sécurité des applications web selon l'OWASP Top 10 édition 2025, et voir comment le modèle Zero Trust vient compléter ces recommandations au niveau architectural.

Notre approche est volontairement pratique : pour chaque risque, nous partirons d'un exemple de code incorrect, nous expliquerons ce qui est dangereux, puis nous montrerons le correctif correspondant. Les références s'appuient sur l'OWASP Top 10:2025, l'OWASP ASVS, et le NIST SP 800-207 pour la partie Zero Trust.
        """
    },
    {
        "num": "02 / 20",
        "titre": "Plan de la présentation",
        "speech": """
La présentation est structurée en deux axes complémentaires. La première partie couvre le cadre général et l'analyse des dix catégories OWASP avec, pour chacune, les causes, les impacts et les corrections de code. La slide 15 fera la synthèse et établira une priorisation des remédiations.

La seconde partie aborde le modèle Zero Trust : ses fondements théoriques d'après le NIST SP 800-207, son architecture logique, puis la façon dont ses contrôles répondent concrètement aux risques OWASP. Nous terminerons par la correspondance entre les deux référentiels et les limites à connaître.
        """
    },
    {
        "num": "03 / 20",
        "titre": "Contexte, problématique et objectifs",
        "speech": """
Les applications web modernes exposent des surfaces d'attaque complexes : des APIs consommées par des clients variés, des flux multi-utilisateurs avec des règles métier élaborées, et des états d'objets que l'application doit contrôler à chaque étape. Dans ce contexte, trois problèmes reviennent systématiquement : une surface exposée trop large, une confiance implicite accordée aux requêtes, et des défauts de configuration récurrents.

Face à cela, nos objectifs sont au nombre de trois : couvrir les dix catégories OWASP avec causes, impacts et corrections ; illustrer chaque risque par une comparaison code incorrect versus code correct ; et articuler cette analyse avec les principes Zero Trust pour proposer une défense en profondeur cohérente.
        """
    },
    {
        "num": "04 / 20",
        "titre": "Couches applicatives et zones de risque",
        "speech": """
Toute application web repose sur trois couches. La couche présentation gère les entrées utilisateur, les jetons d'authentification et les en-têtes HTTP — c'est la première frontière d'exposition. La couche logique métier orchestre les droits d'accès, les transitions d'état et la gestion des exceptions. Enfin, la couche données regroupe le stockage, le chiffrement et la journalisation.

Chaque frontière entre ces couches représente une zone sensible qui exige un contrôle d'accès précis, une validation stricte des entrées, un chiffrement approprié et une traçabilité complète. Les dix catégories OWASP se répartissent directement sur ces trois couches — c'est ce découpage qui structure notre analyse.
        """
    },
    {
        "num": "05 / 20",
        "titre": "A01 – Broken Access Control",
        "speech": """
A01 est classé au niveau critique. Il couvre toutes les situations où un utilisateur peut effectuer une action ou accéder à une ressource qui devrait lui être interdite. Les formes les plus fréquentes sont l'IDOR — accès à l'objet d'un autre utilisateur par manipulation d'identifiant — l'élévation de privilège et le contournement des contrôles API.

La cause racine est quasi systématiquement la même : l'application récupère un identifiant fourni par le client sans vérifier que l'objet correspondant appartient bien à l'utilisateur courant. Le code incorrect l'illustre parfaitement : il charge un profil depuis un paramètre de requête sans aucun contrôle. La correction applique le principe de refus par défaut — on vérifie explicitement le droit sur l'objet avant de le retourner, et on s'appuie toujours sur l'identité de la session, jamais sur un paramètre client.
        """
    },
    {
        "num": "06 / 20",
        "titre": "A02 – Security Misconfiguration",
        "speech": """
A02, également de niveau critique, désigne toutes les configurations par défaut, incomplètes ou permissives qui créent une surface d'attaque évitable. Les cas les plus courants dans les projets réels sont : le mode debug laissé actif en production, les secrets codés en dur dans le code source, et un CORS configuré pour accepter toutes les origines.

Les conséquences sont directes : fuite de stack traces techniques, compromission de la clé de signature des sessions, et requêtes cross-origin non contrôlées. La correction repose sur trois principes : désactiver le debug dès la mise en production, externaliser tous les secrets dans des variables d'environnement non versionnées, et restreindre explicitement les origines CORS aux domaines légitimes.
        """
    },
    {
        "num": "07 / 20",
        "titre": "A03 – Software Supply Chain Failures",
        "speech": """
A03 couvre les risques liés aux composants tiers — bibliothèques, outils de build, images de base. Le problème fondamental est l'utilisation de versions flottantes ou non auditées, sans vérification d'intégrité. Cela signifie qu'une mise à jour automatique peut introduire du code malveillant ou une vulnérabilité CVE sans que l'équipe en soit informée.

La bonne pratique consiste à figer les versions exactes et à y associer des empreintes cryptographiques — comme montré dans le code correct. En parallèle, intégrer un outil d'analyse de composition logicielle — SCA — dans la pipeline de build permet de détecter automatiquement les CVE connues avant tout déploiement.
        """
    },
    {
        "num": "08 / 20",
        "titre": "A04 – Cryptographic Failures",
        "speech": """
A04 de niveau élevé regroupe toutes les situations où la cryptographie est absente, mal appliquée ou repose sur des primitives obsolètes. Les deux cas les plus fréquents sont la transmission de données sensibles en clair — faute de TLS — et le stockage de secrets ou de données personnelles sans hachage ou chiffrement fort.

La réponse technique est claire : utiliser exclusivement TLS moderne pour tout transport, appliquer un hachage adaptatif comme Argon2 ou PBKDF2 pour les mots de passe et les réponses de sécurité, et ne jamais stocker de secret en texte clair. Le code correct l'illustre avec hash_kdf, qui remplace un stockage en clair par un hachage résistant aux attaques par force brute.
        """
    },
    {
        "num": "09 / 20",
        "titre": "A05 – Injection",
        "speech": """
A05, de niveau critique, couvre les injections SQL, les commandes OS, les scripts et toute situation où des données non fiables sont interprétées comme des instructions par un interpréteur. La cause est toujours la même : une concaténation ou une interpolation directe de la valeur cliente dans la commande, sans séparation claire entre instructions et paramètres.

Les conséquences peuvent être dévastatrices : extraction complète de la base de données, modification ou suppression de données, et dans certains cas exécution de code sur le serveur. La correction est simple et efficace : utiliser des requêtes paramétrées ou l'ORM du framework, qui séparent structurellement les instructions des valeurs et rendent toute injection impossible.
        """
    },
    {
        "num": "10 / 20",
        "titre": "A06 – Insecure Design",
        "speech": """
A06 diffère des autres catégories : il ne s'agit pas d'un bug d'implémentation mais d'un défaut de conception. L'application peut être parfaitement codée mais rester vulnérable si ses règles métier n'ont pas intégré la sécurité dès l'origine — absence de quotas, de limites, de transitions d'état contrôlées, ou de modélisation des menaces.

L'exemple de code illustre un service de création d'offres sans aucun contrôle de quota : un attaquant peut créer des milliers d'entrées et paralyser la plateforme. La correction introduit une vérification préalable du quota avant toute création. Plus généralement, A06 appelle à intégrer le threat modeling dès la phase de conception, avant d'écrire la première ligne de code.
        """
    },
    {
        "num": "11 / 20",
        "titre": "A07 – Authentication Failures",
        "speech": """
A07 recouvre les défaillances de l'authentification et de la gestion de session : mots de passe faibles acceptés, absence de limitation de débit sur le formulaire de connexion, tokens de session à longue durée de vie, et pas de second facteur d'authentification. Ces failles permettent la compromission de compte par force brute ou par vol de session.

La remédiation combine plusieurs mesures complémentaires : imposer une politique de complexité des mots de passe, verrouiller temporairement le compte après N échecs consécutifs, émettre des tokens JWT à courte durée de vie avec mécanisme de révocation, et proposer le MFA. Le code correct illustre cette logique : il commence par limiter ou bloquer la requête avant même de vérifier les credentials.
        """
    },
    {
        "num": "12 / 20",
        "titre": "A08 – Software or Data Integrity Failures",
        "speech": """
A08 couvre les situations où l'application accepte des données ou des transitions sans en vérifier l'intégrité. Cela inclut les changements d'état non contrôlés — comme passer une candidature directement de « refusée » à « acceptée » — et l'acceptation de fichiers uploadés sans validation de leur contenu réel.

La correction repose sur deux mécanismes : d'une part, implémenter une machine d'états explicite qui valide chaque transition avant de l'appliquer ; d'autre part, vérifier le contenu réel des fichiers uploadés — via leur magic number et leur taille — plutôt que de se fier uniquement à l'extension ou au type MIME déclaré par le client, qui peut facilement être falsifié.
        """
    },
    {
        "num": "13 / 20",
        "titre": "A09 – Security Logging & Alerting Failures",
        "speech": """
A09 est souvent sous-estimé car il n'est pas directement exploitable, mais il est transversal à toutes les autres catégories. Sans journalisation structurée des événements de sécurité — connexions, accès aux données sensibles, changements d'état, actions administratives — les attaques passent inaperçues et toute enquête post-incident devient impossible.

Le code incorrect est éloquent : un gestionnaire d'échec d'authentification qui ne fait rien, ce qui rend invisible toute tentative de force brute. La correction structure les logs au format JSON avec l'événement, l'utilisateur, l'IP et l'horodatage, et déclenche une alerte si un pic d'activité anormale est détecté. Ces logs doivent être centralisés et protégés contre la modification.
        """
    },
    {
        "num": "14 / 20",
        "titre": "A10 – Mishandling of Exceptional Conditions",
        "speech": """
A10, dernier de la liste, traite de la gestion défaillante des erreurs. Lorsqu'une exception non interceptée atteint le client, elle peut révéler des stack traces, des chemins de fichiers, des versions de frameworks ou des détails de configuration qui deviennent autant de points d'entrée pour un attaquant.

La bonne pratique est simple à énoncer : intercepter toutes les exceptions à un niveau centralisé, journaliser les détails techniques côté serveur, et retourner au client un message générique neutre — « une erreur interne est survenue » — sans aucune information technique. Le code correct l'illustre : on trace l'erreur, on retourne une réponse 500 neutre, et rien de sensible ne fuite vers l'extérieur.
        """
    },
    {
        "num": "15 / 20",
        "titre": "Priorisation des remédiations",
        "speech": """
Maintenant que nous avons couvert les dix catégories, voici comment prioriser les corrections. La priorité 1 — critique — porte sur A01, A02 et A05 : les contrôles d'accès défaillants, les configurations permissives et les injections. Ces trois catégories représentent les chemins d'exploitation les plus directs et les plus fréquents.

La priorité 2 traite A03, A04, A06 et A07 : renforcer la chaîne d'approvisionnement, le chiffrement, la conception sécurisée et l'authentification. La priorité 3 couvre A08, A09 et A10 — intégrité, journalisation et gestion d'erreurs — qui relèvent davantage de la résilience et de la détection. Cette priorisation doit s'adapter au contexte spécifique de chaque application.
        """
    },
    {
        "num": "16 / 20",
        "titre": "Modèle Zero Trust et principes",
        "speech": """
Nous abordons maintenant la seconde partie : le modèle Zero Trust, formalisé par le NIST SP 800-207. Son postulat fondamental rompt avec l'approche périmétrique traditionnelle : aucune confiance n'est accordée implicitement, qu'une requête provienne du réseau interne ou externe. Chaque accès doit être vérifié explicitement.

Ce modèle repose sur cinq principes clés. Never Trust, Always Verify : toute requête est traitée comme potentiellement hostile. Explicit Verification : on vérifie l'identité, le rôle, le contexte et la cible à chaque appel. Least Privilege Access : on n'accorde que les droits strictement nécessaires. Assume Breach : on conçoit le système en supposant qu'une compromission peut déjà exister. Et enfin, la vérification continue : les sessions et les signaux sont réévalués en permanence.
        """
    },
    {
        "num": "17 / 20",
        "titre": "Composants et flux Zero Trust",
        "speech": """
L'architecture logique Zero Trust décrite par le NIST SP 800-207 s'articule autour de trois composants distincts. Les sources d'identité et de contexte fournissent les informations nécessaires à la prise de décision : identités, politiques et télémétrie. Les ressources protégées sont les APIs, services et données métier que l'on cherche à sécuriser.

Entre les deux se trouve le Policy Decision Point, qui regroupe le Policy Engine et le Policy Administrator. Le PE évalue chaque requête selon les règles et les signaux contextuels, et prend la décision d'autoriser ou de refuser. Le PA orchestre l'ouverture ou la coupure de l'accès. C'est le Policy Enforcement Point qui applique concrètement cette décision sur le flux entre le client et la ressource.
        """
    },
    {
        "num": "18 / 20",
        "titre": "Application des contrôles Zero Trust",
        "speech": """
Voyons maintenant comment ces principes se traduisent en contrôles concrets dans une application web. Sur l'axe identité et accès : MFA et tokens à courte durée de vie avec révocation immédiate possible ; autorisation basée sur les rôles avec vérification au niveau de chaque objet, pas seulement au niveau de la route ; et validation systématique à chaque appel API, sans supposer que la session précédente suffit.

Sur l'axe infrastructure et supervision : TLS partout et gestion centralisée des secrets hors du code source ; micro-segmentation pour isoler les services et limiter les mouvements latéraux en cas de compromission ; et surveillance continue avec journalisation structurée et détection d'anomalies. Ces six contrôles couvrent directement les insuffisances que les catégories OWASP ont identifiées.
        """
    },
    {
        "num": "19 / 20",
        "titre": "Correspondance OWASP 2025 et Zero Trust",
        "speech": """
Ce tableau établit la correspondance entre les catégories OWASP et les contrôles Zero Trust qui leur répondent. A01 et A07 — contrôle d'accès et authentification — trouvent leur réponse directe dans le moindre privilège et la vérification explicite de Zero Trust. A02, A04 et A06 — configuration, cryptographie et conception — sont couverts par le durcissement, TLS et la sécurité dès la conception. A03 et A08 — chaîne d'approvisionnement et intégrité — appellent la validation continue des composants. Enfin A05, A09 et A10 — injection, logs et erreurs — relèvent de la défense en profondeur et de la surveillance.

La limite fondamentale à retenir : Zero Trust agit au niveau architectural, sur les flux et les décisions d'accès. Il ne corrige pas, par lui-même, une requête SQL non paramétrée ou une logique applicative défaillante. Les deux approches sont complémentaires et non substituables.
        """
    },
    {
        "num": "20 / 20",
        "titre": "Défense en profondeur et vérification continue",
        "speech": """
En conclusion, une sécurité applicative durable ne peut pas reposer sur un seul outil ou un seul référentiel. Elle exige une défense en profondeur qui combine deux niveaux d'action complémentaires : la remédiation des vulnérabilités au niveau du code, selon les recommandations OWASP Top 10 2025 ; et l'adoption progressive des principes Zero Trust au niveau de l'architecture, selon le NIST SP 800-207 et le CISA Zero Trust Maturity Model.

Le message clé est celui-ci : corriger le code sans revoir l'architecture laisse subsister des risques structurels ; adopter Zero Trust sans corriger le code ne protège pas contre les injections et les défauts logiques. C'est leur articulation qui constitue une posture de sécurité robuste et durable. Merci pour votre attention, nous sommes disponibles pour vos questions.
        """
    },
]

CSS = """
@page {
  size: A4;
  margin: 2cm 2.5cm 2cm 2.5cm;
  @top-right {
    content: "Notes de présentation — OWASP Top 10 2025 & Zero Trust";
    font-family: Georgia, serif;
    font-size: 8.5pt;
    color: #666;
    border-bottom: 0.5pt solid #C8A951;
    padding-bottom: 3pt;
  }
  @bottom-center {
    content: counter(page);
    font-family: Georgia, serif;
    font-size: 9pt;
    color: #666;
  }
}
@page :first { @top-right { content: none; } @bottom-center { content: none; } }

* { box-sizing: border-box; }

body {
  font-family: Georgia, "Times New Roman", serif;
  font-size: 11pt;
  line-height: 1.65;
  color: #1a1a1a;
  text-align: justify;
}

/* PAGE DE GARDE */
.cover {
  page-break-after: always;
  text-align: center;
  padding-top: 20px;
}
.cover-logos { display: flex; justify-content: center; gap: 40px; align-items: center; margin-bottom: 18px; }
.cover-logos img { height: 65px; }
.cover-republic { font-size: 12pt; letter-spacing: 2px; font-weight: bold; color: #1D3461; margin-bottom: 4px; }
.cover-ministry { font-size: 9pt; color: #444; margin-bottom: 16px; }
.cover-sep { width: 160px; height: 1.5px; background: #C8A951; margin: 0 auto 12px; }
.cover-univ { font-size: 14pt; font-weight: bold; color: #1D3461; margin-bottom: 4px; }
.cover-ufr { font-size: 9.5pt; color: #333; margin-bottom: 2px; }
.cover-master { font-size: 9.5pt; color: #333; margin-bottom: 2px; }
.cover-module { font-size: 10pt; color: #555; margin-bottom: 24px; }
.cover-box {
  border: 2px solid #1D3461;
  padding: 18px 28px;
  margin: 0 auto 28px;
  display: inline-block;
  min-width: 360px;
}
.cover-box-label { font-size: 9pt; letter-spacing: 2px; color: #1D3461; font-weight: bold; margin-bottom: 8px; }
.cover-box-title { font-size: 15pt; font-weight: bold; color: #1D3461; line-height: 1.4; }
.cover-authors { display: flex; justify-content: space-around; margin-top: 10px; font-size: 10pt; }
.cover-authors .label { text-decoration: underline; font-style: italic; margin-bottom: 4px; }
.cover-year { margin-top: 22px; font-style: italic; font-size: 9.5pt; color: #444; }
.cover-year::before, .cover-year::after { content: "——————  "; }
.cover-note {
  margin-top: 30px;
  font-size: 9.5pt;
  color: #555;
  font-style: italic;
  border-top: 0.5pt solid #C8A951;
  padding-top: 12px;
  text-align: left;
}

/* SLIDE ENTRY */
.slide {
  margin-bottom: 0;
  page-break-inside: avoid;
  border-bottom: 0.5pt solid #e0e0e0;
  padding-bottom: 18px;
  margin-top: 18px;
}
.slide:last-child { border-bottom: none; }

.slide-header {
  display: flex;
  align-items: baseline;
  gap: 14px;
  margin-bottom: 8px;
  border-bottom: 1.5pt solid #C8A951;
  padding-bottom: 5px;
}
.slide-num {
  font-size: 9pt;
  color: #1D3461;
  font-family: "DejaVu Sans Mono", Courier, monospace;
  font-weight: bold;
  white-space: nowrap;
  min-width: 55px;
}
.slide-title {
  font-size: 13pt;
  font-weight: bold;
  color: #1D3461;
  line-height: 1.3;
}
.slide-speech {
  font-size: 10.5pt;
  line-height: 1.7;
  color: #1a1a1a;
  text-align: justify;
}
.slide-speech p { margin: 0 0 8px 0; }
.slide-speech p:last-child { margin-bottom: 0; }
"""

def build_speech_blocks():
    blocks = []
    for s in SLIDES:
        paragraphs = [p.strip() for p in s["speech"].strip().split('\n\n') if p.strip()]
        p_html = ''.join(f'<p>{p}</p>' for p in paragraphs)
        blocks.append(f"""
<div class="slide">
  <div class="slide-header">
    <span class="slide-num">{s['num']}</span>
    <span class="slide-title">{s['titre']}</span>
  </div>
  <div class="slide-speech">{p_html}</div>
</div>
""")
    return '\n'.join(blocks)

HTML = f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<title>Notes de présentation — OWASP Top 10 2025 & Zero Trust</title>
<style>{CSS}</style>
</head>
<body>

<!-- PAGE DE GARDE -->
<div class="cover">
  <div class="cover-logos">
    <img src="{flag}" alt="Drapeau Sénégal">
    <img src="{logo}" alt="Logo UADB">
  </div>
  <div class="cover-republic">RÉPUBLIQUE DU SÉNÉGAL</div>
  <div class="cover-ministry">Ministère de l'Enseignement supérieur, de la Recherche et de l'Innovation</div>
  <div class="cover-sep"></div>
  <div class="cover-univ">Université Alioune Diop de Bambey</div>
  <div class="cover-ufr">UFR Sciences Appliquées et Technologies de l'Information et de la Communication (SATIC)</div>
  <div class="cover-master">Master 2 — Systèmes d'Information (SI)</div>
  <div class="cover-module">Module : Développement Web Avancé</div>

  <div class="cover-box">
    <div class="cover-box-label">NOTES DE PRÉSENTATION</div>
    <div class="cover-box-title">OWASP Top 10 2025 &amp; Zero Trust<br>Speech slide par slide</div>
  </div>

  <div class="cover-authors">
    <div>
      <div class="label">Présenté par :</div>
      <div>Boubacar NIANG</div>
      <div>Serigne Saliou GAYE</div>
    </div>
    <div>
      <div class="label">Encadré par :</div>
      <div>M. Maodo DIOP</div>
    </div>
  </div>
  <div class="cover-year">Année académique 2026 – 2027</div>

  <div class="cover-note">
    Ce document contient les notes de présentation associées à chaque slide de la présentation
    <em>OWASP Top 10 2025 &amp; Zero Trust</em>. Il est destiné à l'orateur et ne doit pas être
    distribué au public. Chaque entrée suit la numérotation des slides (01/20 à 20/20).
  </div>
</div>

<!-- NOTES PAR SLIDE -->
{build_speech_blocks()}

</body>
</html>"""

print("Génération du document de speech...")
weasyprint.HTML(string=HTML).write_pdf(OUT)
size = os.path.getsize(OUT)
print(f"PDF généré : {OUT}")
print(f"Taille : {size:,} octets ({size//1024} Ko)")
