const Rectangle = artifacts.require("Rectangle");

module.exports = function (deployer) {
  deployer.deploy(Rectangle, 1, 2, 10, 5);
};
