import { useEffect, useState } from "react";
import Web3 from "web3";
import { Link } from "react-router-dom";
import Exercice2_Conversion from "../contracts/Exercice2_Conversion.json";
import BlockchainInfo from "../components/BlockchainInfo";
import TransactionInfo from "../components/TransactionInfo";

function Ex2() {
  const [state, setState] = useState({
    web3: null,
    contract: null,
    account: null,
    networkId: null,
    latestBlock: null,
    balance: null,
  });

  const [montantEther, setMontantEther] = useState("");
  const [resultatWei, setResultatWei] = useState("");
  const [erreur, setErreur] = useState("");

  const [txInfo, setTxInfo] = useState({
    txType: "",
    txHash: "",
    gasUsed: "",
    blockNumber: null,
    status: "",
  });

  useEffect(() => {
    async function init() {
      try {
        setErreur("");

        const provider = new Web3.providers.HttpProvider("http://127.0.0.1:7545");
        const web3 = new Web3(provider);

        const networkId = await web3.eth.net.getId();
        const deployedNetwork =
          Exercice2_Conversion.networks[networkId] ||
          Exercice2_Conversion.networks["1337"] ||
          Exercice2_Conversion.networks["5777"];

        if (!deployedNetwork) {
          setErreur("Contrat non déployé sur ce réseau.");
          return;
        }

        const contract = new web3.eth.Contract(
          Exercice2_Conversion.abi,
          deployedNetwork.address
        );

        const accounts = await web3.eth.getAccounts();
        const account = accounts[0];
        const latestBlock = await web3.eth.getBlockNumber();
        const balanceWei = await web3.eth.getBalance(account);
        const balance = web3.utils.fromWei(balanceWei, "ether");

        setState({
          web3,
          contract,
          account,
          networkId,
          latestBlock,
          balance,
        });
      } catch (error) {
        console.error(error);
        setErreur("Erreur de connexion à la blockchain.");
      }
    }

    init();
  }, []);

  async function convertirEnWei() {
    try {
      setErreur("");

      if (!state.contract || !state.web3 || !state.account) {
        setErreur("Contrat non chargé.");
        return;
      }

      const valeur = Number(montantEther);

      if (Number.isNaN(valeur)) {
        setErreur("Veuillez saisir un montant valide.");
        return;
      }

      const res = await state.contract.methods.etherEnWei(valeur).call();
      setResultatWei(res.toString());

      const latestBlock = await state.web3.eth.getBlockNumber();
      const balanceWei = await state.web3.eth.getBalance(state.account);
      const balance = state.web3.utils.fromWei(balanceWei, "ether");

      setState((prev) => ({
        ...prev,
        latestBlock,
        balance,
      }));

      setTxInfo({
        txType: "Lecture (.call)",
        txHash: "Appel en lecture",
        gasUsed: "0",
        blockNumber: latestBlock,
        status: "Succès",
      });
    } catch (error) {
      console.error(error);
      setErreur("Erreur lors de la conversion.");
    }
  }

  return (
    <div>
      <div className="hero">
        <h2>Exercice 2 : Conversion Ether / Wei</h2>
        <p className="hero-mini">
          Conversion d’un montant exprimé en Ether vers Wei.
        </p>
      </div>

      <div className="page-card">
        <h2 className="section-title">Conversion</h2>

        <div className="form-group">
          <label>Montant en Ether</label>
          <input
            type="number"
            value={montantEther}
            onChange={(e) => setMontantEther(e.target.value)}
            placeholder="Ex : 1"
          />
        </div>

        <div className="button-row">
          <button onClick={convertirEnWei}>Convertir en Wei</button>
        </div>

        {resultatWei !== "" && (
          <div className="result-box">Résultat en Wei : {resultatWei}</div>
        )}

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

export default Ex2;