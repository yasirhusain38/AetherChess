const ORIGIN = "https://aether-chess.vercel.app";

document.getElementById("review").onclick = () => {
  const fen = document.getElementById("fen").value.trim();
  const url = fen
    ? `${ORIGIN}/review?pgn=${encodeURIComponent(`[FEN "${fen}"]\\n*`)}`
    : `${ORIGIN}/review`;
  chrome.tabs.create({ url });
};

document.getElementById("scout").onclick = () => {
  const who = document.getElementById("who").value.trim();
  chrome.tabs.create({ url: `${ORIGIN}/scout?q=${encodeURIComponent(who)}` });
};
