// Immutable. Existing A1 links and the H1 compression dictionary depend on these exact bytes.
export const sample = `<style>
*{box-sizing:border-box}
body{margin:0}
article{min-height:100vh;overflow:hidden;display:grid;place-content:center;text-align:center;background:radial-gradient(ellipse at top,#246160,#071f30 74%);color:#ffe6b6;font:17px/1.7 serif}
b{font:54px Georgia;animation:shine 2.8s ease-in-out infinite}
h1{font-size:clamp(26px,7vw,54px);margin:22px 0 8px;letter-spacing:.16em}
small{font:italic 22px Georgia}
p{color:#fffbef;margin:28px 0}
@keyframes shine{50%{text-shadow:0 0 18px #fff,0 0 60px gold;transform:scale(1.2) rotate(12deg)}}
@media(max-height:350px){article{font-size:14px;line-height:1.5}b{font-size:23px}h1{font-size:20px;margin:4px 0}small{font-size:16px}p{margin:9px 0}article div{display:none}}
@media(prefers-reduced-motion:reduce){b{animation:none}}
</style>
<article>
  <b>✦</b>
  <h1>圣诞快乐</h1>
  <small>Merry Christmas</small>
  <p>愿你路过的每一扇窗，<br>都有一盏为你亮起的灯。</p>
  <div>·　✧　·</div>
</article>`;
