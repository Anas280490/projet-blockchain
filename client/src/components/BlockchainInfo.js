function BlockchainInfo({
  account,
  contractAddress,
  networkId,
  latestBlock,
  balance,
}) {
  return (
    <div style={{ border: "1px solid #ccc", padding: "10px", marginTop: "20px" }}>
      <h3>Informations Blockchain</h3>
      <p><strong>Compte connecté :</strong> {account || "Non disponible"}</p>
      <p><strong>Solde du compte :</strong> {balance ?? "Non disponible"} ETH</p>
      <p><strong>Adresse du contrat :</strong> {contractAddress || "Non disponible"}</p>
      <p><strong>Network ID :</strong> {networkId ?? "Non disponible"}</p>
      <p><strong>Dernier bloc :</strong> {latestBlock ?? "Non disponible"}</p>
    </div>
  );
}

export default BlockchainInfo;