// 🧵 Web Worker : les coups de pinceau des tableaux, calculés hors du fil principal.
// Reçoit l'illustration (ImageBitmap) et une graine, renvoie la toile peinte (ImageBitmap).
import { hasard, coupsDePinceau } from './huile.js';

self.onmessage = ({ data: { id, image, graine } }) => {
	const toile = new OffscreenCanvas(image.width, image.height);
	const c = toile.getContext('2d', { willReadFrequently: true });
	c.drawImage(image, 0, 0);
	image.close();
	coupsDePinceau(c, toile.width, toile.height, hasard(graine));
	const peint = toile.transferToImageBitmap();
	self.postMessage({ id, peint }, [peint]);
};
