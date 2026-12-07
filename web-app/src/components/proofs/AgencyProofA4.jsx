import QrCodeGenerator from "../QrCodeGenerator";

function formatDate(value) {
  if (!value) return "—";

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("fr-FR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function getFactorName(facteur) {
  if (!facteur) return "";
  return `${facteur.prenom || ""} ${facteur.nom || ""}`.trim();
}

export default function AgencyProofA4({ printableProof }) {
  if (!printableProof?.proof) return null;

  const { proof, colis, facteur } = printableProof;
  const factorName = getFactorName(facteur);
  const validation = proof.statut_validation || "EN_ATTENTE";
  const shipmentCode = colis?.code_envoi || `Colis #${proof.colis_id}`;
  const deliveryMode = facteur
    ? `Distribution par facteur${factorName ? ` — ${factorName}` : ""}`
    : "Retrait au guichet de l'agence";

  return (
    <article id="agency-proof-print-sheet" className="agency-proof-a4">
      <header className="proof-document-header">
        <div className="proof-government-block">
          <p className="proof-government-title">Royaume du Maroc</p>
          <p> Barid Al-Maghrib</p>
        </div>

        <div className="proof-logo-wrap">
          <img
            className="proof-logo"
            src="/photo/barid-al-maghrib-logo.png"
            alt="Barid Al-Maghrib — Poste Maroc"
          />
        </div>

        <div className="proof-government-block proof-government-ar" dir="rtl" lang="ar">
          <p className="proof-government-title">المملكة المغربية</p>
          <p>بريد المغرب</p>
        </div>
      </header>

      <div className="proof-header-rule" />

      <section className="proof-title-row">
        <div>
          <h1><center>Bon de remise et de réception</center></h1> <br/>
          <p className="proof-eyebrow">
            Attestation de remise d'un envoi postal à son destinataire
          </p>
        </div>
      </section>

      <section className="proof-information-grid">
        <section className="proof-info-card">
          <h2> Informations du destinataire</h2>
          <dl className="proof-details-list">
            <div>
              <dt>Nom complet</dt>
              <dd>{colis?.destinataire_nom || "Non renseigné"}</dd>
            </div>
            <div>
              <dt>Téléphone</dt>
              <dd>{colis?.destinataire_telephone || "Non renseigné"}</dd>
            </div>
            <div>
              <dt>Adresse</dt>
              <dd>{colis?.adresse || "Non renseignée"}</dd>
            </div>
          </dl>
        </section>

        <section className="proof-info-card">
          <h2> Informations de remise</h2>

          <div className="proof-delivery-content">
            <dl className="proof-details-list proof-delivery-list">
              <div>
                <dt>Code d'envoi</dt>
                <dd>{shipmentCode}</dd>
              </div>
              
              <div>
                <dt>Date et heure</dt>
                <dd>{formatDate(proof.date_livraison)}</dd>
              </div>
              <div>
                <dt>Statut du colis</dt>
                <dd>{colis?.statut || "Livré"}</dd>
              </div>
            </dl>

            <div className="proof-qr-panel">
              <QrCodeGenerator
                colis_id={proof.colis_id}
                code_envoi={shipmentCode}
                compact
              />
              <span className="proof-qr-caption">Scanner pour vérifier l'envoi</span>
            </div>
          </div>
        </section>
      </section>

      <section className="proof-service-section">
        <h2> Détail de la prestation</h2>
        <table className="proof-service-table">
          <thead>
            <tr>
              <th>Désignation de la prestation</th>
              <th>Code d'envoi</th>
              <th>Statut</th>
              <th>Validation</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Remise et réception d'un colis Amana</td>
              <td>{shipmentCode}</td>
              <td>{colis?.statut || "Livré"}</td>
              <td>{validation.replaceAll("_", " ")}</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section className="proof-legal-notice">
        <strong>Attestation :</strong> Le présent document confirme la remise de l'envoi
        identifié ci-dessus. Il constitue un justificatif de remise et doit être conservé
        par les parties concernées conformément aux procédures de l'agence.
      </section>

      <section className="proof-signature-grid">
        <div className="proof-signature-box">
          <h2>Signature et cachet de l'agence</h2>
          <p>Signature et cachet</p>
          <div className="proof-signature-space" />
        </div>

        <div className="proof-signature-box">
          <h2>Accusé de réception du destinataire</h2>
          <p>Nom et signature</p>
          <div className="proof-signature-space" />
        </div>
      </section>

      <footer className="proof-document-footer">
        <span>BARID AL-MAGHRIB · AMANA</span>
        <span>Référence : PR-{String(proof.preuve_id).padStart(6, "0")}</span>
        <span>Édité le {formatDate(new Date().toISOString())}</span>
      </footer>
    </article>
  );
}
