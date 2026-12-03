// Toutes les pages sont pré-rendues en HTML au moment du build :
// rapides, hébergeables partout, et mises en cache par le service worker (hors ligne).
// Une page qui a besoin du serveur peut écrire `export const prerender = false`.
export const prerender = true;
