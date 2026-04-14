import { useEffect, useState } from "react";
import Web3 from "web3";
import { Link } from "react-router-dom";
import Rectangle from "../contracts/Rectangle.json";
import BlockchainInfo from "../components/BlockchainInfo";
import TransactionInfo from "../components/TransactionInfo";

function Ex7() {
  const [state, setState] = useState({
    web3: null,
    contract: null,
    account: null,
    networkId: null,
    latestBlock: null,
    balance: null,
  });

  const [infos, setInfos] = useState("");
  const [coords, setCoords] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [surface, setSurface] = useState("");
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
          Rectangle.networks[networkId] ||
          Rectangle.networks["1337"] ||
          Rectangle.networks["5777"];

        if (!deployedNetwork) {
          setErreur("Contrat non déployé.");
          return;
        }

        const contract = new web3.eth.Contract(
          Rectangle.abi,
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
        setErreur("Erreur de connexion.");
      }
    }

    init();
  }, []);

  async function chargerInfos() {
    try {
      setErreur("");

      if (!state.contract || !state.web3 || !state.account) {
        setErreur("Contrat non chargé.");
        return;
      }

      const info = await state.contract.methods.afficheInfos().call();
      const xy = await state.contract.methods.afficheXY().call();
      const lola = await state.contract.methods.afficheLoLa().call();
      const surf = await state.contract.methods.surface().call();

      setInfos(info);
      setCoords(`x = ${xy[0]}, y = ${xy[1]}`);
      setDimensions(`longueur = ${lola[0]}, largeur = ${lola[1]}`);
      setSurface(surf.toString());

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
      setErreur("Erreur lors du chargement des données.");
    }
  }

  return (
    <div>
      <div className="hero">
        <h2>Exercice 7 : Rectangle</h2>
        <p className="hero-mini">
          Découverte de l’héritage et de la programmation orientée objet en Solidity.
        </p>
      </div>

      <div className="page-card">
        <h2 className="section-title">Informations du rectangle</h2>

        <div className="button-row">
          <button onClick={chargerInfos}>Afficher les informations</button>
        </div>

        {infos && <div className="result-box">Infos : {infos}</div>}
        {coords && <div className="result-box">Coordonnées : {coords}</div>}
        {dimensions && <div className="result-box">Dimensions : {dimensions}</div>}
        {surface && <div className="result-box">Surface : {surface}</div>}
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

export default Ex7;