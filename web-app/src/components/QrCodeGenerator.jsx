import "./proofs/agency-proof-qr.css";

export default function QrCodeGenerator({ colis_id, code_envoi, compact = false }) {
  if (!colis_id && !code_envoi) return null;

  const shipmentCode = String(code_envoi || colis_id).trim();

  
  const qrPayload = colis_id
    ? `${window.location.origin}/colis/${encodeURIComponent(colis_id)}`
    : shipmentCode;

  const qrImageUrl =
    `https://api.qrserver.com/v1/create-qr-code/?size=180x180&margin=4&data=${encodeURIComponent(qrPayload)}`;

  return (
    <div className={compact ? "parcel-qr parcel-qr-compact" : "parcel-qr"}>
      <img
        className="parcel-qr-image"
        src={qrImageUrl}
        alt={`QR code de vérification pour ${shipmentCode}`}
        loading="eager"
      />
      {!compact && (
        <div className="parcel-qr-code-label">{shipmentCode}</div>
      )}
    </div>
  );
}
