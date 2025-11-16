import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Alert } from 'react-bootstrap';
import axios from 'axios';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/products?page=1&limit=6');
      setProducts(response.data.products);
      setLoading(false);
    } catch (err) {
      setError('Failed to load products');
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <div>Loading...</div>
      </Container>
    );
  }

  return (
    <Container>
      <Row className="mt-4">
        <Col>
          <div className="text-center mb-5">
            <h1>Welcome to Import & Export Business Platform</h1>
            <p className="lead">
              Streamline your product listing, order management, and customer interactions
            </p>
          </div>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={4}>
          <Card className="h-100">
            <Card.Body className="text-center">
              <Card.Title>Product Management</Card.Title>
              <Card.Text>
                Easily list and manage your import/export products with detailed specifications.
              </Card.Text>
              <Button as={Link} to="/products" variant="primary">
                View Products
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="h-100">
            <Card.Body className="text-center">
              <Card.Title>Order Processing</Card.Title>
              <Card.Text>
                Efficiently manage orders from placement to delivery with real-time tracking.
              </Card.Text>
              <Button as={Link} to="/orders" variant="primary">
                Manage Orders
              </Button>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="h-100">
            <Card.Body className="text-center">
              <Card.Title>Customer Portal</Card.Title>
              <Card.Text>
                Provide customers with easy access to products, order history, and support.
              </Card.Text>
              <Button as={Link} to="/register" variant="primary">
                Get Started
              </Button>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        <Col>
          <h2 className="mb-4">Featured Products</h2>
          {error && <Alert variant="danger">{error}</Alert>}
          <Row>
            {products.map((product) => (
              <Col md={4} key={product._id} className="mb-4">
                <Card className="h-100">
                  {product.images && product.images.length > 0 && (
                    <Card.Img
                      variant="top"
                      src={product.images[0]}
                      alt={product.name}
                      style={{ height: '200px', objectFit: 'cover' }}
                    />
                  )}
                  <Card.Body>
                    <Card.Title>{product.name}</Card.Title>
                    <Card.Text>
                      {product.description.substring(0, 100)}...
                    </Card.Text>
                    <Card.Text>
                      <strong>${product.price}</strong> | {product.category}
                    </Card.Text>
                    <Button as={Link} to={`/products/${product._id}`} variant="primary">
                      View Details
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </Col>
      </Row>
    </Container>
  );
};

export default Home;
