// Turned fittings in the two Yamaha side views. Each station gives the
// position along the axis and the radius there. The visible shoulder curves
// towards the viewer, including where a casing disappears behind a slide.
import { line, oval, P, ribbon, shape, through } from "../lib.mjs";

export function turnedMetal(stations, point, depth, finish, weight = .48) {
  // Limit each tangent to its station interval. A long straight casing next
  // to a 2 mm shoulder must end at that shoulder without overshooting it.
  function edge(side, backwards=false) {
    const rows=backwards ? [...stations].reverse() : stations;
    const slope=rows.slice(1).map(([z,r],i)=>(r-rows[i][1])/(z-rows[i][0]));
    const tangent=i=>{
      if(i===0) return slope[0];
      if(i===rows.length-1) return slope.at(-1);
      const left=slope[i-1],right=slope[i];
      return left*right>0 ? 2*left*right/(left+right) : 0;
    };
    return rows.slice(1).map(([z,r],i)=>{
      const [last,rad]=rows[i], step=(z-last)/3;
      return `C${P(...point(last+step,side*(rad+step*tangent(i))))} ${P(...point(z-step,side*(r-step*tangent(i+1))))} ${P(...point(z,side*r))}`;
    }).join("");
  }
  const [start,r0]=stations[0], [end,r1]=stations.at(-1);
  const d=`M${P(...point(start,-r0))}`+edge(-1)
    +`Q${P(...point(end+depth,0))} ${P(...point(end,r1))}`+edge(1,true)
    +`Q${P(...point(start+depth,0))} ${P(...point(start,-r0))}Z`;
  return [shape(d,weight),["finish",d,finish]];
}

// A close-fitting sleeve has a curved edge at each open end.
export function slideSleeve([ax,ay],[bx,by],width) {
  const length=Math.hypot(bx-ax,by-ay), ux=(bx-ax)/length,uy=(by-ay)/length;
  const point=(u,v)=>[ax+ux*u-uy*v,ay+uy*u+ux*v],r=width/2;
  const lip=Math.min(length*.21,1.3);
  return turnedMetal([[0,r*.98],[lip,r],[length-lip,r],[length,r*.98]],point,
    Math.min(length*.3,width*.085),Math.abs(ux)>.7?"bar":"shaft",.48);
}

// The casing, stationary felt seat, moving stem and pearl are separate
// surfaces. Fine grip cuts follow only the knurled portion of each cap.
export function trumpetPiston(x, slope, { radius:r, shoulder, bottom, cap, button, collar, stem }) {
  const axis = y => x+slope*(y-shoulder);
  const at=(y,v)=>[axis(y)+v,y];
  const body=(stations,depth=4,finish="shaft")=>turnedMetal(stations,at,depth,finish);
  const [top,ry]=cap, [buttonY,buttonR,buttonRise]=button;
  const disk=(y,rx,depth,weight)=>shape(oval(axis(y),y,rx,depth)[1],weight);
  const capR=r*1.105, buttonBottom=buttonY+buttonRise*1.32;
  function grip(y,radius,height,curve) {
    const cuts=[];
    for(let i=-11;i<=11;i++){
      const theta=i*Math.PI/25, v=radius*Math.sin(theta), drop=curve*Math.cos(theta);
      cuts.push(`M${P(...at(y+drop,v))}l.32 ${height}`);
    }
    return line(cuts.join(""),.15);
  }
  return [
    body([[shoulder,r],[collar-9,r*.98],[collar,r],[bottom-11,r],[bottom,r*.96]],6),
    body([[collar-2,r],[collar,r*1.045],[collar+3,r*1.04],[collar+5,r]],4),
    body([[bottom-10,r*.97],[bottom-8,r*1.06],[bottom-4,r*1.09],[bottom,r*1.035]],7),
    grip(bottom-6.4,r*1.04,2.4,2.8),
    body([[top,r*.86],[top+ry*.28,r*.96],[top+ry*.98,capR],[top+ry*1.55,capR],[shoulder-3,r*1.035],[shoulder,r]],ry*.91),
    grip(top+ry*1.18,capR*.98,ry*.47,ry*.65),
    line(`M${P(...at(top+ry*1.07,-capR))}Q${P(...at(top+ry*2.35,0))} ${P(...at(top+ry*1.07,capR))}M${P(...at(shoulder-3,-r*1.025))}Q${P(...at(shoulder+ry*.55,0))} ${P(...at(shoulder-3,r*1.025))}`,.24),
    disk(top,r*.90,ry,.30),["fill",oval(axis(top),top,r*.85,ry*.85)[1]],
    disk(top+.2,stem*.84,ry*.40,.22),
    body([[buttonBottom,stem*.52],[top-1,stem*.52],[top+1.1,stem*.45]],ry*.33),
    body([[buttonY,buttonR*.90],[buttonY+buttonRise*.37,buttonR*.98],[buttonY+buttonRise*.69,buttonR],[buttonBottom,buttonR*.91]],buttonRise*.66),
    grip(buttonY+buttonRise*.72,buttonR*.98,buttonRise*.35,buttonRise*.32),
    disk(buttonY,buttonR*.90,buttonRise*.85,.35),
    ["finish",oval(axis(buttonY),buttonY-.2,buttonR*.87,buttonRise*.76)[1],"pearl"],
  ];
}

// The rim, spherical backbore shoulder, beads and shank are turned about
// the same axis. On the silver, a narrow dark band bends around the bowl.
export function trumpetMouthpiece(y, scale, slope=0, receiver=160) {
  const point=(u,v)=>[u*scale,y+(v+u*slope)*scale];
  const piece=(profile,depth)=>turnedMetal(profile,point,depth,"bar",.42);
  const stripe=(top,base,opacity)=>["shade",through(top.map(p=>point(...p)))+through(base.map(p=>point(...p)).reverse()).replace(/^M/,"L")+"Z",opacity];
  return [
    piece([[64,12.4],[78,11.3],[receiver/scale,13.8]],-1.6),
    piece([[73.5,12.3],[75.6,14.8],[78.8,15.2],[81.3,14.3],[83.3,12.2]],-2.2),
    piece([[91.1,12.5],[93.4,13.2],[95.2,12.9]],-1.1),
    piece([[6,33.6],[18,33.8],[24.6,33.4],[25.8,31.2],[27,27.8],[32,26.4]],-3.4),
    piece([[27,27.4],[29,27.9],[31.6,26.8],[32.6,25.9]],-2.7),
    piece([[32.1,25.6],[42.6,25.2],[51.6,23.9],[57.5,20.9],[61.1,16.9],[64.2,12.7],[68,12.3]],-2.4),
    stripe([[84,-1.15],[receiver/scale,-1.3]],[[84,1.16],[receiver/scale,1.45]],.36),
    piece([[3.7,30.5],[5,33.1],[7,33.8]],-8.5),
    stripe([[1.1,-.8],[8,-1.7],[24.7,-1.7]],[[1.1,3.8],[8,3.2],[24.5,3.4]],.52),
    stripe([[32,-1.5],[45,-1],[57,-1.7],[61.5,-4],[65.1,-1.4],[74,-1.4]],[[32,1.9],[45,1.6],[57,1.8],[61.5,5],[65.1,1.7],[74,1.7]],.47),
  ];
}

// Long reflections follow the flare's widening walls. At the bell end each
// band curls back into the flare, leaving the rolled bead uninterrupted.
export function flaredBell(part, stations, endReflection) {
  function surface(high,low,sections=stations) {
    const edge=f=>sections.map(([x,top,axis,bottom])=>[x,axis+f*(f<0 ? axis-top : bottom-axis)]);
    return through(edge(high))+through(edge(low).reverse()).replace(/^M/,"L")+"Z";
  }
  const bands=wallLight((a,b,opacity)=>["shade",surface(a,b),opacity]);
  const stripe=stations.filter(([x])=>x<=1335);
  return [part,["shade",part[1],.10],bands,
    ["shade",surface(-.079,.066,stripe),.46],["shade",surface(-.045,.037,stripe),.48],
    ...endReflection,
  ];
}


// Use the same light profile round the return bend and along the flare.
function wallLight(band) {
  const bands=[];
  for(const sign of [-1,1]) {
    for(let i=0;i<10;i++) {
      bands.push(band(sign*(.65+i*.029),sign*.98,.029));
      bands.push(band(sign*(.31-i*.022),0,.040));
    }
  }
  return bands;
}

export function bellReturn(part,axis,widths) {
  const band=(a,b,opacity)=>ribbon(axis,widths,a,b,opacity);
  return [part,["shade",part[1],.10],wallLight(band),
    band(-.11,.05,.46),band(-.075,.018,.48)];
}
