// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC721/ERC721.sol";
import "@openzeppelin/contracts/token/ERC721/extensions/ERC721Burnable.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/Counters.sol";
import "@openzeppelin/contracts/utils/Strings.sol";

/**
 * @title SimpleNFT
 * @dev A simplified ERC-721 NFT contract with cleaner inheritance
 */
contract SimpleNFT is ERC721, ERC721Burnable, Ownable {
    using Counters for Counters.Counter;
    
    // Token ID counter
    Counters.Counter private _tokenIdCounter;
    
    // Token URI mapping
    mapping(uint256 => string) private _tokenURIs;
    
    // Configuration
    uint256 public maxSupply;
    uint256 public mintPrice;
    uint256 public maxPerWallet;
    string public baseURI;
    
    // Tracking
    mapping(address => uint256) public mintedPerWallet;
    bool public paused = false;
    
    // Events
    event NFTMinted(address indexed to, uint256 indexed tokenId);
    event BaseURIUpdated(string newBaseURI);
    event MintPriceUpdated(uint256 newPrice);
    event ContractPaused(bool isPaused);
    event Withdrawal(address indexed to, uint256 amount);
    
    constructor(
        string memory name_,
        string memory symbol_,
        string memory baseURI_,
        uint256 maxSupply_,
        uint256 mintPrice_,
        uint256 maxPerWallet_
    ) ERC721(name_, symbol_) Ownable(msg.sender) {
        baseURI = baseURI_;
        maxSupply = maxSupply_;
        mintPrice = mintPrice_;
        maxPerWallet = maxPerWallet_;
    }
    
    modifier whenNotPaused() {
        require(!paused, "Contract is paused");
        _;
    }
    
    /**
     * @dev Public mint function
     */
    function mintNFT(address to, string memory uri) 
        public 
        payable 
        whenNotPaused 
        returns (uint256) 
    {
        require(msg.value >= mintPrice, "Insufficient payment");
        require(
            maxSupply == 0 || _tokenIdCounter.current() < maxSupply, 
            "Max supply reached"
        );
        require(
            maxPerWallet == 0 || mintedPerWallet[to] < maxPerWallet,
            "Max per wallet exceeded"
        );
        
        uint256 tokenId = _tokenIdCounter.current();
        _tokenIdCounter.increment();
        
        _safeMint(to, tokenId);
        _setTokenURI(tokenId, uri);
        
        mintedPerWallet[to]++;
        
        emit NFTMinted(to, tokenId);
        
        // Refund excess payment
        if (msg.value > mintPrice) {
            payable(msg.sender).transfer(msg.value - mintPrice);
        }
        
        return tokenId;
    }
    
    /**
     * @dev Batch mint (owner only)
     */
    function batchMintNFT(address to, string[] memory uris) 
        external 
        onlyOwner 
    {
        require(
            maxSupply == 0 || _tokenIdCounter.current() + uris.length <= maxSupply,
            "Would exceed max supply"
        );
        
        for (uint256 i = 0; i < uris.length; i++) {
            uint256 tokenId = _tokenIdCounter.current();
            _tokenIdCounter.increment();
            
            _safeMint(to, tokenId);
            _setTokenURI(tokenId, uris[i]);
            
            emit NFTMinted(to, tokenId);
        }
    }
    
    /**
     * @dev Airdrop to multiple addresses (owner only)
     */
    function airdrop(address[] memory recipients, string[] memory uris)
        external
        onlyOwner
    {
        require(recipients.length == uris.length, "Arrays length mismatch");
        require(
            maxSupply == 0 || _tokenIdCounter.current() + recipients.length <= maxSupply,
            "Would exceed max supply"
        );
        
        for (uint256 i = 0; i < recipients.length; i++) {
            uint256 tokenId = _tokenIdCounter.current();
            _tokenIdCounter.increment();
            
            _safeMint(recipients[i], tokenId);
            _setTokenURI(tokenId, uris[i]);
            
            emit NFTMinted(recipients[i], tokenId);
        }
    }
    
    /**
     * @dev Total supply
     */
    function totalSupply() public view returns (uint256) {
        return _tokenIdCounter.current();
    }
    
    /**
     * @dev Set base URI (owner only)
     */
    function setBaseURI(string memory baseURI_) external onlyOwner {
        baseURI = baseURI_;
        emit BaseURIUpdated(baseURI_);
    }
    
    /**
     * @dev Set mint price (owner only)
     */
    function setMintPrice(uint256 newPrice) external onlyOwner {
        mintPrice = newPrice;
        emit MintPriceUpdated(newPrice);
    }
    
    /**
     * @dev Set max per wallet (owner only)
     */
    function setMaxPerWallet(uint256 newMax) external onlyOwner {
        maxPerWallet = newMax;
    }
    
    /**
     * @dev Pause/unpause (owner only)
     */
    function setPaused(bool _paused) external onlyOwner {
        paused = _paused;
        emit ContractPaused(_paused);
    }
    
    /**
     * @dev Update token URI (owner only)
     */
    function updateTokenURI(uint256 tokenId, string memory uri) 
        external 
        onlyOwner 
    {
        require(ownerOf(tokenId) != address(0), "Token does not exist");
        _setTokenURI(tokenId, uri);
    }
    
    /**
     * @dev Withdraw funds (owner only)
     */
    function withdraw() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        
        payable(owner()).transfer(balance);
        emit Withdrawal(owner(), balance);
    }
    
    /**
     * @dev Emergency withdraw (owner only)
     */
    function emergencyWithdraw(address payable recipient) external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "No funds to withdraw");
        require(recipient != address(0), "Invalid recipient");
        
        recipient.transfer(balance);
        emit Withdrawal(recipient, balance);
    }
    
    // Internal functions
    
    function _baseURI() internal view override returns (string memory) {
        return baseURI;
    }
    
    function _setTokenURI(uint256 tokenId, string memory uri) internal {
        _tokenURIs[tokenId] = uri;
    }
    
    function tokenURI(uint256 tokenId) 
        public 
        view 
        override 
        returns (string memory) 
    {
        require(ownerOf(tokenId) != address(0), "Token does not exist");
        
        string memory _tokenURI = _tokenURIs[tokenId];
        string memory base = _baseURI();
        
        // If both are set, concatenate
        if (bytes(base).length > 0 && bytes(_tokenURI).length > 0) {
            return string(abi.encodePacked(base, _tokenURI));
        }
        
        // If only token URI is set
        if (bytes(_tokenURI).length > 0) {
            return _tokenURI;
        }
        
        // If only base URI is set
        if (bytes(base).length > 0) {
            return string(abi.encodePacked(base, Strings.toString(tokenId)));
        }
        
        return "";
    }
}
