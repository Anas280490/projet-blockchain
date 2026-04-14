const Exercice1_Somme = artifacts.require("Exercice1_Somme");

module.exports = function(deployer) {
    deployer.deploy(Exercice1_Somme, 10, 20);
};