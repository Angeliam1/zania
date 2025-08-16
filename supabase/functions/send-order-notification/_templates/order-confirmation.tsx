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
  Img,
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
}

export const OrderConfirmationEmail = ({
  customerName,
  orderNumber,
  orderStatus,
  orderItems,
  totalAmount,
  shippingAddress,
  estimatedDelivery,
}: OrderConfirmationEmailProps) => (
  <Html>
    <Head />
    <Preview>Your order #{orderNumber} has been {orderStatus}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Heading style={h1}>Order {orderStatus.charAt(0).toUpperCase() + orderStatus.slice(1)}</Heading>
        
        <Text style={greeting}>Hello {customerName},</Text>
        
        <Text style={text}>
          {orderStatus === 'confirmed' ? 
            `Thank you for your order! Your order #${orderNumber} has been confirmed and is being processed.` :
            `Your order #${orderNumber} status has been updated to: ${orderStatus}`
          }
        </Text>

        <Section style={orderSection}>
          <Heading style={h2}>Order Details</Heading>
          <Text style={orderNumber}>Order #{orderNumber}</Text>
          
          {orderItems.map((item, index) => (
            <Row key={index} style={itemRow}>
              <Column>
                <Text style={itemName}>{item.name}</Text>
              </Column>
              <Column style={itemQuantity}>
                <Text style={text}>Qty: {item.quantity}</Text>
              </Column>
              <Column style={itemPrice}>
                <Text style={text}>KES {item.price.toLocaleString()}</Text>
              </Column>
            </Row>
          ))}
          
          <Row style={totalRow}>
            <Column>
              <Text style={totalText}>Total: KES {totalAmount.toLocaleString()}</Text>
            </Column>
          </Row>
        </Section>

        <Section style={shippingSection}>
          <Heading style={h2}>Shipping Information</Heading>
          <Text style={text}>{shippingAddress}</Text>
          {estimatedDelivery && (
            <Text style={text}>
              <strong>Estimated Delivery:</strong> {estimatedDelivery}
            </Text>
          )}
        </Section>

        <Text style={text}>
          You can track your order status anytime by visiting our website or contacting our support team.
        </Text>

        <Text style={footer}>
          Thank you for shopping with Digital Den!<br/>
          <strong>Digital Den</strong><br/>
          Your trusted electronics partner
        </Text>
      </Container>
    </Body>
  </Html>
)

export default OrderConfirmationEmail

const main = {
  backgroundColor: '#ffffff',
}

const container = {
  paddingLeft: '20px',
  paddingRight: '20px',
  margin: '0 auto',
  paddingTop: '20px',
  paddingBottom: '20px',
}

const h1 = {
  color: '#333',
  fontFamily: 'Arial, sans-serif',
  fontSize: '28px',
  fontWeight: 'bold',
  margin: '30px 0',
  padding: '0',
  textAlign: 'center' as const,
}

const h2 = {
  color: '#333',
  fontFamily: 'Arial, sans-serif',
  fontSize: '20px',
  fontWeight: 'bold',
  margin: '20px 0 10px 0',
  padding: '0',
}

const greeting = {
  color: '#333',
  fontFamily: 'Arial, sans-serif',
  fontSize: '16px',
  margin: '20px 0',
}

const text = {
  color: '#333',
  fontFamily: 'Arial, sans-serif',
  fontSize: '14px',
  margin: '10px 0',
  lineHeight: '1.4',
}

const orderSection = {
  backgroundColor: '#f8f9fa',
  padding: '20px',
  borderRadius: '8px',
  margin: '20px 0',
}

const orderNumber = {
  ...text,
  fontSize: '18px',
  fontWeight: 'bold',
  color: '#2563eb',
}

const itemRow = {
  borderBottom: '1px solid #e5e7eb',
  paddingBottom: '10px',
  marginBottom: '10px',
}

const itemName = {
  ...text,
  fontWeight: 'bold',
}

const itemQuantity = {
  textAlign: 'center' as const,
}

const itemPrice = {
  textAlign: 'right' as const,
}

const totalRow = {
  borderTop: '2px solid #333',
  paddingTop: '10px',
  marginTop: '10px',
}

const totalText = {
  ...text,
  fontSize: '18px',
  fontWeight: 'bold',
  textAlign: 'right' as const,
}

const shippingSection = {
  backgroundColor: '#f0f9ff',
  padding: '20px',
  borderRadius: '8px',
  margin: '20px 0',
}

const footer = {
  color: '#666',
  fontFamily: 'Arial, sans-serif',
  fontSize: '12px',
  lineHeight: '1.4',
  marginTop: '30px',
  textAlign: 'center' as const,
  borderTop: '1px solid #e5e7eb',
  paddingTop: '20px',
}