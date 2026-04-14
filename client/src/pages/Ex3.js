import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Exercice3_GestionChaines from "../contracts/Exercice3_GestionChaines.json";
import BlockchainInfo from "../components/BlockchainInfo";
import TransactionInfo from "../components/TransactionInfo";
import getWeb3 from "../getWeb3";

function Ex3() {
  const [state, setState] = useState({
    web3: null,
    contract: null,
    account: null,
    networkId: null,
    chainId: null,
    latestBlock: null,
    balance: null,
  });

  const [messageInput, setMessageInput] = useState("");
  const [messageActuel, setMessageActuel] = useState("");

  const [chaineA, setChaineA] = useState("");
  const [chaineB, setChaineB] = useState("");
  const [autreChaine, setAutreChaine] = useState("");

  const [resultConcat, setResultConcat] = useState("");
  const [resultConcatAvec, setResultConcatAvec] = useState("");
  const [resultLongueur, setResultLongueur] = useState("");
  const [resultCompare, setResultCompare] = useState("");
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

        const web3 = await getWeb3();
        const accounts = await web3.eth.getAccounts();

        if (!accounts.length) {
          setErreur("Aucun compte MetaMask connecté.");
          return;
        }

        const account = accounts[0];
        const networkId = await web3.eth.net.getId();
        const chainId = await web3.eth.getChainId();
        const latestBlock = await web3.eth.getBlockNumber();
        const balanceWei = await web3.eth.getBalance(account);
        const balance = web3.utils.fromWei(balanceWei, "ether");

        const deployedNetwork = Exercice3_GestionChaines.networks[networkId];
        if (!deployedNetwork) {
          setErreur("Contrat non déployé sur ce réseau.");
          return;
        }

        const contract = new web3.eth.Contract(
          Exercice3_GestionChaines.abi,
          deployedNetwork.address
        );

        setState({
          web3,
          contract,
          account,
          networkId,
          chainId,
          latestBlock,
          balance,
        });

        const msg = await contract.methods.getMessage().call();
        setMessageActuel(msg);
      } catch (error) {
        console.error(error);
        setErreur("Erreur de connexion à MetaMask / Ganache.");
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

  async function refreshBlockchainState() {
    const latestBlock = await state.web3.eth.getBlockNumber();
    const balanceWei = await state.web3.eth.getBalance(state.account);
    const balance = state.web3.utils.fromWei(balanceWei, "ether");

    setState((prev) => ({
      ...prev,
      latestBlock,
      balance,
    }));

    return latestBlock;
  }

  async function setMessage() {
    try {
      setErreur("");

      if (!state.contract || !state.account) {
        setErreur("Contrat ou compte non initialisé.");
        return;
      }

      const receipt = await state.contract.methods
        .setMessage(messageInput)
        .send({ from: state.account });

      const msg = await state.contract.methods.getMessage().call();
      setMessageActuel(msg);

      const latestBlock = await refreshBlockchainState();

      setTxInfo({
        txType: "Écriture (.send)",
        txHash: receipt.transactionHash,
        gasUsed: receipt.gasUsed.toString(),
        blockNumber: receipt.blockNumber ?? latestBlock,
        status: receipt.status ? "Succès" : "Échec",
      });
    } catch (error) {
      console.error(error);
      setErreur("Erreur lors de la mise à jour du message.");
    }
  }

  async function concatener() {
    try {
      setErreur("");
      const res = await state.contract.methods.concatener(chaineA, chaineB).call();
      setResultConcat(res);

      const latestBlock = await refreshBlockchainState();

      setTxInfo({
        txType: "Lecture (.call)",
        txHash: "Appel en lecture",
        gasUsed: "0",
        blockNumber: latestBlock,
        status: "Succès",
      });
    } catch (error) {
      console.error(error);
      setErreur("Erreur lors de la concaténation.");
    }
  }

  async function concatenerAvec() {
    try {
      setErreur("");
      const res = await state.contract.methods.concatenerAvec(autreChaine).call();
      setResultConcatAvec(res);

      const latestBlock = await refreshBlockchainState();

      setTxInfo({
        txType: "Lecture (.call)",
        txHash: "Appel en lecture",
        gasUsed: "0",
        blockNumber: latestBlock,
        status: "Succès",
      });
    } catch (error) {
      console.error(error);
      setErreur("Erreur lors de concatenerAvec.");
    }
  }

  async function calculerLongueur() {
    try {
      setErreur("");
      const res = await state.contract.methods.longueur(chaineA).call();
      setResultLongueur(res);

      const latestBlock = await refreshBlockchainState();

      setTxInfo({
        txType: "Lecture (.call)",
        txHash: "Appel en lecture",
        gasUsed: "0",
        blockNumber: latestBlock,
        status: "Succès",
      });
    } catch (error) {
      console.error(error);
      setErreur("Erreur lors du calcul de longueur.");
    }
  }

  async function comparer() {
    try {
      setErreur("");
      const res = await state.contract.methods.comparer(chaineA, chaineB).call();
      setResultCompare(res.toString());

      const latestBlock = await refreshBlockchainState();

      setTxInfo({
        txType: "Lecture (.call)",
        txHash: "Appel en lecture",
        gasUsed: "0",
        blockNumber: latestBlock,
        status: "Succès",
      });
    } catch (error) {
      console.error(error);
      setErreur("Erreur lors de la comparaison.");
    }
  }

  return (
    <div>
      <div className="hero">
        <h2>Exercice 3 : Gestion des chaînes</h2>
        <p className="hero-mini">
          Manipulation des chaînes de caractères avec Solidity.
        </p>
      </div>

      <div className="page-card">
        <h2 className="section-title">Message du contrat</h2>

        <div className="form-group">
          <label>Nouveau message</label>
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            placeholder="Ex : Bonjour"
          />
        </div>

        <div className="button-row">
          <button onClick={setMessage}>Mettre à jour le message</button>
        </div>

        <div className="result-box">Message actuel : {messageActuel}</div>
      </div>

      <div className="page-card">
        <h2 className="section-title">Tester les chaînes</h2>

        <div className="form-grid">
          <div className="form-group">
            <label>Chaîne A</label>
            <input
              type="text"
              value={chaineA}
              onChange={(e) => setChaineA(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label>Chaîne B</label>
            <input
              type="text"
              value={chaineB}
              onChange={(e) => setChaineB(e.target.value)}
            />
          </div>
        </div>

        <div className="form-group">
          <label>Autre chaîne pour concatenerAvec</label>
          <input
            type="text"
            value={autreChaine}
            onChange={(e) => setAutreChaine(e.target.value)}
          />
        </div>

        <div className="button-row">
          <button onClick={concatener}>Concaténer A + B</button>
          <button onClick={concatenerAvec}>Concaténer avec message</button>
          <button onClick={calculerLongueur}>Longueur de A</button>
          <button onClick={comparer}>Comparer A et B</button>
        </div>

        {resultConcat && <div className="result-box">Concaténer : {resultConcat}</div>}
        {resultConcatAvec && (
          <div className="result-box">ConcatenerAvec : {resultConcatAvec}</div>
        )}
        {resultLongueur !== "" && (
          <div className="result-box">Longueur : {resultLongueur}</div>
        )}
        {resultCompare !== "" && (
          <div className="result-box">Comparer : {resultCompare}</div>
        )}
        {erreur && <div className="error-box">{erreur}</div>}
      </div>

      <div className="info-grid">
        <BlockchainInfo
          account={state.account}
          contractAddress={state.contract?._address}
          networkId={state.networkId}
          chainId={state.chainId}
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

export default Ex3;