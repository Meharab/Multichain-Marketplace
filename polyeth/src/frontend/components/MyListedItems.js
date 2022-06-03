import { useState, useEffect } from 'react'
import { ethers } from "ethers"
import { Row, Col, Card } from 'react-bootstrap'

function renderSoldItems(items, coin) {
  return (
    <>
      <h2>Sold</h2>
      <Row xs={1} md={2} lg={4} className="g-4 py-3">
        {items.map((item, idx) => (
          <Col key={idx} className="overflow-hidden">
            <Card>
              <Card.Img variant="top" src={item.image} />
              <Card.Footer>
                For {ethers.utils.formatEther(item.totalPrice)} {coin} - Recieved {ethers.utils.formatEther(item.price)} {coin}
              </Card.Footer>
            </Card>
          </Col>
        ))}
      </Row>
    </>
  )
}
export default function MyListedItems({ marketplace, nft, account, coin }) {
  const [loading, setLoading] = useState(true)
  const [listedItems, setListedItems] = useState([])
  const [soldItems, setSoldItems] = useState([])

  const loadListedItems = async () => {
    const itemCount = await marketplace.itemCount()
    console.log("marketplace.itemCount", itemCount)
    let listedItems = []
    console.log("listedItems[]", listedItems)
    let soldItems = []
    console.log("soldItems[]", soldItems)
    for (let indx = 1; indx <= itemCount; indx++) {
      const i = await marketplace.items(indx)
      console.log("marketplace.items(indx)", i)
      if (i.seller.toLowerCase() === account) {
        const uri = await nft.tokenURI(i.tokenId)
        console.log("uri url from nft contract(nft.tokenURI(i.tokenId))", uri)  
        const response = await fetch(uri)
        console.log("uri to fetch the nft metadata stored on ipfs(fetch(uri))", response)
        const metadata = await response.json()
        console.log("response.json()", metadata)
        const totalPrice = await marketplace.getTotalPrice(i.itemId)
        console.log("total price of item (item price + fee) (marketplace.getTotalPrice(i.itemId))", totalPrice)
        let item = { totalPrice, price: i.price, itemId: i.itemId, name: metadata.name, description: metadata.description,
          image: metadata.image }
          console.log("listed item object", item)
        listedItems.push(item)
        console.log("listedItems.push(item)", listedItems)
        if (i.sold) soldItems.push(item)
        console.log("listed item to sold items array if sold((i.sold) soldItems.push(item))", soldItems)
      }
    }
    setLoading(false)
    console.log("setLoading", loading)
    setListedItems(listedItems)
    console.log("setListedItems", listedItems)
    setSoldItems(soldItems)
    console.log("setSoldItems", soldItems)
  }
  useEffect(() => {
    loadListedItems()
  }, [])
  if (loading) return (
    <main style={{ padding: "1rem 0" }}>
      <h2>Loading...</h2>
    </main>
  )
  
  return (
    <div className="flex justify-center">
      {listedItems.length > 0 ?
        <div className="px-5 py-3 container">
            <h2>Listed</h2>
          <Row xs={1} md={2} lg={4} className="g-4 py-3">
            {listedItems.map((item, idx) => (
              <Col key={idx} className="overflow-hidden">
                <Card>
                  <Card.Img variant="top" src={item.image} />
                  <Card.Footer>{ethers.utils.formatEther(item.totalPrice)} {coin} </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
            {soldItems.length > 0 && renderSoldItems(soldItems, coin)}
        </div>
        : (
          <main style={{ padding: "1rem 0" }}>
            <h2>No listed assets</h2>
          </main>
        )}
    </div>
  );
}