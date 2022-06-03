import { useState, useEffect } from 'react'
import { ethers } from "ethers"
import { Row, Col, Card, Button } from 'react-bootstrap'

const Home = ({ marketplace, nft, coin }) => {
  const [loading, setLoading] = useState(true)
  const [items, setItems] = useState([])

  const loadMarketplaceItems = async () => {
    const itemCount = await marketplace.itemCount()
    console.log("marketplace.itemCount()", itemCount)
    let items = []
    console.log("items[]", items)
    for (let i = 1; i <= itemCount; i++) {
      const item = await marketplace.items(i)
      console.log("marketplace.items(i)", item)
      if (!item.sold) {
        const uri = await nft.tokenURI(item.tokenId)
        console.log("nft.tokenURI(item.tokenId)", uri)
        const response = await fetch(uri)
        console.log("fetch(uri)", response)
        const metadata = await response.json()
        console.log("response.json()", metadata)
        const totalPrice = await marketplace.getTotalPrice(item.itemId)
        console.log("marketplace.getTotalPrice(item.itemId)", totalPrice)
        items.push({ totalPrice, itemId: item.itemId, seller: item.seller, name: metadata.name, 
          description: metadata.description, image: metadata.image })
        console.log("items.push", items)
      }
    }
    setLoading(false)
    console.log("setLoading", loading)
    setItems(items)
    console.log("setItems(items)", items)
  }
  const buyMarketItem = async (item) => {
    await (await marketplace.purchaseItem(item.itemId, { value: item.totalPrice })).wait()
    loadMarketplaceItems()
  }
  useEffect(() => {
    loadMarketplaceItems()
  }, [])
  if (loading) return (
    <main style={{ padding: "1rem 0" }}>
      <h2>Loading...</h2>
    </main>
  )
  
  return (
    <div className="flex justify-center">
      {items.length > 0 ?
        <div className="px-5 container">
          <Row xs={1} md={2} lg={4} className="g-4 py-5">
            {items.map((item, idx) => (
              <Col key={idx} className="overflow-hidden">
                <Card>
                  <Card.Img variant="top" src={item.image} />
                  <Card.Body color="secondary">
                    <Card.Title>{item.name}</Card.Title>
                    <Card.Text>{item.description}</Card.Text>
                  </Card.Body>
                  <Card.Footer>
                    <div className='d-grid'>
                      <Button onClick={() => buyMarketItem(item)} variant="primary" size="lg">
                        Buy for {ethers.utils.formatEther(item.totalPrice)} {coin}
                      </Button>
                    </div>
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
        </div>
        : (
          <main style={{ padding: "1rem 0" }}>
            <h2>No listed assets</h2>
          </main>
        )}
    </div>
  );
}
export default Home