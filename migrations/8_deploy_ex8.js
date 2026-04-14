const Exercice8_Payment = artifacts.require("Exercice8_Payment");

module.exports = function (deployer) {
  deployer.deploy(Exercice8_Payment, "0xf97FC0c7BCC33FBA57ec93759F97dee49a25221A");
};
