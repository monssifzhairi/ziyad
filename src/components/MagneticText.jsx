import React, { useEffect } from 'react'

/**
 * MagneticText
 * Renders accessible, pre-split words/letters for the magnetic typography engine
 * (src/lib/magneticTypography.js). The engine owns all pointer tracking and
 * requestAnimationFrame spring physics, so pointer movement never re-renders React.
 */
function splitText(text, keyPrefix) {
  const parts = String(text).split(/(\s+)/)
  const nodes = []

  parts.forEach((part, index) => {
    if (!part) return

    if (/^\s+$/.test(part)) {
      nodes.push(<React.Fragment key={`${keyPrefix}-space-${index}`}>{part}</React.Fragment>)
      return
    }

    nodes.push(
      <span key={`${keyPrefix}-word-${index}`} className="mag-word" aria-hidden="true">
        {Array.from(part).map((char, charIndex) => (
          <span key={`${keyPrefix}-char-${index}-${charIndex}`} className="mag-letter">
            {char}
          </span>
        ))}
      </span>,
    )
  })

  return nodes
}

function renderChildren(children, keyPrefix) {
  return React.Children.map(children, (child, index) => {
    if (typeof child === 'string' || typeof child === 'number') {
      return splitText(String(child), `${keyPrefix}-${index}`)
    }

    if (!React.isValidElement(child)) return child
    if (child.type === 'br') return child

    const childProps = child.props || {}
    if (childProps.children === undefined || childProps.children === null) return child

    return React.cloneElement(child, {
      ...childProps,
      children: renderChildren(childProps.children, `${keyPrefix}-${index}`),
    })
  })
}

function plainText(children) {
  let text = ''
  React.Children.forEach(children, (child) => {
    let piece = ''
    if (typeof child === 'string' || typeof child === 'number') {
      piece = String(child)
    } else if (React.isValidElement(child)) {
      piece = child.type === 'br' ? ' ' : plainText(child.props.children)
    }
    if (!piece) return
    // Adjacent block spans (e.g. the two hero headline lines) need a word gap.
    if (
      text &&
      /[0-9A-Za-z\u00C0-\u024F]$/.test(text) &&
      /^[0-9A-Za-z\u00C0-\u024F]/.test(piece)
    ) {
      text += ' '
    }
    text += piece
  })
  return text.replace(/\s+/g, ' ').trim()
}

export default function MagneticText({
  as: Tag = 'span',
  children,
  className = '',
  ...props
}) {
  const label = props['aria-label'] || plainText(children)

  // If React updates the heading text, let the engine re-cache letter geometry
  // (characterData mutations are intentionally not observed globally).
  useEffect(() => {
    const engine = typeof window !== 'undefined' ? window.AirclairMagnetic : null
    if (engine && typeof engine.refresh === 'function') engine.refresh()
  }, [label, className])

  return (
    <Tag className={className} aria-label={label || undefined} {...props}>
      {renderChildren(children, 'magnetic')}
    </Tag>
  )
}
