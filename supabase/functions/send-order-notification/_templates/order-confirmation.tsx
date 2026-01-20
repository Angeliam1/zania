import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Preview,
  Section,
  Text,
  Row,
  Column,
  Hr,
} from 'npm:@react-email/components@0.0.22'
import * as React from 'npm:react@18.3.1'

interface OrderItem {
  name: string;
  quantity: number;
  price: number;
}

interface OrderConfirmationEmailProps {
  customerName: string;
  orderNumber: string;
  orderStatus: string;
  orderItems: OrderItem[];
  totalAmount: number;
  shippingAddress: string;
  estimatedDelivery?: string;
  deliveryCode?: string;
  trackingUrl?: string;
}

const getStatusMessage = (status: string, orderNumber: string): { heading: string; message: string } => {
  switch (status) {
    case 'confirmed':
      return {
        heading: '✓ Order Confirmed!',
        message: `Great news! Your order #${orderNumber} has been confirmed and our team is now preparing it for shipment.`
      };
    case 'processing':
      return {
        heading: '📦 Order Being Processed',
        message: `Your order #${orderNumber} is currently being processed and packaged with care.`
      };
    case 'shipped':
      return {
        heading: '🚚 Order Shipped!',
        message: `Exciting news! Your order #${orderNumber} has been shipped and is on its way to you.`
      };
    case 'out_for_delivery':
      return {
        heading: '🏃 Out for Delivery!',
        message: `Your order #${orderNumber} is out for delivery today! Please be available to receive your package.`
      };
    case 'delivered':
      return {
        heading: '🎉 Order Delivered!',
        message: `Your order #${orderNumber} has been successfully delivered. Thank you for shopping with us!`
      };
    case 'cancelled':
      return {
        heading: '❌ Order Cancelled',
        message: `Your order #${orderNumber} has been cancelled. If you have any questions, please contact our support team.`
      };
    default:
      return {
        heading: `Order Update - ${status.charAt(0).toUpperCase() + status.slice(1)}`,
        message: `Your order #${orderNumber} status has been updated to: ${status}`
      };
  }
};

const getStatusColor = (status: string): string => {
  switch (status) {
    case 'confirmed': return '#2563eb';
    case 'processing': return '#7c3aed';
    case 'shipped': return '#059669';
    case 'out_for_delivery': return '#ea580c';
    case 'delivered': return '#16a34a';
    case 'cancelled': return '#dc2626';
    default: return '#6b7280';
  }
};

export const OrderConfirmationEmail = ({
  customerName,
  orderNumber,
  orderStatus,
  orderItems,
  totalAmount,
  shippingAddress,
  estimatedDelivery,
  deliveryCode,
  trackingUrl,
}: OrderConfirmationEmailProps) => {
  const { heading, message } = getStatusMessage(orderStatus, orderNumber);
  const statusColor = getStatusColor(orderStatus);
  
  return (
    <Html>
      <Head />
      <Preview>{heading} - Order #{orderNumber}</Preview>
      <Body style={main}>
        <Container style={container}>
          {/* Header with Logo */}
          <Section style={headerSection}>
            <Text style={logoText}>Digital Den</Text>
            <Text style={tagline}>The Home of Electronics</Text>
          </Section>

          {/* Status Banner */}
          <Section style={{ ...statusBanner, backgroundColor: statusColor }}>
            <Heading style={h1White}>{heading}</Heading>
          </Section>
          
          <Text style={greeting}>Hello {customerName},</Text>
          
          <Text style={text}>{message}</Text>

          {/* Delivery Code Section */}
          {deliveryCode && orderStatus === 'out_for_delivery' && (
            <Section style={codeSection}>
              <Text style={codeLabel}>Your Delivery Verification Code:</Text>
              <Text style={codeValue}>{deliveryCode}</Text>
              <Text style={codeHint}>
                Share this code with the delivery person to confirm receipt of your order.
              </Text>
            </Section>
          )}

          {/* Estimated Delivery */}
          {estimatedDelivery && orderStatus !== 'delivered' && orderStatus !== 'cancelled' && (
            <Section style={deliverySection}>
              <Text style={deliveryLabel}>📅 Estimated Delivery</Text>
              <Text style={deliveryDate}>{estimatedDelivery}</Text>
            </Section>
          )}

          <Section style={orderSection}>
            <Heading style={h2}>Order Details</Heading>
            <Text style={orderNumberStyle}>Order #{orderNumber}</Text>
            
            <Hr style={divider} />
            
            {orderItems.map((item, index) => (
              <Row key={index} style={itemRow}>
                <Column style={{ width: '60%' }}>
                  <Text style={itemName}>{item.name}</Text>
                </Column>
                <Column style={{ width: '20%', textAlign: 'center' as const }}>
                  <Text style={text}>×{item.quantity}</Text>
                </Column>
                <Column style={{ width: '20%', textAlign: 'right' as const }}>
                  <Text style={text}>KES {(item.price * item.quantity).toLocaleString()}</Text>
                </Column>
              </Row>
            ))}
            
            <Hr style={divider} />
            
            <Row style={totalRow}>
              <Column style={{ width: '70%' }}>
                <Text style={totalLabel}>Total Amount</Text>
              </Column>
              <Column style={{ width: '30%', textAlign: 'right' as const }}>
                <Text style={totalAmount_style}>KES {totalAmount.toLocaleString()}</Text>
              </Column>
            </Row>
          </Section>

          <Section style={shippingSection}>
            <Heading style={h2}>📍 Shipping Address</Heading>
            <Text style={text}>{shippingAddress}</Text>
          </Section>

          {/* Track Order CTA */}
          {trackingUrl && orderStatus !== 'delivered' && orderStatus !== 'cancelled' && (
            <Section style={ctaSection}>
              <Text style={ctaText}>
                Track your order status anytime at:<br/>
                <a href={trackingUrl} style={ctaLink}>{trackingUrl}</a>
              </Text>
            </Section>
          )}

          {/* Support Section */}
          <Section style={supportSection}>
            <Text style={supportText}>
              Need help? Contact our support team via WhatsApp: <strong>+254 725 333 337</strong>
            </Text>
          </Section>

          <Hr style={footerDivider} />

          <Text style={footer}>
            Thank you for shopping with Digital Den!<br/>
            <strong style={{ color: '#D32F2F' }}>Digital Den</strong><br/>
            The Home of Electronics
          </Text>
        </Container>
      </Body>
    </Html>
  );
};

export default OrderConfirmationEmail

const main = {
  backgroundColor: '#f5f5f5',
  fontFamily: 'Arial, sans-serif',
}

const container = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  maxWidth: '600px',
  borderRadius: '8px',
  overflow: 'hidden',
}

const headerSection = {
  backgroundColor: '#D32F2F',
  padding: '20px',
  textAlign: 'center' as const,
}

const logoText = {
  color: '#ffffff',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '0',
}

const tagline = {
  color: 'rgba(255,255,255,0.9)',
  fontSize: '14px',
  margin: '5px 0 0 0',
}

const statusBanner = {
  padding: '30px 20px',
  textAlign: 'center' as const,
}

const h1White = {
  color: '#ffffff',
  fontSize: '24px',
  fontWeight: 'bold',
  margin: '0',
}

const h2 = {
  color: '#333',
  fontSize: '18px',
  fontWeight: 'bold',
  margin: '0 0 15px 0',
}

const greeting = {
  color: '#333',
  fontSize: '16px',
  margin: '25px 20px 15px 20px',
}

const text = {
  color: '#555',
  fontSize: '14px',
  margin: '10px 20px',
  lineHeight: '1.5',
}

const codeSection = {
  backgroundColor: '#fef3c7',
  border: '2px dashed #f59e0b',
  borderRadius: '8px',
  padding: '20px',
  margin: '20px',
  textAlign: 'center' as const,
}

const codeLabel = {
  color: '#92400e',
  fontSize: '14px',
  margin: '0 0 10px 0',
}

const codeValue = {
  color: '#92400e',
  fontSize: '32px',
  fontWeight: 'bold',
  fontFamily: 'monospace',
  letterSpacing: '4px',
  margin: '0',
}

const codeHint = {
  color: '#92400e',
  fontSize: '12px',
  margin: '10px 0 0 0',
}

const deliverySection = {
  backgroundColor: '#ecfdf5',
  borderLeft: '4px solid #059669',
  padding: '15px 20px',
  margin: '20px',
}

const deliveryLabel = {
  color: '#065f46',
  fontSize: '14px',
  fontWeight: 'bold',
  margin: '0',
}

const deliveryDate = {
  color: '#059669',
  fontSize: '18px',
  fontWeight: 'bold',
  margin: '5px 0 0 0',
}

const orderSection = {
  backgroundColor: '#f9fafb',
  padding: '20px',
  margin: '20px',
  borderRadius: '8px',
}

const orderNumberStyle = {
  color: '#D32F2F',
  fontSize: '16px',
  fontWeight: 'bold',
  margin: '0 0 15px 0',
}

const divider = {
  borderColor: '#e5e7eb',
  margin: '15px 0',
}

const itemRow = {
  marginBottom: '10px',
}

const itemName = {
  color: '#333',
  fontSize: '14px',
  fontWeight: '500',
  margin: '0',
}

const totalRow = {
  marginTop: '10px',
}

const totalLabel = {
  color: '#333',
  fontSize: '16px',
  fontWeight: 'bold',
  margin: '0',
}

const totalAmount_style = {
  color: '#D32F2F',
  fontSize: '18px',
  fontWeight: 'bold',
  margin: '0',
}

const shippingSection = {
  backgroundColor: '#eff6ff',
  padding: '20px',
  margin: '20px',
  borderRadius: '8px',
}

const ctaSection = {
  textAlign: 'center' as const,
  padding: '20px',
  margin: '0 20px',
}

const ctaText = {
  color: '#555',
  fontSize: '14px',
  margin: '0',
}

const ctaLink = {
  color: '#D32F2F',
  fontWeight: 'bold',
}

const supportSection = {
  backgroundColor: '#fef2f2',
  padding: '15px 20px',
  margin: '20px',
  borderRadius: '8px',
  textAlign: 'center' as const,
}

const supportText = {
  color: '#991b1b',
  fontSize: '13px',
  margin: '0',
}

const footerDivider = {
  borderColor: '#e5e7eb',
  margin: '20px',
}

const footer = {
  color: '#6b7280',
  fontSize: '12px',
  lineHeight: '1.5',
  margin: '20px',
  textAlign: 'center' as const,
}