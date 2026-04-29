// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "./TRANSToken.sol";
import "./VERIFYToken.sol";
import "./IMPACTToken.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract TransparentlyCore is Ownable {
    TRANSToken public transToken;
    VERIFYToken public verifyToken;
    IMPACTToken public impactToken;

    struct Organization {
        address orgAddress;
        string name;
        uint256 transparencyScore;
        uint256 tier;
        bool exists;
    }

    mapping(address => Organization) public organizations;
    address[] public organizationAddresses;

    event OrganizationRegistered(address indexed orgAddress, string name);
    event TransparencyScoreUpdated(address indexed orgAddress, uint256 newScore, uint256 newTier);
    event TokensDistributed(address indexed recipient, uint256 transAmount, uint256 verifyAmount, uint256 impactAmount);

    constructor(address initialOwner) Ownable(initialOwner) {
        transToken = new TRANSToken(initialOwner);
        verifyToken = new VERIFYToken(initialOwner);
        impactToken = new IMPACTToken(initialOwner);
    }

    function registerOrganization(address orgAddress, string memory name) public onlyOwner {
        require(!organizations[orgAddress].exists, "Organization already registered");
        organizations[orgAddress] = Organization(orgAddress, name, 0, 0, true);
        organizationAddresses.push(orgAddress);
        emit OrganizationRegistered(orgAddress, name);
    }

    function updateTransparencyScore(address orgAddress, uint256 newScore) public onlyOwner {
        require(organizations[orgAddress].exists, "Organization not registered");
        organizations[orgAddress].transparencyScore = newScore;
        organizations[orgAddress].tier = calculateTier(newScore);
        emit TransparencyScoreUpdated(orgAddress, newScore, organizations[orgAddress].tier);
    }

    function calculateTier(uint256 score) internal pure returns (uint256) {
        if (score >= 90) return 4; // Platinum
        if (score >= 70) return 3; // Gold
        if (score >= 50) return 2; // Silver
        if (score >= 30) return 1; // Bronze
        return 0; // Unranked
    }

    function distributeTokens(address recipient, uint256 transAmount, uint256 verifyAmount, uint256 impactAmount) public onlyOwner {
        transToken.mint(recipient, transAmount);
        verifyToken.mint(recipient, verifyAmount);
        impactToken.mint(recipient, impactAmount);
        emit TokensDistributed(recipient, transAmount, verifyAmount, impactAmount);
    }

    function getOrganizationCount() public view returns (uint256) {
        return organizationAddresses.length;
    }

    function getOrganizationAddress(uint256 index) public view returns (address) {
        return organizationAddresses[index];
    }
}

