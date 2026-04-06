// Sample React components for testing the visual editor

export const SAMPLE_BUTTON_COMPONENT = `export default function ButtonComponent() {
  return (
    <div style={{ padding: '20px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '20px' }}>
        Click Me Button
      </h1>
      <button
        style={{
          padding: '12px 24px',
          fontSize: '16px',
          backgroundColor: '#3b82f6',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          cursor: 'pointer',
          fontWeight: 'bold'
        }}
      >
        Submit
      </button>
    </div>
  )
}`

export const SAMPLE_CARD_COMPONENT = `export default function CardComponent() {
  return (
    <div style={{ padding: '20px' }}>
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '24px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        maxWidth: '400px'
      }}>
        <h2 style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '12px', color: '#1f2937' }}>
          Card Title
        </h2>
        <p style={{ fontSize: '14px', color: '#6b7280', marginBottom: '16px' }}>
          This is a description of the card. You can edit the text and styling.
        </p>
        <button style={{
          padding: '10px 16px',
          backgroundColor: '#10b981',
          color: 'white',
          border: 'none',
          borderRadius: '6px',
          cursor: 'pointer',
          fontSize: '14px'
        }}>
          Learn More
        </button>
      </div>
    </div>
  )
}`

export const SAMPLE_FORM_COMPONENT = `export default function FormComponent() {
  return (
    <div style={{ padding: '20px', maxWidth: '500px' }}>
      <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '24px', color: '#1f2937' }}>
        Contact Form
      </h1>
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>
          Name
        </label>
        <input
          type="text"
          placeholder="Enter your name"
          style={{
            width: '100%',
            padding: '10px 12px',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box'
          }}
        />
      </div>
      <div style={{ marginBottom: '20px' }}>
        <label style={{ display: 'block', fontSize: '14px', fontWeight: '600', marginBottom: '8px', color: '#374151' }}>
          Email
        </label>
        <input
          type="email"
          placeholder="Enter your email"
          style={{
            width: '100%',
            padding: '10px 12px',
            border: '1px solid #d1d5db',
            borderRadius: '6px',
            fontSize: '14px',
            boxSizing: 'border-box'
          }}
        />
      </div>
      <button style={{
        width: '100%',
        padding: '12px',
        backgroundColor: '#6366f1',
        color: 'white',
        border: 'none',
        borderRadius: '6px',
        fontSize: '16px',
        fontWeight: 'bold',
        cursor: 'pointer'
      }}>
        Send Message
      </button>
    </div>
  )
}`

export const SAMPLE_HERO_COMPONENT = `export default function HeroComponent() {
  return (
    <div style={{
      backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      padding: '80px 20px',
      textAlign: 'center',
      color: 'white',
      borderRadius: '8px'
    }}>
      <h1 style={{ fontSize: '48px', fontWeight: 'bold', marginBottom: '16px' }}>
        Welcome to Our Site
      </h1>
      <p style={{ fontSize: '18px', marginBottom: '32px', opacity: 0.9 }}>
        Create beautiful interfaces with our visual editor
      </p>
      <button style={{
        padding: '14px 32px',
        backgroundColor: 'white',
        color: '#667eea',
        border: 'none',
        borderRadius: '6px',
        fontSize: '16px',
        fontWeight: 'bold',
        cursor: 'pointer'
      }}>
        Get Started
      </button>
    </div>
  )
}`

export const SAMPLES = [
  { name: 'Button Component', code: SAMPLE_BUTTON_COMPONENT },
  { name: 'Card Component', code: SAMPLE_CARD_COMPONENT },
  { name: 'Form Component', code: SAMPLE_FORM_COMPONENT },
  { name: 'Hero Component', code: SAMPLE_HERO_COMPONENT },
]
