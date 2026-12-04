import { parseFragment, serializeOuter, type DefaultTreeAdapterTypes } from "parse5";

type Node = DefaultTreeAdapterTypes.ChildNode;

function textLength(node: Node): number {
  if (node.nodeName === "#text") return (node as DefaultTreeAdapterTypes.TextNode).value.trim().length;
  return "childNodes" in node ? node.childNodes.reduce((sum, child) => sum + textLength(child), 0) : 0;
}

// Work on complete HTML nodes so a promotion never cuts through a list, table,
// link or code block. Parsing stays on the server; the reader ships no parser.
export function splitArticleForPromotions(content: string): [string, string, string] {
  let nodes = parseFragment(content).childNodes;
  const trimOuterWhitespace = (items: Node[]) => {
    const result = items.filter((node) => node.nodeName !== "#comment");
    while (result[0]?.nodeName === "#text" && textLength(result[0]) === 0) result.shift();
    while (result.at(-1)?.nodeName === "#text" && textLength(result.at(-1)!) === 0) result.pop();
    return result;
  };
  nodes = trimOuterWhitespace(nodes);
  // Some importers wrap the entire document in a plain div.
  while (nodes.length === 1 && nodes[0].nodeName === "div" && "attrs" in nodes[0] && nodes[0].attrs.length === 0) {
    nodes = trimOuterWhitespace((nodes[0] as DefaultTreeAdapterTypes.Element).childNodes);
  }
  if (nodes.length < 2) return ["", nodes.map((node) => serializeOuter(node)).join(""), ""];

  const cumulative = [0];
  for (const node of nodes) cumulative.push(cumulative.at(-1)! + (node.nodeName === "#text" ? textLength(node) : Math.max(1, textLength(node))));
  const total = cumulative.at(-1)!;
  const boundaries = nodes.flatMap((node, index) => /^(p|ul|ol|table|pre|blockquote|figure|div|section|article|hr)$/.test(node.nodeName) ? [index + 1] : []);
  // Keep headings with the text they introduce. Very short articles can place
  // the second promotion after the final paragraph, still inside the article.
  let best: [number, number] = [0, nodes.length];
  let bestScore = Infinity;
  let first = -1;
  let firstScore = Infinity;
  for (const second of boundaries) {
    const score = firstScore + Math.abs(cumulative[second] / total - 2 / 3);
    if (first >= 0 && score < bestScore) {
      best = [first, second];
      bestScore = score;
    }
    const candidateScore = Math.abs(cumulative[second] / total - 1 / 3);
    if (candidateScore < firstScore) {
      first = second;
      firstScore = candidateScore;
    }
  }
  return [nodes.slice(0, best[0]), nodes.slice(best[0], best[1]), nodes.slice(best[1])]
    .map((group) => group.map((node) => serializeOuter(node)).join("")) as [string, string, string];
}
