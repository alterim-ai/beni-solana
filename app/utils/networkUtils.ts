export const BSC_MAINNET_CHAIN_ID = 56;

export const BSC_MAINNET_CONFIG = {
  chainId: `0x${BSC_MAINNET_CHAIN_ID.toString(16)}`, // 0x38
  chainName: "BNB Smart Chain",
  nativeCurrency: {
    name: "BNB",
    symbol: "BNB",
    decimals: 18,
  },
  rpcUrls: ["https://bsc-dataseed1.binance.org"],
  blockExplorerUrls: ["https://bscscan.com"],
};

export const checkIfBNBMainnet = async (): Promise<boolean> => {
  if (typeof window === "undefined" || !window.ethereum) {
    return false;
  }

  try {
    const chainId = await window.ethereum.request({ method: "eth_chainId" });
    return parseInt(chainId, 16) === BSC_MAINNET_CHAIN_ID;
  } catch (error) {
    console.error("Error checking network:", error);
    return false;
  }
};

export const switchToBNBMainnet = async (): Promise<boolean> => {
  if (typeof window === "undefined" || !window.ethereum) {
    throw new Error("No wallet detected");
  }

  try {
    // Try to switch to BNB mainnet
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: BSC_MAINNET_CONFIG.chainId }],
    });
    return true;
  } catch (switchError: any) {
    // If the chain hasn't been added to the user's wallet, add it
    if (switchError.code === 4902) {
      try {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [BSC_MAINNET_CONFIG],
        });
        return true;
      } catch (addError) {
        console.error("Error adding BNB mainnet:", addError);
        throw new Error("Failed to add BNB mainnet to wallet");
      }
    } else {
      console.error("Error switching to BNB mainnet:", switchError);
      throw new Error("Failed to switch to BNB mainnet");
    }
  }
};

export const ensureBNBMainnet = async (): Promise<void> => {
  const isOnBNB = await checkIfBNBMainnet();
  
  if (!isOnBNB) {
    await switchToBNBMainnet();
  }
};