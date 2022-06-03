import { useState, useEffect } from 'react'
import { ethers } from "ethers"
import { Row, Col, Card } from 'react-bootstrap'

export default function MyPurchases({ marketplace, nft, account, coin }) {
  const [loading, setLoading] = useState(true)
  const [purchases, setPurchases] = useState([])

  const loadPurchasedItems = async () => {
    const filter = await marketplace.filters.Bought(null,null,null,null,null,account)
    console.log("Fetching purchased items from marketplace by quering Offered events with the buyer set as the use(filter)", filter)
    let results
    results = await marketplace.queryFilter(filter)
    console.log("marketplace.queryFilter(filter)", results)
    const purchases = await Promise.all(results.map(async i => {
      console.log("Fetching metadata of each nft and add that to listedItem object.")
      i = i.args
      console.log("fetching arguments from each result", i)
      const uri = await nft.tokenURI(i.tokenId)
      console.log("uri url from nft contract(nft.tokenURI(i.tokenId))", uri)
      const response = await fetch(uri)
      console.log("uri to fetch the nft metadata stored on ipfs(fetch(uri))", response)
      const metadata = await response.json()
      console.log("response.json() -> metadata", metadata)
      const totalPrice = await marketplace.getTotalPrice(i.itemId)
      console.log("total price of item (item price + fee)", totalPrice)
      let purchasedItem = { totalPrice, price: i.price, itemId: i.itemId, name: metadata.name, description: metadata.description,
        image: metadata.image }
      console.log("listed item object -> purchasedItem", purchasedItem)
      return purchasedItem
    }))
    setLoading(false)
    console.log("setLoading", loading)
    setPurchases(purchases)
    console.log("setPurchases", purchases)
  }
  useEffect(() => {
    loadPurchasedItems()
  }, [])
  if (loading) return (
    <main style={{ padding: "1rem 0" }}>
      <h2>Loading...</h2>
    </main>
  )
  
  return (
    <div className="flex justify-center">
      {purchases.length > 0 ?
        <div className="px-5 container">
          <Row xs={1} md={2} lg={4} className="g-4 py-5">
            {purchases.map((item, idx) => (
              <Col key={idx} className="overflow-hidden">
                <Card>
                  <Card.Img variant="top" src={item.image} />
                  <Card.Footer>{ethers.utils.formatEther(item.totalPrice)} {coin} </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
        : (
          <main style={{ padding: "1rem 0" }}>
            <h2>No purchases</h2>
          </main>
        )}
    </div>
  );
}