// Replays one real session: 32 virtual machines on a desktop PC in the lab, recorded 2026-12-28 by the test suite (scenario hw_demo).
// Times are microseconds from the first request, [start, end]. Nothing here is made up; only the speed of the replay differs.
"use strict";
(() => {
  const REC = {"boxes":32,"mem":50331648,"bad":19,"fork":[[0,7257],[10985,16602],[20239,25963],[29564,35200],[38785,43479],[47027,51714],[55363,59926],[63459,68104],[71645,76288],[79777,84409],[87986,92587],[96144,100820],[104440,109141],[112822,117404],[120948,125572],[129157,133845],[137521,142159],[145875,150475],[154173,158845],[162729,167385],[171008,175698],[179412,184109],[187976,192633],[196348,201043],[204789,209487],[213218,217895],[221760,226386],[230232,234959],[238762,243476],[247362,252028],[255762,260454],[264357,269000]],"hello":[[7261,10979],[16605,20234],[25967,29554],[35202,38774],[43482,47017],[51722,55357],[59929,63454],[68107,71640],[76291,79771],[84412,87981],[92589,96139],[100822,104435],[109143,112813],[117406,120943],[125574,129152],[133848,137516],[142163,145868],[150477,154168],[158848,162724],[167387,171003],[175700,179406],[184112,187971],[192635,196343],[201046,204784],[209489,213212],[217897,221755],[226389,230227],[234962,238757],[243478,247349],[252030,255757],[260456,264352],[269003,272908]],"rm":[273366,276097],"after":[276101,277456],"again":[[277460,280714],[280717,284021],[284024,287363],[287366,290556],[290560,293825],[293828,297081],[297085,300387],[300390,303642],[303646,306922],[306926,310139],[310142,313575],[313578,316926],[316930,320176],[320179,323415],[323418,326700],[326703,329992],[329996,333350],[333353,336625],null,[336628,339894],[339897,343219],[343222,346490],[346493,349862],[349866,353110],[353114,356411],[356415,359623],[359626,362943],[362947,366185],[366188,369550],[369556,372804],[372807,376124],[376127,379378]],"destroy":[[379382,395898],[396150,411856],[412099,427870],[428114,439622],[439865,455620],[455863,471613],[471855,487837],[488080,503910],[504153,519874],[520119,535882],[536127,551848],[552093,567872],[568117,583843],[584088,599856],[600101,615866],[616111,631913],[632158,647821],[648067,659827],[660073,675872],[676117,687895],[688142,703874],[704120,719901],[720146,735823],[736067,747883],[748129,763895],[764141,775865],[776111,791826],[792070,803863],[804109,819869],[820113,835886],[836132,851843],[852088,864076]]};
  const SLOW = 25; // times slower than it was
  const COLS = 8;
  const root = document.getElementById("demo");
  if (!root) return;
  const grid = root.querySelector(".grid"), log = root.querySelector(".log"), clock = root.querySelector(".clock"),
    button = root.querySelector("button");
  const ms = (us) => (us / 1000).toFixed(1).padStart(5);
  const cells = [];
  grid.textContent = "";
  for (let i = 0; i < REC.boxes; i++) {
    const c = document.createElement("span");
    grid.append(c);
    if (i % COLS === COLS - 1) grid.append("\n");
    cells.push(c);
  }
  const last = REC.destroy[REC.boxes - 1][1];
  const upAt = REC.hello[REC.boxes - 1][1];
  const checked = Math.max(...REC.again.filter(Boolean).map((a) => a[1]));

  // What a VM looks like at time t: [class, text]
  function box(i, t) {
    const f = REC.fork[i], h = REC.hello[i], d = REC.destroy[i];
    if (t < f[0]) return ["none", "  ·  "];
    if (t >= d[1]) return ["none", "  ·  "];
    if (t < f[1]) return ["new", " ... "];
    if (t < h[1]) return ["new", " run "];
    if (i + 1 === REC.bad && t >= REC.rm[1]) return ["dead", "  ✗  "];
    if (i + 1 === REC.bad && t >= REC.rm[0]) return ["dead", " rm! "];
    const a = REC.again[i];
    if (a && t >= a[0] && t < a[1]) return ["new", " run "];
    return ["ok", ms(h[1] - f[0])];
  }

  function lines(t) {
    const out = [];
    const up = REC.hello.filter((h) => t >= h[1]).length;
    out.push(`$ fork ${REC.boxes} sandboxes, say hello from each`);
    if (up) out.push(`  hello from box-${up}`);
    if (t >= upAt) out.push(`  ${REC.boxes} machines, ${Math.round(REC.mem / 1048576)} MB together, ${Math.round(upAt / 1000)} ms`);
    if (t >= REC.rm[0]) out.push(`$ in box-${REC.bad}: rm -rf /bin`);
    if (t >= REC.after[1]) out.push(`  box-${REC.bad} cannot run anything any more`);
    if (t >= REC.after[1]) out.push(`$ ask the others`);
    if (t >= checked) out.push(`  ${REC.boxes - 1} of ${REC.boxes - 1} are fine`);
    if (t >= REC.destroy[0][0]) out.push("$ destroy all");
    if (t >= last) out.push("  gone, all of the memory is free again");
    return out;
  }

  function draw(t) {
    for (let i = 0; i < cells.length; i++) {
      const [cls, text] = box(i, t);
      if (cells[i].textContent !== text) cells[i].textContent = text;
      if (cells[i].className !== cls) cells[i].className = cls;
    }
    const l = lines(t);
    while (l.length < 10) l.push("");
    log.textContent = l.join("\n");
    clock.textContent = `${Math.round(Math.min(t, last) / 1000)} ms`;
  }

  let start = null, frame = 0;
  function step(now) {
    if (start === null) start = now;
    const t = ((now - start) * 1000) / SLOW;
    draw(t);
    if (t < last) frame = requestAnimationFrame(step);
    else button.textContent = "Play again";
  }
  function play() {
    cancelAnimationFrame(frame);
    start = null;
    button.textContent = "Restart";
    frame = requestAnimationFrame(step);
  }
  button.hidden = false;
  button.addEventListener("click", play);
  // before it plays, and for people who do not want motion: the moment when all of them ran
  draw(REC.rm[0] - 1);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const seen = new IntersectionObserver((e) => {
      if (e.some((x) => x.isIntersecting)) {
        seen.disconnect();
        play();
      }
    }, { threshold: 0.5 });
    seen.observe(root);
  }
})();
