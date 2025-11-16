import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Alert, Form, Modal } from 'react-bootstrap';
import axios from 'axios';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderData, setOrderData] = useState({
    quantity: 1,
    shippingAddress: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    paymentMethod: 'credit_card'
  });

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    fetchProduct();
  }, [id]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/products/${id}`);
      setProduct(response.data.product);
      setLoading(false);
    } catch (err) {
      setError('Failed to load product');
      setLoading(false);
    }
  };

  const handleOrderSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const orderPayload = {
        items: [{
          product: product._id,
          quantity: orderData.quantity,
          price: product.price
        }],
        shippingAddress: orderData.shippingAddress,
        paymentMethod: orderData.paymentMethod
      };

      await axios.post('http://localhost:5000/api/orders', orderPayload, {
        headers: { Authorization: `Bearer ${token}` }
      });

      alert('Order placed successfully!');
      setShowOrderModal(false);
      navigate('/orders');
    } catch (err) {
      alert('Failed to place order: ' + (err.response?.data?.message || 'Unknown error'));
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setOrderData({
        ...orderData,
        [parent]: {
          ...orderData[parent],
          [child]: value
        }
      });
    } else {
      setOrderData({
        ...orderData,
        [name]: value
      });
    }
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <div>Loading product...</div>
      </Container>
    );
  }

  if (error || !product) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">{error || 'Product not found'}</Alert>
      </Container>
    );
  }

  return (
    <Container>
      <Row className="mt-4">
        <Col md={6}>
          {product.images && product.images.length > 0 ? (
            <Card.Img
              src={product.images[0]}
              alt={product.name}
              style={{ width: '100%', height: '400px', objectFit: 'cover' }}
            />
          ) : (
            <div
              className="bg-light d-flex align-items-center justify-content-center"
              style={{ height: '400px' }}
            >
              <span className="text-muted">No image available</span>
            </div>
          )}
        </Col>
        <Col md={6}>
          <Card>
            <Card.Body>
              <Card.Title as="h2">{product.name}</Card.Title>
              <Card.Text className="lead">${product.price}</Card.Text>
              <Card.Text>{product.description}</Card.Text>

              <Row className="mb-3">
                <Col sm={6}>
                  <strong>Category:</strong> {product.category}
                </Col>
                <Col sm={6}>
                  <strong>Stock:</strong> {product.quantity} {product.unit}
                </Col>
              </Row>

              <Row className="mb-3">
                <Col sm={6}>
                  <strong>Origin:</strong> {product.originCountry}
                </Col>
                <Col sm={6}>
                  <strong>Currency:</strong> {product.currency}
                </Col>
              </Row>

              {product.supplier && (
                <div className="mb-3">
                  <strong>Supplier:</strong> {product.supplier.name}
                  {product.supplier.contact && ` (${product.supplier.contact})`}
                </div>
              )}

              {user && (
                <Button
                  variant="primary"
                  size="lg"
                  className="w-100"
                  onClick={() => setShowOrderModal(true)}
                  disabled={product.quantity <= 0}
                >
                  {product.quantity > 0 ? 'Place Order' : 'Out of Stock'}
                </Button>
              )}

              {!user && (
                <Alert variant="info">
                  Please <a href="/login">login</a> to place an order.
                </Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Order Modal */}
      <Modal show={showOrderModal} onHide={() => setShowOrderModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Place Order - {product.name}</Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleOrderSubmit}>
          <Modal.Body>
            <Row className="mb-3">
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Quantity</Form.Label>
                  <Form.Control
                    type="number"
                    name="quantity"
                    value={orderData.quantity}
                    onChange={handleInputChange}
                    min="1"
                    max={product.quantity}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group>
                  <Form.Label>Payment Method</Form.Label>
                  <Form.Select
                    name="paymentMethod"
                    value={orderData.paymentMethod}
                    onChange={handleInputChange}
                    required
                  >
                    <option value="credit_card">Credit Card</option>
                    <option value="bank_transfer">Bank Transfer</option>
                    <option value="paypal">PayPal</option>
                    <option value="cash_on_delivery">Cash on Delivery</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>

            <h5>Shipping Address</h5>
            <Row className="mb-3">
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Street Address</Form.Label>
                  <Form.Control
                    type="text"
                    name="shippingAddress.street"
                    value={orderData.shippingAddress.street}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col md={4}>
                <Form.Group>
                  <Form.Label>City</Form.Label>
                  <Form.Control
                    type="text"
                    name="shippingAddress.city"
                    value={orderData.shippingAddress.city}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>State</Form.Label>
                  <Form.Control
                    type="text"
                    name="shippingAddress.state"
                    value={orderData.shippingAddress.state}
                    onChange={handleInputChange}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group>
                  <Form.Label>ZIP Code</Form.Label>
                  <Form.Control
                    type="text"
                    name="shippingAddress.zipCode"
                    value={orderData.shippingAddress.zipCode}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row className="mb-3">
              <Col md={12}>
                <Form.Group>
                  <Form.Label>Country</Form.Label>
                  <Form.Control
                    type="text"
                    name="shippingAddress.country"
                    value={orderData.shippingAddress.country}
                    onChange={handleInputChange}
                    required
                  />
                </Form.Group>
              </Col>
            </Row>

            <div className="border-top pt-3">
              <h6>Order Summary</h6>
              <p>Product: {product.name}</p>
              <p>Unit Price: ${product.price}</p>
              <p>Quantity: {orderData.quantity}</p>
              <p><strong>Total: ${(product.price * orderData.quantity).toFixed(2)}</strong></p>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={() => setShowOrderModal(false)}>
              Cancel
            </Button>
            <Button variant="primary" type="submit">
              Place Order
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>
    </Container>
  );
};

export default ProductDetail;
