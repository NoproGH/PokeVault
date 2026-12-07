"use client";

/**
 * Dos de carte universel. Le conteneur `.pv-card-back-shell` porte la requête
 * de conteneur : les unités `cqw` internes restent ainsi proportionnelles à la
 * carte, quelle que soit la taille d'affichage (pile, révélation, résumé).
 */
export function CardBack({ code }: { code?: string }) {
  return (
    <div className="pv-card-back-shell">
      <div className="pv-card-back">
        <span className="pv-back-swirl" aria-hidden />
        <div className="pv-back-emblem">
          <div className="pv-back-ball" />
          <span className="pv-back-word">POKÉVAULT</span>
          <span className="pv-back-sub">
            {code ? `SÉRIE ${code}` : "CARTES À COLLECTIONNER"}
          </span>
        </div>
        <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(circle,#fff_1px,transparent_1px)] [background-size:14px_14px]" />
      </div>
    </div>
  );
}
