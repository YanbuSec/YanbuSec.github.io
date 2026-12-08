---
# Modèle de write-up en Markdown (ignoré par le site grâce au « _ » du nom de fichier).
# Copie-le sous le nom de la machine, ex. src/content/writeups/dog.md → /writeups/dog/
# Si tu pars d'un export Notion, utilise plutôt : npm run import:notion -- <dossier-export>
machine: Nom de la machine
os: Linux # Linux | Windows | Other
difficulty: Easy # Easy | Medium | Hard | Insane
date: 2026-01-01 # date de résolution (AAAA-MM-JJ)
status: Draft # Published pour mettre la page en ligne
summary: Résumé en une ou deux phrases (cartes, aperçus, moteurs de recherche).
techniques: [] # ex. [sqli, credential reuse, sudo]
tools: [] # ex. [nmap, ffuf, burp suite]
target:
  ip: 10.10.11.0
  domain: machine.htb
---

# 1. Vue d'ensemble

**Cible** — `<IP>` · `<domain.htb>`

[Résumé en 2–3 phrases : surface d'attaque, accès initial et escalade de privilèges.]

| Phase | Technique | Accès obtenu |
| --- | --- | --- |
| Initial Foothold | [Vulnérabilité ou technique] | `<user>` |
| User Access | [Technique] | `<user>` |
| Privilege Escalation | [Technique] | `<root / SYSTEM>` |

---

# 2. Reconnaissance

## Port Scan

```bash
<command>   # Rôle de la commande et des flags clés
```

**Sortie pertinente :**

```output
<Sortie pertinente uniquement — couper le bruit avec [...]>
```

→ [Ce que ça révèle et ce que j'en déduis — une phrase.]

## Ports ouverts

| Port | Service | Version | Notes |
| --- | --- | --- | --- |
| `<port>/tcp` | `<service>` | `<version>` | [Piste suggérée — une phrase] |

→ [Surface d'attaque retenue et point de départ — une phrase.]

---

# 3. Enumeration

## [Service · port] — [Titre de l'étape]

```bash
<command>   # Rôle de la commande et des flags clés
```

**Sortie pertinente :**

```output
<Sortie pertinente uniquement>
```

→ [Ce que ça révèle et ce que j'en déduis — une phrase.]

![Ce que la capture doit prouver](/images/nom-machine/capture.png)

---

# 4. Initial Foothold

- **Vulnerability** — [Nom, CVE ou mauvaise configuration · composant et version]
- **Root Cause** — [Pourquoi c'est exploitable — une phrase]

## [Titre de l'étape]

```bash
<command>   # Rôle de la commande et des flags clés
```

**Sortie pertinente :**

```output
<Sortie pertinente uniquement>
```

→ [Ce que ça révèle et ce que j'en déduis — une phrase.]

---

# 5. User Access

## [Titre de l'étape]

```bash
<command>   # Rôle de la commande et des flags clés
```

**Sortie pertinente :**

```output
<Sortie pertinente uniquement>
```

→ [Ce que ça révèle et ce que j'en déduis — une phrase.]

## Proof

```bash
<command>   # Preuve de l'accès utilisateur
```

**Résultat :**

```output
<Utilisateur et nom de l'hôte>
```

---

# 6. Privilege Escalation

- **Vulnerability** — [Nom, CVE ou mauvaise configuration · composant et version]
- **Root Cause** — [Pourquoi c'est exploitable — une phrase]

## [Titre de l'étape]

```bash
<command>   # Rôle de la commande et des flags clés
```

**Sortie pertinente :**

```output
<Sortie pertinente uniquement>
```

→ [Ce que ça révèle et ce que j'en déduis — une phrase.]

---

# 7. Root / Administrator Access

```bash
<command>   # Preuve de l'accès privilégié
```

**Résultat :**

```output
<root ou SYSTEM et nom de l'hôte>
```

---

# 8. Leçons retenues

- **Key Takeaway** — [Concept transférable à d'autres machines — une phrase.]
- **Dead End** — [Fausse piste et signal qui aurait dû m'alerter — une phrase.]
- **Improvement** — [Ce que je ferais différemment lors d'une prochaine tentative — facultatif.]

---

# 9. Références

- Hack The Box — [Lien de la machine]
- [CVE, advisory ou documentation] — [Lien]
