import { useState } from 'react'
import { Spinner } from 'react-bootstrap'
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navigation from './Navbar';
import Home from './Home.js'
import Create from './Create.js'
import MyListedItems from './MyListedItems.js'
import MyPurchases from './MyPurchases.js'
import './App.css'
import { ethers } from "ethers"
import MarketplaceAbi from '../contractsData/Marketplace.json'
import MarketplaceAddress from '../contractsData/Marketplace-address.json'
import MarketplacePolyAddress from '../contractsData/Marketplace-polyaddress.json';
import NFTAbi from '../contractsData/NFT.json'
import NFTAddress from '../contractsData/NFT-address.json'
import NFTPolyAddress from '../contractsData/NFT-polyaddress.json';

function App() {
  const [loading, setLoading] = useState(true)
  const [account, setAccount] = useState(null)
  const [nft, setNFT] = useState({})
  const [marketplace, setMarketplace] = useState({})
  const [coin, setCoin] = useState("")

  const web3Handler = async () => {
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    console.log("window.ethereum.request({ method: 'eth_requestAccounts' })", accounts)
    setAccount(accounts[0])
    console.log("setAccount", account)
    const provider = new ethers.providers.Web3Provider(window.ethereum)
    console.log("ethers.providers.Web3Provider(window.ethereum)", provider)
    const signer = provider.getSigner()
    console.log("provider.getSigner()", signer)
    window.ethereum.on('chainChanged', (chainId) => {
      window.location.reload();
    })
    window.ethereum.on('accountsChanged', async function (accounts) {
      window.location.reload();
      setAccount(accounts[0])
      console.log("event accountsChanged", accounts[0])
      await web3Handler()
    })
    loadContracts(signer, provider)
  }
  const loadContracts = async (signer, provider) => {
    const network = await provider.getNetwork();
    console.log("await provider.getNetwork()", network)
    const chainId = network.chainId;
    console.log("chainId", chainId)
    let marketAdd, nftAdd;
    console.log(chainId);
    if (chainId === 4) {
      marketAdd = MarketplaceAddress.address;
      console.log("marketplaceAddress", marketAdd)
      nftAdd = NFTAddress.address;
      console.log("nftAddress", nftAdd)
      setCoin("ETH")
      console.log("setCoin", coin)
    }
    if (chainId === 80001) {
      marketAdd = MarketplacePolyAddress.address;
      console.log("marketplaceAddress", marketAdd)
      nftAdd = NFTPolyAddress.address;
      console.log("nftAddress", nftAdd)
      setCoin("MATIC")
      console.log("setCoin", coin)
    }
    const marketplace = new ethers.Contract(marketAdd, MarketplaceAbi.abi, signer)
    setMarketplace(marketplace)
    console.log("ethers.Contract(marketAdd, MarketplaceAbi.abi, signer)", marketplace)
    const nft = new ethers.Contract(nftAdd, NFTAbi.abi, signer)
    setNFT(nft)
    console.log("ethers.Contract(nftAdd, NFTAbi.abi, signer)", nft)
    setLoading(false)
    console.log("setLoading", loading)
  }

  return (
    <BrowserRouter>
      <div className="App">
        <>
          <Navigation web3Handler={web3Handler} account={account} />
        </>
        <div>
          {loading ? (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '80vh' }}>
              <Spinner animation="border" style={{ display: 'flex' }} />
              <p className='mx-3 my-0'>Awaiting Metamask Connection...</p>
            </div>
          ) : (
            <Routes>
              <Route path="/" element={
                <Home marketplace={marketplace} nft={nft} coin={coin} />
              } />
              <Route path="/create" element={
                <Create marketplace={marketplace} nft={nft} coin={coin} />
              } />
              <Route path="/my-listed-items" element={
                <MyListedItems marketplace={marketplace} nft={nft} account={account} coin={coin} />
              } />
              <Route path="/my-purchases" element={
                <MyPurchases marketplace={marketplace} nft={nft} account={account} coin={coin} />
              } />
            </Routes>
          )}
        </div>
      </div>
    </BrowserRouter>
  );
}
export default App;
