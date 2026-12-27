(() => {
  const looks = [
    ['hero2.jpg', 'A woman in copper sequins beside a red beaded bodice in the atelier', ''],
    ['hero%203.jpg', 'Kente bodice with a sculptural black train', '50% 35%'],
    ['1.jpg', 'Two menswear looks in gold and burgundy', '50% 12%']
  ];
  const controls = document.querySelector('.look-controls');
  const portrait = document.getElementById('portrait');
  let index = 0;
  function original(){
      const [file,alt,crop] = looks[index];
      const basename = file.replace('%20','').replace('.jpg','');
      portrait.parentElement.querySelector('source').type='image/avif'
      portrait.parentElement.querySelector('source').srcset = 'image/web/'+basename+'-mobile.avif';
      const widths = index === 0 ? [400,720,1080,1440] : [400,720,1080];
      portrait.srcset = widths.map(w=>'image/web/'+basename+'-'+w+'.webp '+w+'w').join(', ');
      portrait.src = 'image/' + file;
      portrait.alt = alt;
      portrait.style.objectPosition = crop;
  }
  let seasonal=false
  function display(){
    const selection=window.winterLooks
    const item=selection && (seasonal ? [selection[0],selection[1],selection[2]][index] : index===1?selection[1]:null)
    if(item){
      const path='image/web/'+item.name+'-'
      portrait.parentElement.querySelector('source').type='image/webp'
      portrait.parentElement.querySelector('source').srcset=path+'420.webp 420w,'+path+'800.webp 800w'
      portrait.srcset=item.widths.map(w=>path+w+'.webp '+w+'w').join(',')
      portrait.src=path+'800.webp'
      portrait.alt=item.alt
      portrait.style.objectPosition='50% '+item.pos+'%'
    }else{
      original()
    }
    controls.querySelector('b').textContent=String(index+1).padStart(2,'0')
    controls.style.setProperty('--at',index*100+'%')
  }
  window.setWinterLook=on=>{seasonal=on;index=0;display()}
  controls.hidden = false;
  controls.querySelectorAll('button').forEach((button, i) => {
    button.onclick = () => {
      index = (index + (i ? 1 : -1) + looks.length) % looks.length;
      display()
      const alt=portrait.alt
      document.getElementById('announce').textContent = 'Look '+(index+1)+' of '+looks.length+'. '+alt;
      if (!seasonal && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        portrait.animate([{opacity:.65,transform:'scale(1.02)'},{opacity:1,transform:'scale(1)'}],{duration:400,easing:'ease-out'});
      }
    };
  });
})();
