import Web3 from "web3";

const getWeb3 = async () => {
  if (!window.ethereum) {
    throw new Error("MetaMask non détecté");
  }

  const web3 = new Web3(window.ethereum);

  await window.ethereum.request({
    method: "eth_requestAccounts",
  });

  return web3;
};

export default getWeb3;