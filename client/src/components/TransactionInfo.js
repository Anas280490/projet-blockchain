function TransactionInfo({ txType, txHash, gasUsed, blockNumber, status }) {
  return (
    <div style={{ border: "1px solid #ccc", padding: "10px", marginTop: "20px" }}>
      <h3>Dernière Transaction</h3>
      <p><strong>Type :</strong> {txType || "Non disponible"}</p>
      <p><strong>Hash :</strong> {txHash || "Aucune transaction"}</p>
      <p><strong>Gas utilisé :</strong> {gasUsed || "Non disponible"}</p>
      <p><strong>Bloc :</strong> {blockNumber ?? "Non disponible"}</p>
      <p><strong>Statut :</strong> {status || "Non disponible"}</p>
    </div>
  );
}

export default TransactionInfo;