import React from 'react';

const { useEffect, useMemo, useRef, useState } = React;

const photos = [
  [1,'cities','Victoria Harbour, Hong Kong','Moon over North Point. I waited for the water to go still and it never did, so I took it moving.'],[21,'cities','Mong Kok, Hong Kong','Rain, taxis, and a Jollibee sign three floors up. Felt closer to home than I expected it to.'],[5,'land','Batangas','Duranta in the neighbour’s hedge. The new leaves come in yellow before they settle into green.'],[19,'cities','Victoria Harbour, Hong Kong','Red sail against grey water and grey sky. The only colour in the whole frame, and it was moving fast.'],[16,'cities','Tsim Sha Tsui, Hong Kong','Blue hour on the harbour lasts about ten minutes. This is minute eight.'],[13,'cities','PUP, Manila','Stood under the flagpole waiting for enough wind to fill it. The sky did most of the work.'],[3,'land','Tagaytay, Cavite','Taal from the ridge, with the cloud deck sitting lower than the crater.'],[18,'cities','Avenue of Stars, Hong Kong','The only landscape frame in the set. Everyone on the promenade facing the same direction.'],[8,'structures','BGC, Manila','A parking ramp ceiling, looking straight up. Nobody designed this expecting anyone to look.'],[14,'structures','Taal Basilica, Batangas','Largest Catholic church in Asia. Up close you only get columns — the scale is impossible to frame.'],[20,'structures','Tsim Sha Tsui, Hong Kong','Canopy steelwork at dusk with one lamp still burning. Four members meeting at one node.'],[12,'light','Oil Street, Hong Kong','A lit doorframe in an art space. The entire street was black except for this one rectangle.'],[9,'structures','BGC, Manila','Lantern install in an office atrium. All that weight held by tension cables you can barely see.'],[17,'structures','Tsim Sha Tsui, Hong Kong','The Space Museum dome under a storm that never actually landed.'],[15,'structures','Taal Basilica, Batangas','Stepped back as far as the street allows. Still does not fit in the frame.'],[10,'light','Lipa, Batangas','Six in the morning heading to campus. The transmission tower landed exactly where the sun was.'],[11,'light','Lipa, Batangas','Speak Cafe at closing time — rice field on one side, new subdivision on the other.'],[6,'land','Tanay, Rizal','Rain cleared for maybe four minutes and left a full double arc over the valley.'],[7,'light','Tanay, Rizal','Same balcony, the evening before. The bulbs came on before the sun was done.'],[2,'cities','Central Piers, Hong Kong','The palm trunk is in the way. That is the reason I kept this one.'],[4,'cities','Binondo, Manila','Oldest Chinatown in the world, and the arch is still hand-painted.']
].map(([id, cat, place, note], index) => {
  const landscape = id === 18;
  const width = landscape ? 1100 : 840;
  const height = landscape ? 825 : 1120;
  const srcSet = [360, 640, width].map(size => `${imageUrl(id, size)} ${size}w`).join(', ');
  return { id, cat, place, note, number: String(index + 1).padStart(2, '0'), src: imageUrl(id, 640), srcSet, landscape, width, height };
});
const categories=[['all','All'],['cities','Cities'],['structures','Structures'],['light','Light'],['land','Land']];
const galleryImageSizes = [
  { name: 'phone', media: '(width < 620px)', weights: [1, 1] },
  { name: 'tablet', media: '(width < 1080px)', weights: [4, 3, 5] },
  { name: 'desktop', media: '', weights: [4, 3, 5, 3.4] },
];

function imageUrl(id, width) {
  return `/images/gallery/optimized/${id}-${width}.webp`;
}

function pack(items, { name, media, weights }) {
  const size = weights.reduce((total, weight) => total + weight, 0);
  const heights = weights.map(() => 0);
  const rows = weights.map(() => 0);
  const positions = new Map();
  const availableWidth = `(100cqw - ${weights.length - 1} * var(--gallery-gap))`;
  const length = (weight, gaps) =>
    `calc(${availableWidth} * ${(weight / size).toFixed(6)} + ${gaps} * var(--gallery-gap))`;

  for (const photo of items) {
    let column = 0;
    for (let index = 1; index < weights.length; index++) {
      if (heights[index] < heights[column] - .0001) column = index;
    }
    const width = weights[column];
    const leading = weights.slice(0, column).reduce((total, weight) => total + weight, 0);
    positions.set(photo.id, {
      styles: {
        [`--photo-left-${name}`]: length(leading, column),
        [`--photo-width-${name}`]: length(width, 0),
        [`--photo-top-${name}`]: length(heights[column], rows[column]),
      },
      size: `${media ? media + ' ' : ''}${Math.ceil(92 * width / size)}vw`,
    });

    heights[column] += width * (photo.landscape ? .75 : 4 / 3);
    rows[column]++;
  }

  const height = `max(${heights.map((height, index) => length(height, Math.max(0, rows[index] - 1))).join(', ')})`;
  return { name, height, positions };
}

function viewerSizes(photo) {
  return photo.landscape ? '(max-width: 900px) 92vw, 70vw' : 'min(92vw, 69vh)';
}


export default function Gallery(){
  const[category,setCategory]=useState('all'),[selected,setSelected]=useState(-1);const touch=useRef(null),closeRef=useRef(null),viewerRef=useRef(null),openerRef=useRef(null);
  const visible=useMemo(()=>category==='all'?photos:photos.filter(photo=>photo.cat===category),[category]);const layouts=useMemo(()=>galleryImageSizes.map(size=>pack(visible,size)),[visible]);const current=selected>=0?visible[selected]:null;const open=Boolean(current);const step=amount=>setSelected(index=>(index+amount+visible.length)%visible.length);
  useEffect(()=>{
    if(!open)return;
    const previousOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    requestAnimationFrame(()=>closeRef.current?.focus());
    const key=event=>{
      if(event.key==='Escape')setSelected(-1);
      if(event.key==='ArrowRight')step(1);
      if(event.key==='ArrowLeft')step(-1);
      if(event.key==='Tab'&&viewerRef.current){const buttons=[...viewerRef.current.querySelectorAll('button')];if(!buttons.length)return;const first=buttons[0],last=buttons[buttons.length-1];if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}}
    };
    addEventListener('keydown',key);
    return()=>{removeEventListener('keydown',key);document.body.style.overflow=previousOverflow;if(openerRef.current instanceof HTMLElement)openerRef.current.focus()}
  },[open,visible.length]);
  useEffect(()=>{if(!open)return;[visible[(selected-1+visible.length)%visible.length],visible[(selected+1)%visible.length]].forEach(photo=>{if(photo){const image=new Image();image.sizes=viewerSizes(photo);image.srcset=photo.srcSet;image.src=photo.src}})},[open,selected,visible]);
  return <><div className="gallery-controls"><div role="group" aria-label="Filter by subject">{categories.map(([value,label])=><button type="button" className={category===value?'is-active':''} style={{'--filter-characters':label.length+2}} aria-pressed={category===value} onClick={()=>{setCategory(value);setSelected(-1)}} key={value}><span>{label}</span><span>{String(value==='all'?photos.length:photos.filter(photo=>photo.cat===value).length).padStart(2,'0')}</span></button>)}</div><span>{String(visible.length).padStart(2,'0')} frames</span></div>
  <div className="gallery-grid">
    <div className="gallery-masonry" style={Object.fromEntries(layouts.map(layout => [`--gallery-height-${layout.name}`, layout.height]))}>
      <div className="gallery-layout-sizer" aria-hidden="true" />
      {visible.map((photo, index) => {
        const positions = layouts.map(layout => layout.positions.get(photo.id));
        return (
          <button
            type="button"
            className="gallery-tile"
            style={{
              ...Object.assign({}, ...positions.map(position => position.styles)),
              aspectRatio: photo.landscape ? '4 / 3' : '3 / 4',
              animationDelay: `${Math.min(index * 26, 620)}ms`,
            }}
            aria-label={`${photo.place} — ${photo.note}`}
            onClick={event => { openerRef.current = event.currentTarget; setSelected(index); }}
            key={photo.id}
          >
            <img src={photo.src} srcSet={photo.srcSet} sizes={positions.map(position => position.size).join(', ')} width={photo.width} height={photo.height} alt="" loading="lazy" decoding="async" />
            <i />
            <span><small>{photo.number}</small>{photo.place}</span>
          </button>
        );
      })}
    </div>
  </div>
  {current&&<div className="lightbox" ref={viewerRef} role="dialog" aria-modal="true" aria-label="Photo viewer" onMouseDown={event=>{if(event.target===event.currentTarget)setSelected(-1)}} onTouchStart={event=>{const point=event.changedTouches[0];touch.current=[point.clientX,point.clientY]}} onTouchEnd={event=>{if(!touch.current)return;const point=event.changedTouches[0],dx=point.clientX-touch.current[0],dy=point.clientY-touch.current[1];if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)*1.3)step(dx<0?1:-1);touch.current=null}}><header><span>{String(selected+1).padStart(2,'0')} / {String(visible.length).padStart(2,'0')}</span><div><button type="button" onClick={()=>step(-1)}>Prev</button><button type="button" onClick={()=>step(1)}>Next</button><span>Swipe or ← →</span><button ref={closeRef} type="button" className="lightbox-close" onClick={()=>setSelected(-1)}>Close</button></div></header><div className="lightbox-body"><figure><img src={current.src} srcSet={current.srcSet} sizes={viewerSizes(current)} width={current.width} height={current.height} alt={`${current.place} — ${current.note}`}/></figure><aside><small>{categories.find(([key])=>key===current.cat)?.[1]}</small><h2>{current.place}</h2><p>{current.note}</p><div>iPhone · {current.landscape?'4032 × 3024':'3024 × 4032'} · 12 MP · 2025</div></aside></div></div>}</>;
}
