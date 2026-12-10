export const LONG_NUMBER='1234567890'.repeat(8)+'.12345678 ETC';
export const LONG_AGE='Обновлено 123456 минут назад — letzte bestätigte Aktualisierung';
const scenarios=[];
function scenario(name,options={}){
 scenarios.push({name,count:4,width:1096,viewport:1440,scale:1,dir:'ltr',layout:'row',updated:'5 мин назад',...options});
}
for(const count of [2,3,4])for(const [width,viewport] of [[1096,1440],[600,1440],[343,1440],[343,375]])for(const dir of ['ltr','rtl'])for(const scale of [1,2])scenario(`main-${count}-${width}-${viewport}-${dir}-${scale}`,{count,width,viewport,dir,scale});
for(const kind of ['long-age','long-number','both-long'])for(const count of [2,4])for(const [width,viewport] of [[1096,1440],[343,375]])for(const dir of ['ltr','rtl'])for(const scale of [1,2])scenario(`${kind}-${count}-${width}-${dir}-${scale}`,{count,width,viewport,dir,scale,updated:kind==='long-number'?'5 мин назад':LONG_AGE,longNumber:kind!=='long-age'});
for(const [name,options] of Object.entries({header:{showHeader:true},info:{info:true},'header-info':{showHeader:true,info:true},'no-divider':{showDivider:false},'no-captions':{showCaptions:false},'all-options':{showHeader:true,info:true,showDivider:false,showCaptions:false}}))for(const dir of ['ltr','rtl'])scenario(`${name}-${dir}`,{dir,...options});
for(const count of [0,1])for(const dir of ['ltr','rtl'])scenario(`edge-${count}-${dir}`,{count,dir,width:343,viewport:375});
for(const [name,updated]of [['absent',undefined],['empty',''],['zero',0]])for(const dir of ['ltr','rtl'])scenario(`updated-${name}-${dir}`,{updated,dir});
for(const layout of ['stack','hero'])for(const dir of ['ltr','rtl'])scenario(`control-${layout}-${dir}`,{layout,dir,count:3,width:343,viewport:375,control:true});
for(const showHeader of [false,true])for(const dir of ['ltr','rtl'])scenario(`control-nodata-${showHeader}-${dir}`,{dir,showHeader,state:'no-data',control:true});
export const fixtures={};
export const cases=[];
for(const s of scenarios)for(const fit of [false,true]){
 const stats=Array.from({length:s.count},(_,i)=>({label:i===s.count-1?'Сумма к выплате':'Начисления '+(i+1),value:s.longNumber?LONG_NUMBER:'42 592.58 ETC',caption:'≈ $191.23',...(s.info?{info:'Информация о показателе'}:{})}));
 for(const state of s.state?['no-data']:['default','stale']){
  const props={stats,layout:s.layout,state,updated:s.updated,label:'Доход',showHeader:!!s.showHeader,...(s.showHeader?{title:'Статистика начислений',headerTrailing:'Период'}:{}),showCaptions:s.showCaptions!==false,showDivider:s.showDivider!==false};
  const fixture=JSON.stringify(props);fixtures[fixture]=props;
  cases.push({...s,fit,state,fixture,props,pair:`${s.name}/${fit}`,id:`${s.name}/${fit}/${state}`});
 }
}
