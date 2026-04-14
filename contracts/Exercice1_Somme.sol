// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract Exercice1_Somme {
    uint public a;
    uint public b;

    constructor(uint _a, uint _b) {
        a = _a;
        b = _b;
    }

    function addition1() public view returns (uint) {
        return a + b;
    }

    function addition2(uint x, uint y) public pure returns (uint) {
        return x + y;
    }

    function setValeurs(uint _a, uint _b) public {
        a = _a;
        b = _b;
    }
}