This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Carte des sites

La carte propose les fonds MapTiler **Hybride**, **Satellite** et **Rues**. Pour les activer, créez une clé API MapTiler puis ajoutez-la au fichier `.env.local` :

```env
NEXT_PUBLIC_MAPTILER_KEY=votre-cle-api
```

Redémarrez le serveur Next.js après avoir modifié `.env.local`. Sans cette clé, la carte garde OpenStreetMap comme fond de secours et les fonds MapTiler restent désactivés. La clé sera visible dans les requêtes du navigateur : limitez ses origines autorisées au domaine de l’application avant la mise en production. Vérifiez également que le forfait choisi couvre l’usage prévu ; le forfait gratuit MapTiler est réservé aux essais et usages non commerciaux.
