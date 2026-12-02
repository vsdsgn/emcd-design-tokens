from datetime import date, timedelta
from decimal import Decimal, ROUND_HALF_UP
from statistics import mean
from pathlib import Path
import json, math, random

OUT=Path(__file__).parent
START=date(2026,1,1); END=date(2026,11,30)
DAYS=[START+timedelta(days=i) for i in range((END-START).days+1)]
assert len(DAYS)==334
COINS={'btc':('BTC','SHA-256','PH/s'), 'ltc':('LTC','Scrypt','GH/s'), 'kas':('KAS','kHeavyHash','TH/s'), 'zec':('ZEC','Equihash','MSol/s')}

def streak(statuses, s):
    run=best=0
    for x in statuses:
        run=run+1 if x==s else 0; best=max(best,run)
    return best

def derived(daily,first):
    active=[d for d in daily if d['status']=='active']; states=[d['status'] for d in daily]
    valid=[d for d in daily if d['status']!='not_started']; a=b=None
    if len(valid)>=60: a,b=valid[:30],valid[-30:]
    m1=round(mean(d['hashrate'] for d in a),8) if a and all(d['hashrate'] is not None for d in a) else None
    m2=round(mean(d['hashrate'] for d in b),8) if b and all(d['hashrate'] is not None for d in b) else None
    peak=max(active,key=lambda d:d['hashrate']) if active else None
    return {'active_days':len(active),'longest_active_streak':streak(states,'active'),'inactive_days':states.count('inactive'),'longest_inactive_streak':streak(states,'inactive'),'unknown_days':states.count('unknown'),'mean_active_hashrate':round(mean(d['hashrate'] for d in active),8) if active else None,'peak_daily_hashrate':peak['hashrate'] if peak else None,'peak_daily_date':peak['date'] if peak else None,'first30_mean':m1,'last30_mean':m2,'growth_pct':round((m2/m1-1)*100,4) if m1 is not None and m1>0 and m2 is not None else None,'first30_start':a[0]['date'] if a else None,'first30_end':a[-1]['date'] if a else None,'last30_start':b[0]['date'] if b else None,'last30_end':b[-1]['date'] if b else None}

def make_series(key,first,base,mode='stable',workers=2,seed=1):
    first=date.fromisoformat(first); rng=random.Random(seed); coin,algo,unit=COINS[key]; rows=[]
    for i,d in enumerate(DAYS):
        v=None; status='not_started' if d<first else 'active'
        if d>=first:
            if mode=='dormant' and d>=date(2026,9,20): status='inactive'; v=0
            elif mode=='reactivated' and date(2026,4,1)<=d<=date(2026,6,30): status='inactive';v=0
            elif mode=='zero_baseline' and d<date(2026,3,15): status='inactive';v=0
            elif mode=='missing' and (d>=date(2026,11,1) or i in (19,32,66)): status='unknown';v=None
            elif mode=='growing' and i in (37,89,149,218): status='inactive';v=0
            elif mode=='declining' and i in (55,100,161): status='inactive';v=0
            else:
                trend=1+0.55*i/333 if mode=='growing' else 1-0.55*i/333 if mode=='declining' else 1
                v=round(base*trend*(0.95+0.1*rng.random()),6)
                assert v>0
        rows.append({'date':d.isoformat(),'status':status,'hashrate':v})
    metrics=derived(rows,first)
    active=[r for r in rows if r['status']=='active']
    worker_start=max(first,date(2026,7,29) if key=='zec' else START)
    covered=[r for r in active if r['date']>=worker_start.isoformat()]
    w=None; uptime=None; quality=None
    if covered:
        peak=workers; distinct=workers+max(0,workers//4); new=distinct if first>=START else distinct-peak
        w={'distinct_observed':distinct,'peak_in_day':peak,'new_observed':new,'from':worker_start.isoformat(),'to':END.isoformat(),'oldest_observed_at':max(first,date(2023,4,13)).isoformat(),'models':None}
        if key=='btc' and workers>=10 and active[-1]['date']>= '2026-07-14':
            known=round(peak*0.6)
            w['models']={'from':max(first,date(2026,7,14)).isoformat(),'to':active[-1]['date'],'observed_denominator':peak,'recognized':known,'unknown':peak-known,'counts':[{'model':'Synthetic model A','count':known//2},{'model':'Synthetic model B','count':known-known//2}]}
        uptime={'observed_hash_weighted_pct':round(94+rng.random()*5,2),'from':worker_start.isoformat(),'to':END.isoformat(),'method':'observed_worker_days_only'}
        if any(r['date']>='2026-07-10' for r in covered):
            quality={'reject_pct':round(0.1+rng.random()*0.35,3),'accepted_shares':str(len(covered)*max(1,workers)*1000),'from':max(first,worker_start,date(2026,7,10)).isoformat(),'to':END.isoformat()}
    return {'id':key,'coin':coin,'algorithm':algo,'unit':unit,'first_mined_at':first.isoformat(),'coverage_start':START.isoformat(),'coverage_end':END.isoformat(),'daily':rows,'workers':w,'uptime':uptime,'share_quality':quality,'metrics':metrics}

D=Decimal

def fmt(v,n): return str(v.quantize(D(10)**-n,rounding=ROUND_HALF_UP))
def make_rewards(series,coin=None):
    coin=coin or series['coin']; key=series['id']; merge=coin!=series['coin']
    # Entirely invented yields and FX; designed to exercise formatting, not price forecasts.
    yields={'BTC':D('0.0011'),'LTC':D('0.00085'),'KAS':D('2.4'),'ZEC':D('0.003'),'DOGE':D('0.92'),'FB':D('0.008'),'PEP':D('1.8'),'DINGO':D('0.06'),'CAU':D('0.09')}
    prices={'BTC':D('65000'),'LTC':D('80'),'KAS':D('0.065'),'ZEC':D('110'),'DOGE':D('0.095'),'FB':D('0.12'),'PEP':D('0.0005'),'DINGO':D('0.002'),'CAU':D('0.07')}
    vals=[]
    for i,r in enumerate(series['daily']):
        if r['status']!='active':continue
        amount=(D(str(r['hashrate']))*yields[coin]).quantize(D('0.00000001'),rounding=ROUND_HALF_UP)
        fx=prices[coin]*(D('0.85')+D(str(round((math.sin(i/34)+1)*0.15,5))))
        vals.append((r['date'],amount,amount*fx))
    # Missing operational samples do not imply missing reward records; for the quality fixture hide rewards instead of false totals.
    if series['metrics']['unknown_days']>0: return {'coin':coin,'primary_series_id':key,'merge':merge,**{k:None for k in ('net_accrued_coin','net_accrued_usd_historical','pool_payout_coin','pool_payout_usd_historical','external_payout_coin','best_accrual_day','best_accrual_coin','best_accrual_usd_historical')}}
    total=sum((v[1] for v in vals),D(0)); usd=sum((v[2] for v in vals),D(0)); best=max(vals,key=lambda v:v[1]) if vals else None
    # Mock payout ledger as subset of accruals paid on same day, solely for consistent demo data.
    paid=[v for v in vals if v[0]!= (vals[-1][0] if vals else '')]; payout=sum((v[1] for v in paid),D(0)); payout_usd=sum((v[2] for v in paid),D(0))
    return {'coin':coin,'primary_series_id':key,'merge':merge,'net_accrued_coin':fmt(total,8),'net_accrued_usd_historical':fmt(usd,2),'pool_payout_coin':fmt(payout,8),'pool_payout_usd_historical':fmt(payout_usd,2),'external_payout_coin':fmt(payout*D('.7'),8),'best_accrual_day':best[0] if best else None,'best_accrual_coin':fmt(best[1],8) if best else None,'best_accrual_usd_historical':fmt(best[2],2) if best else None}

def refs(n=0):return {'lifetime_registered':n+4 if n else 0,'registered_in_period':n+1 if n else 0,'first_activated_in_period':n,'active_in_period':n+2 if n else 0,'historical_reward_usd':fmt(D(n)*D('7.43'),2),'mean_hash_by_series':[{'series_id':'btc','unit':'PH/s','value':round(n*.12,4)}] if n else []}

def persona(key,label,series,segment,lifecycle,monitor=False,history=True,first=None,last=None,prior=None,refn=0,managed=False,extra=None):
    if first is None and series:first=min(s['first_mined_at'] for s in series)
    if last is None and series:
        a=[r['date'] for s in series for r in s['daily'] if r['status']=='active'];last=max(a) if a else None
    states=[]
    for i,d in enumerate(DAYS):
        ss=[s['daily'][i]['status'] for s in series]
        if 'active' in ss:state='active'
        elif 'unknown' in ss or not history:state='unknown'
        elif first and d.isoformat()>=first:state='inactive'
        else:state='not_started'
        states.append(state)
    rewards=[make_rewards(s) for s in series]
    for k,coins in (extra or {}).items():
        s=next(s for s in series if s['id']==k);rewards.extend(make_rewards(s,c) for c in coins)
    return {'key':key,'label':label,'first_mined_at':first,'last_mined_at':last,'history_known':history,'analytics_segment':segment,'flags':{'monitoring_connected':monitor,'monitoring_eligible':bool(series),'referral_eligible':bool(series),'managed_account':managed,'expansion_eligible':bool(series),'percentile_approved':False,'coinhold_approved':False},'series':series,'rewards':rewards,'referrals':refs(refn),'prior_year':prior,'expected':{'lifecycle':lifecycle,'account_active_days':states.count('active'),'account_longest_active_streak':streak(states,'active'),'account_inactive_days':states.count('inactive'),'account_unknown_days':states.count('unknown')}}

p=[]
p.append(persona('growing','Growing miner',[make_series('btc','2024-10-08',.142,'growing',2,10)],'small','active'))
p.append(persona('stable','Stable miner',[make_series('btc','2023-04-21',.33,'stable',4,11)],'small','active',monitor=True))
p.append(persona('new','First mining year',[make_series('btc','2026-10-20',.18,'stable',2,12)],'small','new'))
p.append(persona('dormant','No mining on EMCD recently',[make_series('btc','2025-03-08',1.8,'dormant',18,13)],'medium','dormant_2026'))
p.append(persona('returning','Returned after a pause',[make_series('btc','2024-05-20',2.6,'reactivated',24,14)],'medium','reactivated'))
p.append(persona('large','Managed industrial operator',[make_series('btc','2022-09-10',78,'growing',690,15)],'vip','active',managed=True))
p.append(persona('referrer','Referral-driven miner',[make_series('btc','2025-03-20',.7,'stable',6,16)],'small','active',refn=7))
p.append(persona('multi','Multi-coin and merged rewards',[make_series('btc','2024-01-08',3.1,'stable',30,17),make_series('ltc','2025-08-19',31.3,'stable',5,18),make_series('kas','2026-02-06',25.5,'stable',2,19)],'medium','active',extra={'btc':['FB'],'ltc':['DOGE','PEP','DINGO'],'kas':['CAU']}))
p.append(persona('partial','Altcoin with partial worker coverage',[make_series('zec','2026-06-10',1.1,'stable',3,20)],'only_alt','active',monitor=None))
p.append(persona('missing','Unknown recent activity',[make_series('btc','2024-05-06',.9,'missing',8,21)],'small','unknown',monitor=None))
p.append(persona('decline','Declining but still active',[make_series('btc','2025-01-11',4.5,'declining',42,22)],'medium','active',monitor=False))
p.append(persona('zero_baseline','Zero first window, active again',[make_series('btc','2024-02-15',.42,'zero_baseline',4,23)],'small','reactivated'))
p.append(persona('prior_only','Mined in 2025, not in 2026',[],'small','prior_only',first='2024-10-10',last='2025-11-20',prior={'year':2025,'verified':True,'active_days':182,'net_accrued_by_coin':[{'coin':'BTC','amount':'0.05412000'}]}))
p.append(persona('never','Never mined',[],None,'never_mined',monitor=None))

# Validate consistent date axis, states, metrics, coverage, merge and referral rules.
for x in p:
    ids={s['id'] for s in x['series']};assert len(ids)==len(x['series'])
    for s in x['series']:
        assert [r['date'] for r in s['daily']]==[d.isoformat() for d in DAYS]
        for r in s['daily']:
            assert (r['status']=='active' and r['hashrate']>0) or (r['status']=='inactive' and r['hashrate']==0) or (r['status'] in ('unknown','not_started') and r['hashrate'] is None)
        assert derived(s['daily'],s['first_mined_at'])==s['metrics']
        m=s['metrics'];assert m['longest_active_streak']<=m['active_days']
        if m['peak_daily_hashrate'] is not None:assert m['peak_daily_hashrate']>=m['mean_active_hashrate']
        if s['workers']:
            w=s['workers'];assert w['distinct_observed']>=w['peak_in_day'] and w['new_observed']<=w['distinct_observed']
            if s['id']=='zec':assert w['from']>='2026-07-29'
            if w['models']:
                a=w['models'];assert a['from']>='2026-07-14' and a['recognized']+a['unknown']==a['observed_denominator'] and sum(b['count'] for b in a['counts'])==a['recognized']
        if s['share_quality']:assert s['share_quality']['from']>='2026-07-10'
    for r in x['rewards']:
        assert r['primary_series_id'] in ids
        if r['merge']:assert r['coin'] not in [s['coin'] for s in x['series']]
        if r['net_accrued_coin'] is not None:
            assert D(r['net_accrued_coin'])>=D(r['pool_payout_coin'])>=D(r['external_payout_coin'])>=0
            if r['best_accrual_day']:assert any(z['date']==r['best_accrual_day'] and z['status']=='active' for s in x['series'] if s['id']==r['primary_series_id'] for z in s['daily'])
    r=x['referrals'];assert r['first_activated_in_period']<=r['active_in_period']<=r['lifetime_registered']
    assert x['expected']['account_active_days']<=334
assert next(x for x in p if x['key']=='zero_baseline')['series'][0]['metrics']['growth_pct'] is None
assert next(x for x in p if x['key']=='new')['series'][0]['metrics']['growth_pct'] is None
assert next(x for x in p if x['key']=='dormant')['series'][0]['metrics']['growth_pct']==-100.0
obj={'schema_version':'0.3','synthetic':True,'period':{'start':START.isoformat(),'end':END.isoformat(),'timezone':'UTC'},'personas':p}
(OUT/'SYNTHETIC_FIXTURES.json').write_text(json.dumps(obj,ensure_ascii=False,separators=(',',':'))+'\n',encoding='utf-8')
print(f'Validated {len(p)} personas, {sum(len(s["daily"]) for x in p for s in x["series"])} daily records, {sum(len(x["rewards"]) for x in p)} reward entries.')
for x in p:print(x['key'],x['expected']['lifecycle'],x['expected']['account_active_days'],[s['metrics']['growth_pct'] for s in x['series']])
