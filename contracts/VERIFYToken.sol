
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract VERIFYToken is ERC20, Ownable {
    constructor(address initialOwner) ERC20("Transparently Verification Token", "VERIFY") Ownable(initialOwner) {
        // VERIFY tokens are minted based on verified transparency actions, not initial supply
    }

    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}

