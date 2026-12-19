use std::fmt::Write;
use std::cell::RefCell;

const W: [f64; 21] = [0.212,1.2931,2.3065,8.2956,6.4133,0.8334,3.0194,0.001,1.8722,0.1666,0.796,1.4835,0.0614,0.2629,1.6483,0.6014,1.8729,0.5425,0.0912,0.0658,0.1542];
thread_local! { static OUTPUT: RefCell<Vec<u8>> = const { RefCell::new(Vec::new()) }; }
fn output(s: String) { OUTPUT.with(|v| *v.borrow_mut() = s.into_bytes()); }
#[no_mangle]
pub extern "C" fn result_ptr() -> *const u8 { OUTPUT.with(|v| v.borrow().as_ptr()) }
#[no_mangle]
pub extern "C" fn result_len() -> usize { OUTPUT.with(|v| v.borrow().len()) }
#[no_mangle]
pub extern "C" fn fsrs_new() { output("{\"d\":0,\"s\":0,\"due\":0,\"last\":0,\"reps\":0,\"lapses\":0}".into()); }
#[no_mangle]
pub extern "C" fn retrievability(s: f64, last: f64, now: f64) -> f64 {
    if s <= 0.0 { return 0.0; }
    (1.0 + (0.9_f64.powf(-1.0 / W[20]) - 1.0) * (now-last).max(0.0)/s).powf(-W[20])
}
#[no_mangle]
pub extern "C" fn fsrs_next(d: f64, s: f64, last: f64, reps: u32, lapses: u32, rating: u32, now: f64) {
    if !(1..=4).contains(&rating) || !now.is_finite() { output("null".into()); return; }
    let g=rating as f64;
    let init_d=|v: f64| W[4]-(W[5]*(v-1.0)).exp()+1.0;
    let (new_s,new_d)=if reps==0 || s<=0.0 { (W[(rating-1) as usize],init_d(g)) } else {
        let r=retrievability(s,last,now);
        let nd=W[7]*init_d(4.0)+(1.0-W[7])*(d-W[6]*(g-3.0)*(10.0-d)/9.0);
        let ns=if (now-last).max(0.0)<1.0 {
            let growth=(W[17]*(g-3.0+W[18])).exp()*s.powf(-W[19]);
            s*if rating>=2 {growth.max(1.0)} else {growth}
        } else if rating==1 {
            (s/(W[17]*W[18]).exp()).min(W[11]*d.powf(-W[12])*((s+1.0).powf(W[13])-1.0)*(W[14]*(1.0-r)).exp())
        } else {
            s*(1.0+W[8].exp()*(11.0-d)*s.powf(-W[9])*((W[10]*(1.0-r)).exp()-1.0)*if rating==2 {W[15]} else {1.0}*if rating==4 {W[16]} else {1.0})
        };
        (ns,nd)
    };
    let ns=new_s.clamp(0.001,36500.0);
    let due=now+if rating==1 {10.0/1440.0} else {ns.round().clamp(1.0,36500.0)};
    output(format!("{{\"d\":{},\"s\":{},\"due\":{},\"last\":{},\"reps\":{},\"lapses\":{}}}",new_d.clamp(1.0,10.0),ns,due,now,reps+1,lapses+u32::from(rating==1&&reps>0)));
}
type Point=(f64,f64);
struct Drawing { w:f64,h:f64,co:f64,si:f64,ca:f64,sa:f64,layers:[String;3] }
impl Drawing {
    fn transform(&self,p:Point)->Point {(self.w/2.0+p.0*self.co-p.1*self.si,self.h/2.0+p.0*self.si+p.1*self.co)}
    fn coord(&self,p:Point)->String {let q=self.transform(p);format!("{:.2},{:.2}",q.0,q.1)}
    fn regular(&mut self,x:f64,y:f64,r:f64,n:usize,phase:f64) {
        let p:Vec<_>=(0..n).map(|k|{let t=phase+k as f64*std::f64::consts::TAU/n as f64;(x+r*t.cos(),y+r*t.sin())}).collect();
        self.polygon(&p);
    }
    fn polygon(&mut self,points:&[Point]) {
        let visible:Vec<_>=points.iter().map(|&p|self.transform(p)).collect();
        if visible.iter().all(|p|p.0 < -1.0)||visible.iter().all(|p|p.0>self.w+1.0)||visible.iter().all(|p|p.1 < -1.0)||visible.iter().all(|p|p.1>self.h+1.0) {return;}
        self.layers[1].push('M');
        for (i,&p) in points.iter().enumerate() {if i>0 {self.layers[1].push('L');}let text=self.coord(p);self.layers[1].push_str(&text);}
        self.layers[1].push('Z');
        let n=points.len();let mut mids=Vec::new();let mut dirs=Vec::new();
        for i in 0..n {let a=points[i];let b=points[(i+1)%n];mids.push(((a.0+b.0)/2.0,(a.1+b.1)/2.0));dirs.push((b.0-a.0,b.1-a.1));}
        let mid_strings:Vec<_>=mids.iter().map(|&p|self.coord(p)).collect();
        let mut links=Vec::new();let mut tips=Vec::new();
        for i in 0..n {
            let a=mids[i];let u=dirs[i];let dx=u.0*self.ca-u.1*self.sa;let dy=u.0*self.sa+u.1*self.ca;
            let mut best=f64::INFINITY;let mut next=(i+1)%n;
            for j in 0..n {if i==j {continue;}let b=mids[j];let v=dirs[j];let ex= -v.0*self.ca-v.1*self.sa;let ey=v.0*self.sa-v.1*self.ca;let det=dx*ey-dy*ex;if det.abs()<1e-9 {continue;}
                let t=((b.0-a.0)*ey-(b.1-a.1)*ex)/det;let other=((b.0-a.0)*dy-(b.1-a.1)*dx)/det;
                if t>1e-9&&other>1e-9&&t<best {best=t;next=j;}
            }
            if !best.is_finite() {best=0.0;}
            let ps=self.coord((a.0+dx*best,a.1+dy*best));
            let _=write!(self.layers[0],"M{}L{}L{}",mid_strings[i],ps,mid_strings[next]);links.push(next);tips.push(ps);
        }
        let mut visited=vec![false;n];
        for i in 0..n {if visited[i] {continue;}self.layers[2].push('M');let mut j=i;let mut first=true;
            while !visited[j] {visited[j]=true;if !first {self.layers[2].push('L');}first=false;let _=write!(self.layers[2],"{}L{}",mid_strings[j],tips[j]);j=links[j];}
            self.layers[2].push('Z');
        }
    }
}
#[no_mangle]
pub extern "C" fn pattern(seed:u32,w:f64,h:f64,tiling:i32,angle:f64,scale:f64) {
    let w=if w.is_finite(){w.clamp(1.0,4096.0)}else{400.0};let h=if h.is_finite(){h.clamp(1.0,4096.0)}else{200.0};
    let tiling=if tiling<0 {(seed%5) as i32}else{tiling.rem_euclid(5)};
    let angle=if angle<0.0 {30.0+((seed>>5)%4900) as f64/100.0}else{angle.clamp(30.0,78.0)};
    let r=if scale<0.0 {30.0+((seed>>13)%30) as f64}else{scale.clamp(16.0,180.0)};
    let rotation=((seed>>23)%12) as f64*std::f64::consts::PI/12.0;
    let a=angle.to_radians();let mut d=Drawing{w,h,co:rotation.cos(),si:rotation.sin(),ca:a.cos(),sa:a.sin(),layers:[String::new(),String::new(),String::new()]};
    let extent=w.hypot(h)/2.0+r*1.5;let root3=3.0_f64.sqrt();
    match tiling {
        0=>{let count=(extent/r).ceil() as i32;for i in -count..=count {for j in -count..=count {let x=i as f64*r;let y=j as f64*r;d.polygon(&[(x,y),(x+r,y),(x+r,y+r),(x,y+r)]);}}},
        1=>{let count=(extent/r).ceil() as i32;for i in -count..=count {for j in -count..=count {d.regular(i as f64*1.5*r,(j as f64+(i%2) as f64/2.0)*root3*r,r,6,0.0);}}},
        2=>{let dy=root3*r/2.0;let count=(extent/dy).ceil() as i32+1;for i in -count..=count {for j in -count..=count {let x=(i as f64+j as f64/2.0)*r;let y=j as f64*dy;d.polygon(&[(x,y),(x+r,y),(x+r/2.0,y+dy)]);d.polygon(&[(x+r,y),(x+1.5*r,y+dy),(x+r/2.0,y+dy)]);}}},
        3=>{let pitch=r*(1.0+2.0_f64.sqrt());let radius=r/(2.0-2.0_f64.sqrt()).sqrt();let count=(extent/pitch).ceil() as i32+1;for i in -count..=count {for j in -count..=count {d.regular(i as f64*pitch,j as f64*pitch,radius,8,std::f64::consts::PI/8.0);d.regular((i as f64+0.5)*pitch,(j as f64+0.5)*pitch,r/2.0_f64.sqrt(),4,0.0);}}},
        _=>{let count=(extent/(root3*r)).ceil() as i32+2;for i in -count..=count {for j in -count..=count {let x=(2*i+j) as f64*r;let y=j as f64*root3*r;d.regular(x,y,r,6,0.0);d.polygon(&[(x+r,y),(x+1.5*r,y+root3*r/2.0),(x+0.5*r,y+root3*r/2.0)]);d.polygon(&[(x+1.5*r,y+root3*r/2.0),(x+2.5*r,y+root3*r/2.0),(x+2.0*r,y+root3*r)]);}}}
    }
    output(format!("{{\"paths\":[\"{}\",\"{}\",\"{}\"],\"viewBox\":\"0 0 {} {}\",\"tiling\":{},\"angle\":{}}}",d.layers[0],d.layers[1],d.layers[2],w,h,tiling,angle));
}
