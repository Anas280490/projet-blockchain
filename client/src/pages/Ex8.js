import { useEffect, useState } from "react";
import Web3 from "web3";
import { Link } from "react-router-dom";
import Exercice8_Payment from "../contracts/Exercice8_Payment.json";
import BlockchainInfo from "../components/BlockchainInfo";
import TransactionInfo from "../components/TransactionInfo";

function Ex8() {
  const [state, setState] = useState({
    web3: null,
    contract: null,
    account: null,
    networkId: null,
    latestBlock: null,
    balance: null,
    recipient: null,
  });

  const [montant, setMontant] = useState("");
  const [balanceContrat, setBalanceContrat] = useState("");
  const [erreur, setErreur] = useState("");

  const [txInfo, setTxInfo] = useState({
    txType: "",
    txHash: "",
    gasUsed: "",
    blockNumber: null,
    status: "",
  });

  const normalizeValue = (value) => {
    if (typeof value === "bigint") return value.toString();
    if (value === null || value === undefined) return "";
    return String(value);
  };

  const extractErrorMessage = (error) => {
    if (!error) return "Erreur inconnue.";
    if (error?.message) return error.message;
    if (error?.cause?.message) return error.cause.message;
    if (error?.data?.message) return error.data.message;
    return "Erreur inconnue.";
  };

  useEffect(() => {
    async function init() {
      try {
        setErreur("");

        if (!window.ethereum) {
          setErreur("MetaMask non détecté.");
          return;
        }

        // 1337 en hex = 0x539
        const ganacheChainHex = "0x539";

        // Forcer le switch sur le réseau déjà existant dans MetaMask
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: ganacheChainHex }],
          });
        } catch (switchError) {
          // si MetaMask ne le connaît pas, on l'ajoute
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: "wallet_addEthereumChain",
              params: [
                {
                  chainId: ganacheChainHex,
                  chainName: "Ganache Local",
                  rpcUrls: ["http://127.0.0.1:7545"],
                  nativeCurrency: {
                    name: "Ether",
                    symbol: "ETH",
                    decimals: 18,
                  },
                },
              ],
            });

            await window.ethereum.request({
              method: "wallet_switchEthereumChain",
              params: [{ chainId: ganacheChainHex }],
            });
          } else {
            throw switchError;
          }
        }

        const web3 = new Web3(window.ethereum);

        await window.ethereum.request({ method: "eth_requestAccounts" });

        const accounts = await web3.eth.getAccounts();
        if (!accounts || accounts.length === 0) {
          setErreur("Aucun compte MetaMask connecté.");
          return;
        }

        const account = accounts[0];
        const networkId = normalizeValue(await web3.eth.net.getId());
        const latestBlock = normalizeValue(await web3.eth.getBlockNumber());
        const balanceWei = normalizeValue(await web3.eth.getBalance(account));
        const balance = web3.utils.fromWei(balanceWei, "ether");

        const deployedNetwork =
          Exercice8_Payment.networks["1337"] ||
          Exercice8_Payment.networks[networkId] ||
          Exercice8_Payment.networks["5777"];

        if (!deployedNetwork) {
          setErreur("Contrat Exercice8_Payment non déployé sur ce réseau.");
          return;
        }

        const contract = new web3.eth.Contract(
          Exercice8_Payment.abi,
          deployedNetwork.address
        );

        const contractBalanceWei = await web3.eth.getBalance(deployedNetwork.address);
        const contractBalanceEth = web3.utils.fromWei(
          normalizeValue(contractBalanceWei),
          "ether"
        );

        let recipient = null;
        try {
          if (contract.methods.recipient) {
            recipient = await contract.methods.recipient().call();
          }
        } catch (e) {
          console.warn("Impossible de lire recipient :", e);
        }

        setBalanceContrat(contractBalanceEth);

        setState({
          web3,
          contract,
          account,
          networkId,
          latestBlock,
          balance,
          recipient,
        });
      } catch (error) {
        console.error("Erreur init Ex8 :", error);
        setErreur(extractErrorMessage(error));
      }
    }

    init();

    if (window.ethereum) {
      const handleAccountsChanged = () => window.location.reload();
      const handleChainChanged = () => window.location.reload();

      window.ethereum.on("accountsChanged", handleAccountsChanged);
      window.ethereum.on("chainChanged", handleChainChanged);

      return () => {
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener("accountsChanged", handleAccountsChanged);
          window.ethereum.removeListener("chainChanged", handleChainChanged);
        }
      };
    }
  }, []);

  async function refreshInfos() {
    const latestBlockRaw = await state.web3.eth.getBlockNumber();
    const balanceWeiRaw = await state.web3.eth.getBalance(state.account);
    const contractBalanceWei = await state.web3.eth.getBalance(state.contract._address);

    const latestBlock = normalizeValue(latestBlockRaw);
    const balance = state.web3.utils.fromWei(normalizeValue(balanceWeiRaw), "ether");
    const contractBalance = state.web3.utils.fromWei(
      normalizeValue(contractBalanceWei),
      "ether"
    );

    setBalanceContrat(contractBalance);

    setState((prev) => ({
      ...prev,
      latestBlock,
      balance,
    }));

    return latestBlock;
  }

  async function envoyerPaiement() {
    try {
      setErreur("");

      if (!state.contract || !state.web3 || !state.account) {
        setErreur("Contrat ou compte non initialisé.");
        return;
      }

      if (montant === "" || Number(montant) <= 0) {
        setErreur("Veuillez saisir un montant supérieur à 0.");
        return;
      }

      const valueWei = state.web3.utils.toWei(montant, "ether");

      const receipt = await state.contract.methods.receivePayment().send({
        from: state.account,
        value: valueWei,
      });

      const latestBlock = await refreshInfos();

      setTxInfo({
        txType: "Paiement (.send)",
        txHash: receipt.transactionHash,
        gasUsed: normalizeValue(receipt.gasUsed),
        blockNumber: normalizeValue(receipt.blockNumber ?? latestBlock),
        status: receipt.status ? "Succès" : "Échec",
      });

      setMontant("");
    } catch (error) {
      console.error("Erreur envoyerPaiement :", error);
      setErreur(extractErrorMessage(error));
    }
  }

  async function retirerSolde() {
    try {
      setErreur("");

      if (!state.contract || !state.account) {
        setErreur("Contrat ou compte non initialisé.");
        return;
      }

      if (
        state.recipient &&
        state.account.toLowerCase() !== state.recipient.toLowerCase()
      ) {
        setErreur(
          "Le retrait doit être effectué avec le compte destinataire (recipient)."
        );
        return;
      }

      const receipt = await state.contract.methods.withdraw().send({
        from: state.account,
      });

      const latestBlock = await refreshInfos();

      setTxInfo({
        txType: "Retrait (.send)",
        txHash: receipt.transactionHash,
        gasUsed: normalizeValue(receipt.gasUsed),
        blockNumber: normalizeValue(receipt.blockNumber ?? latestBlock),
        status: receipt.status ? "Succès" : "Échec",
      });
    } catch (error) {
      console.error("Erreur retirerSolde :", error);
      setErreur(extractErrorMessage(error));
    }
  }

  return (
    <div>
      <div className="hero">
        <h2>Exercice 8 : Paiement et Transactions</h2>
        <p className="hero-mini">
          Envoi d’Ether au smart contract et retrait du solde avec MetaMask.
        </p>
      </div>

      <div className="page-card">
        <h2 className="section-title">Interaction avec le contrat</h2>

        <div className="form-group">
          <label>Montant (Ether)</label>
          <input
            type="number"
            min="0"
            step="0.01"
            value={montant}
            onChange={(e) => setMontant(e.target.value)}
            placeholder="Ex : 0.1"
          />
        </div>

        <div className="button-row">
          <button onClick={envoyerPaiement}>Envoyer paiement</button>
          <button onClick={retirerSolde}>Retirer le solde</button>
        </div>

        <div className="result-box">
          Solde du contrat : {balanceContrat} ETH
        </div>

        <div className="result-box">
          Destinataire (recipient) : {state.recipient || "Non disponible"}
        </div>

        {erreur && <div className="error-box">{erreur}</div>}
      </div>

      <div className="info-grid">
        <BlockchainInfo
          account={state.account}
          contractAddress={state.contract?._address}
          networkId={state.networkId}
          latestBlock={state.latestBlock}
          balance={state.balance}
        />

        <TransactionInfo
          txType={txInfo.txType}
          txHash={txInfo.txHash}
          gasUsed={txInfo.gasUsed}
          blockNumber={txInfo.blockNumber}
          status={txInfo.status}
        />
      </div>

      <Link to="/" className="back-link">
        ← Retour au sommaire
      </Link>
    </div>
  );
}

export default Ex8;