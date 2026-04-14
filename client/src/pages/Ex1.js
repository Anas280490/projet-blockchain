import { useEffect, useState } from "react";
import Web3 from "web3";
import { Link } from "react-router-dom";
import Exercice1_Somme from "../contracts/Exercice1_Somme.json";
import BlockchainInfo from "../components/BlockchainInfo";
import TransactionInfo from "../components/TransactionInfo";

function Ex1() {
  const [state, setState] = useState({
    web3: null,
    contract: null,
    account: null,
    networkId: null,
    latestBlock: null,
    balance: null,
  });

  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [resultat, setResultat] = useState("");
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
          Exercice1_Somme.networks[networkId] ||
          Exercice1_Somme.networks["1337"] ||
          Exercice1_Somme.networks["5777"];

        if (!deployedNetwork) {
          setErreur("Contrat non déployé sur ce réseau.");
          return;
        }

        const contract = new web3.eth.Contract(
          Exercice1_Somme.abi,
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

  async function calculerSomme() {
    try {
      setErreur("");

      if (!state.contract || !state.web3 || !state.account) {
        setErreur("Contrat non chargé.");
        return;
      }

      const x = Number(a);
      const y = Number(b);

      if (Number.isNaN(x) || Number.isNaN(y)) {
        setErreur("Veuillez saisir deux nombres valides.");
        return;
      }

      const res = await state.contract.methods.addition2(x, y).call();
      setResultat(res.toString());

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
      setErreur("Erreur lors du calcul.");
    }
  }

  return (
    <div>
      <div className="hero">
        <h2>Exercice 1 : Somme de deux variables</h2>
        <p className="hero-mini">
          Calcul de la somme de deux nombres via un smart contract Solidity.
        </p>
      </div>

      <div className="page-card">
        <h2 className="section-title">Calcul de la somme</h2>

        <div className="form-grid">
          <div className="form-group">
            <label>Nombre 1</label>
            <input
              type="number"
              value={a}
              onChange={(e) => setA(e.target.value)}
              placeholder="Entrez le premier nombre"
            />
          </div>

          <div className="form-group">
            <label>Nombre 2</label>
            <input
              type="number"
              value={b}
              onChange={(e) => setB(e.target.value)}
              placeholder="Entrez le second nombre"
            />
          </div>
        </div>

        <div className="button-row">
          <button onClick={calculerSomme}>Calculer la somme</button>
        </div>

        {resultat !== "" && (
          <div className="result-box">Résultat : {resultat}</div>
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

export default Ex1;