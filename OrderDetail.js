import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Alert, Badge, Table } from 'react-bootstrap';
import axios from 'axios';

const OrderDetail = () => {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [user, setUser] = useState(null);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      setUser(JSON.parse(userData));
    }
    fetchOrder();
  }, [id]);

  const fetchOrder = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token');
      const response = await axios.get(`http://localhost:5000/api/orders/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrder(response.data.order);
      setLoading(false);
    } catch (err) {
      setError('Failed to load order details');
      setLoading(false);
    }
  };

  const getStatusBadgeVariant = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'confirmed': return 'info';
      case 'processing': return 'primary';
      case 'shipped': return 'secondary';
      case 'delivered': return 'success';
      case 'cancelled': return 'danger';
      default: return 'secondary';
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:5000/api/orders/${id}/status`, { status: newStatus }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Refresh order data
      fetchOrder();
      alert('Order status updated successfully!');
    } catch (err) {
      alert('Failed to update order status: ' + (err.response?.data?.message || 'Unknown error'));
    }
  };

  const handleCancelOrder = async () => {
    if (window.confirm('Are you sure you want to cancel this order?')) {
      try {
        const token = localStorage.getItem('token');
        await axios.put(`http://localhost:5000/api/orders/${id}/cancel`, {}, {
          headers: { Authorization: `Bearer ${token}` }
        });
        fetchOrder();
        alert('Order cancelled successfully!');
      } catch (err) {
        alert('Failed to cancel order: ' + (err.response?.data?.message || 'Unknown error'));
      }
    }
  };

  if (loading) {
    return (
      <Container className="text-center mt-5">
        <div>Loading order details...</div>
      </Container>
    );
  }

  if (error || !order) {
    return (
      <Container className="mt-5">
        <Alert variant="danger">{error || 'Order not found'}</Alert>
      </Container>
    );
  }

  return (
    <Container>
      <Row className="mt-4">
        <Col>
          <h1>Order #{order.orderNumber}</h1>
        </Col>
      </Row>

      <Row className="mb-4">
        <Col md={8}>
          <Card>
            <Card.Header>
              <h5>Order Information</h5>
            </Card.Header>
            <Card.Body>
              <Row className="mb-3">
                <Col md={6}>
                  <strong>Order Date:</strong> {new Date(order.orderDate).toLocaleDateString()}
                </Col>
                <Col md={6}>
                  <strong>Status:</strong>{' '}
                  <Badge bg={getStatusBadgeVariant(order.status)}>
                    {order.status}
                  </Badge>
                </Col>
              </Row>

              <Row className="mb-3">
                <Col md={6}>
                  <strong>Total Amount:</strong> ${order.totalAmount?.toFixed(2)}
                </Col>
                <Col md={6}>
                  <strong>Payment Method:</strong> {order.paymentMethod}
                </Col>
              </Row>

              {user?.role === 'admin' && (
                <Row className="mb-3">
                  <Col md={6}>
                    <strong>Customer:</strong> {order.customer?.username}
                  </Col>
                  <Col md={6}>
                    <strong>Email:</strong> {order.customer?.email}
                  </Col>
                </Row>
              )}
            </Card.Body>
          </Card>

          <Card className="mt-4">
            <Card.Header>
              <h5>Items</h5>
            </Card.Header>
            <Card.Body>
              <Table responsive>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {order.items?.map((item, index) => (
                    <tr key={index}>
                      <td>{item.product?.name || 'Product not found'}</td>
                      <td>{item.quantity}</td>
                      <td>${item.price?.toFixed(2)}</td>
                      <td>${(item.quantity * item.price)?.toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        <Col md={4}>
          <Card>
            <Card.Header>
              <h5>Shipping Address</h5>
            </Card.Header>
            <Card.Body>
              {order.shippingAddress ? (
                <div>
                  <p>{order.shippingAddress.street}</p>
                  <p>
                    {order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.zipCode}
                  </p>
                  <p>{order.shippingAddress.country}</p>
                </div>
              ) : (
                <p>No shipping address provided</p>
              )}
            </Card.Body>
          </Card>

          {user?.role === 'admin' && order.status !== 'cancelled' && order.status !== 'delivered' && (
            <Card className="mt-4">
              <Card.Header>
                <h5>Admin Actions</h5>
              </Card.Header>
              <Card.Body>
                <div className="d-grid gap-2">
                  {order.status === 'pending' && (
                    <Button
                      variant="success"
                      onClick={() => handleStatusUpdate('confirmed')}
                    >
                      Confirm Order
                    </Button>
                  )}
                  {order.status === 'confirmed' && (
                    <Button
                      variant="primary"
                      onClick={() => handleStatusUpdate('processing')}
                    >
                      Start Processing
                    </Button>
                  )}
                  {order.status === 'processing' && (
                    <Button
                      variant="info"
                      onClick={() => handleStatusUpdate('shipped')}
                    >
                      Mark as Shipped
                    </Button>
                  )}
                  {order.status === 'shipped' && (
                    <Button
                      variant="success"
                      onClick={() => handleStatusUpdate('delivered')}
                    >
                      Mark as Delivered
                    </Button>
                  )}
                </div>
              </Card.Body>
            </Card>
          )}

          {user && order.customer?._id === user._id && order.status === 'pending' && (
            <Card className="mt-4">
              <Card.Header>
                <h5>Order Actions</h5>
              </Card.Header>
              <Card.Body>
                <Button variant="danger" onClick={handleCancelOrder}>
                  Cancel Order
                </Button>
              </Card.Body>
            </Card>
          )}
        </Col>
      </Row>
    </Container>
  );
};

export default OrderDetail;
