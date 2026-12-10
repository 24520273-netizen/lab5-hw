export default function SafeUntrustedText({ text }) {
  return (
    <span>
      {typeof text === 'string' ? text : ''}
    </span>
  )
}
