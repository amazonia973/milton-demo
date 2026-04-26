# Milton Immobilier — Démo Agent IA

Agent conversationnel pour Milton Immobilier (démo v2). Stack : HTML/CSS/JS pur côté front + serverless function Vercel côté back, qui appelle l'API Claude.

## Architecture

```
milton_demo/
├── index.html              # Chat UI (interface façon WhatsApp)
├── api/
│   └── chat.js             # Fonction serverless Vercel — appelle Claude
├── data/
│   └── milton_properties.json   # Base de connaissances : 20 biens Milton
├── system_prompt.txt       # Instructions système de l'agent
├── package.json
├── vercel.json
└── README.md
```

## Déploiement (5 étapes — voir `SUNDAY_CHECKLIST_STEEVEN.md` pour les détails pas-à-pas)

1. Créer un compte Anthropic → récupérer une clé API
2. Créer un compte Vercel
3. Installer Vercel CLI : `npm install -g vercel`
4. Déployer : `vercel --prod`
5. Ajouter la variable d'environnement `ANTHROPIC_API_KEY` dans le dashboard Vercel

## Test local

```bash
vercel dev
# → ouvre http://localhost:3000
```

Variable d'env requise localement (créer un fichier `.env.local`) :
```
ANTHROPIC_API_KEY=sk-ant-xxxxx
```

## Notes

- Catalogue : 10 biens en vente + 10 biens en location, représentatifs du marché Milton (Cayenne, Rémire-Montjoly, Matoury, Kourou).
- Le modèle utilisé est `claude-sonnet-4-5`. Coût approximatif : 0,003 € par échange (négligeable pour la démo).
- L'agent ne peut PAS inventer un bien. Il limite ses réponses au catalogue fourni.
- En production : remplacer `data/milton_properties.json` par un appel temps réel au CMS Milton (à coder en phase 2 du projet).
