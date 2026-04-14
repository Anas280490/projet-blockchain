import { useEffect, useState } from "react";
import Web3 from "web3";
import { Link } from "react-router-dom";
import Exercice6_Tableau from "../contracts/Exercice6_Tableau.json";
import BlockchainInfo from "../components/BlockchainInfo";
import TransactionInfo from "../components/TransactionInfo";

function Ex6() {
  const [state, setState] = useState({
    web3: null,
    contract: null,
    account: null,
    networkId: null,
    latestBlock: null,
    balance: null,
  });

  const [nombreAjout, setNombreAjout] = useState("");
  const [tableau, setTableau] = useState([]);
  const [somme, setSomme] = useState("");
  const [indexRecherche, setIndexRecherche] = useState("");
  const [elementTrouve, setElementTrouve] = useState("");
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
          Exercice6_Tableau.networks[networkId] ||
          Exercice6_Tableau.networks["1337"] ||
          Exercice6_Tableau.networks["5777"];

        if (!deployedNetwork) {
          setErreur("Contrat non déployé.");
          return;
        }

        const contract = new web3.eth.Contract(
          Exercice6_Tableau.abi,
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

        const tab = await contract.methods.afficheTableau().call();
        const s = await contract.methods.calculerSomme().call();
        setTableau(tab);
        setSomme(s.toString());
      } catch (error) {
        console.error(error);
        setErreur("Erreur de connexion.");
      }
    }

    init();
  }, []);

  async function refreshStateAfterAction(receipt = null, type = "Lecture (.call)") {
    const tab = await state.contract.methods.afficheTableau().call();
    const s = await state.contract.methods.calculerSomme().call();
    const latestBlock = await state.web3.eth.getBlockNumber();
    const balanceWei = await state.web3.eth.getBalance(state.account);
    const balance = state.web3.utils.fromWei(balanceWei, "ether");

    setTableau(tab);
    setSomme(s.toString());

    setState((prev) => ({
      ...prev,
      latestBlock,
      balance,
    }));

    setTxInfo({
      txType: type,
      txHash: receipt ? receipt.transactionHash : "Appel en lecture",
      gasUsed: receipt ? receipt.gasUsed.toString() : "0",
      blockNumber: receipt ? receipt.blockNumber : latestBlock,
      status: receipt ? (receipt.status ? "Succès" : "Échec") : "Succès",
    });
  }

  async function ajouterNombre() {
    try {
      setErreur("");

      if (!state.contract || !state.account) {
        setErreur("Contrat non chargé.");
        return;
      }

      if (nombreAjout === "") {
        setErreur("Veuillez saisir un nombre.");
        return;
      }

      const receipt = await state.contract.methods
        .ajouterNombre(nombreAjout)
        .send({ from: state.account });

      await refreshStateAfterAction(receipt, "Écriture (.send)");
      setNombreAjout("");
    } catch (error) {
      console.error(error);
      setErreur("Erreur lors de l'ajout.");
    }
  }

  async function rechercherElement() {
    try {
      setErreur("");

      if (!state.contract) {
        setErreur("Contrat non chargé.");
        return;
      }

      const res = await state.contract.methods.getElement(indexRecherche).call();
      setElementTrouve(res.toString());

      await refreshStateAfterAction(null, "Lecture (.call)");
    } catch (error) {
      console.error(error);
      setElementTrouve("");
      setErreur("Index invalide.");
    }
  }

  return (
    <div>
      <div className="hero">
        <h2>Exercice 6 : Gestion des tableaux</h2>
        <p className="hero-mini">
          Ajout dynamique d’éléments, lecture du tableau et calcul de la somme.
        </p>
      </div>

      <div className="page-card">
        <h2 className="section-title">Ajouter un nombre</h2>

        <div className="form-group">
          <label>Nouveau nombre</label>
          <input
            type="number"
            value={nombreAjout}
            onChange={(e) => setNombreAjout(e.target.value)}
            placeholder="Ex : 5"
          />
        </div>

        <div className="button-row">
          <button onClick={ajouterNombre}>Ajouter</button>
        </div>

        <div className="result-box">Tableau : [{tableau.join(", ")}]</div>
        <div className="result-box">Somme : {somme}</div>
      </div>

      <div className="page-card">
        <h2 className="section-title">Recherche par index</h2>

        <div className="form-group">
          <label>Index</label>
          <input
            type="number"
            value={indexRecherche}
            onChange={(e) => setIndexRecherche(e.target.value)}
            placeholder="Ex : 0"
          />
        </div>

        <div className="button-row">
          <button onClick={rechercherElement}>Chercher</button>
        </div>

        {elementTrouve !== "" && (
          <div className="result-box">Élément trouvé : {elementTrouve}</div>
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

export default Ex6;