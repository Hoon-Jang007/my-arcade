"use client";

import { useState } from "react";
import { CATEGORY_COLORS } from "@/lib/categories";

const OTHER_COLOR = "#b4b9c2";

const pctText = (p) => (p > 0 && p < 0.1 ? "<0.1%" : `${p.toFixed(1)}%`);
const won = (n) => "₩" + Math.round(n).toLocaleString("ko-KR");

const SIZE = 200;
const R_OUT = 96;
const R_IN = 62;
const C = SIZE / 2;

function point(r, angle) {
  return [C + r * Math.sin(angle), C - r * Math.cos(angle)];
}

function arcPath(a0, a1) {
  const large = a1 - a0 > Math.PI ? 1 : 0;
  const [x0, y0] = point(R_OUT, a0);
  const [x1, y1] = point(R_OUT, a1);
  const [x2, y2] = point(R_IN, a1);
  const [x3, y3] = point(R_IN, a0);
  return `M${x0} ${y0} A${R_OUT} ${R_OUT} 0 ${large} 1 ${x1} ${y1} L${x2} ${y2} A${R_IN} ${R_IN} 0 ${large} 0 ${x3} ${y3} Z`;
}

/** slices: [{ name, amount, members? }] 큰 순서, 마지막이 '기타'일 수 있음 */
export default function ExpensePie({ slices, total }) {
  const [active, setActive] = useState(null);
  const [tip, setTip] = useState(null);

  let acc = 0;
  const arcs = slices.map((s) => {
    const a0 = (acc / total) * Math.PI * 2;
    acc += s.amount;
    const a1 = (acc / total) * Math.PI * 2;
    return { ...s, a0, a1, pct: (s.amount / total) * 100, color: s.isOther ? OTHER_COLOR : CATEGORY_COLORS[s.name] };
  });

  const onMove = (e, name) => {
    const box = e.currentTarget.ownerSVGElement.getBoundingClientRect();
    setActive(name);
    setTip({ name, x: e.clientX - box.left, y: e.clientY - box.top });
  };
  const clear = () => {
    setActive(null);
    setTip(null);
  };
  const tipArc = tip && arcs.find((a) => a.name === tip.name);
  const center = active ? arcs.find((a) => a.name === active) : null;

  return (
    <div className="pie-wrap">
      <div className="pie-chart">
        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} role="img" aria-label="카테고리별 지출 비율 원형 차트" onMouseLeave={clear}>
          {arcs.length === 1 ? (
            <circle
              cx={C} cy={C} r={(R_OUT + R_IN) / 2} fill="none"
              stroke={arcs[0].color} strokeWidth={R_OUT - R_IN}
              onMouseMove={(e) => onMove(e, arcs[0].name)}
              onClick={(e) => onMove(e, arcs[0].name)}
            />
          ) : (
            arcs.map((a) => (
              <path
                key={a.name}
                d={arcPath(a.a0, a.a1)}
                fill={a.color}
                stroke="#fff"
                strokeWidth="2"
                strokeLinejoin="round"
                opacity={active && active !== a.name ? 0.35 : 1}
                onMouseMove={(e) => onMove(e, a.name)}
                onClick={(e) => onMove(e, a.name)}
              />
            ))
          )}
          <text x={C} y={C - 6} textAnchor="middle" className="pie-c-label">
            {center ? center.name : "총 지출"}
          </text>
          <text x={C} y={C + 16} textAnchor="middle" className="pie-c-value">
            {center ? `${pctText(center.pct)}` : won(total)}
          </text>
        </svg>
        {tipArc && (
          <div className="pie-tip" style={{ left: tip.x, top: tip.y }}>
            <b>{tipArc.name}</b>
            <span>{won(tipArc.amount)} · {pctText(tipArc.pct)}</span>
            {tipArc.members && <small>{tipArc.members.join(", ")}</small>}
          </div>
        )}
      </div>

      <ul className="pie-legend">
        {arcs.map((a) => (
          <li
            key={a.name}
            className={active === a.name ? "on" : ""}
            onMouseEnter={() => setActive(a.name)}
            onClick={() => setActive(active === a.name ? null : a.name)}
            onMouseLeave={clear}
          >
            <i style={{ background: a.color }} />
            <span className="pl-name">
              {a.name}
              {a.members && <small>{a.members.join(", ")}</small>}
            </span>
            <span className="pl-amt">{won(a.amount)}</span>
            <span className="pl-pct">{pctText(a.pct)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
