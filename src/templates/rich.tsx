import { Text } from '@react-pdf/renderer';
import { INLINE_MARK } from './shared';

const bold = { fontWeight: 700 } as const;
const italic = { fontStyle: 'italic' } as const;

/** Render `**bold**` and `*italic*` markers as nested Text runs (must sit inside a <Text>). */
export function rich(text: string): React.ReactNode {
  const parts = text.split(INLINE_MARK);
  if (parts.length === 1) return text;
  // split() with a capture group puts the matched markers at odd indices.
  return parts.map((part, i) => {
    if (i % 2 === 0) return part || null;
    return part.startsWith('**') ? (
      <Text key={i} style={bold}>
        {part.slice(2, -2)}
      </Text>
    ) : (
      <Text key={i} style={italic}>
        {part.slice(1, -1)}
      </Text>
    );
  });
}
