import sherpa_onnx as s,glob,time,subprocess,numpy as np,soundfile as sf
d=glob.glob("st3/*")[0]+"/"
m=s.OfflineTtsSupertonicModelConfig(duration_predictor=d+"duration_predictor.int8.onnx",text_encoder=d+"text_encoder.int8.onnx",vector_estimator=d+"vector_estimator.int8.onnx",vocoder=d+"vocoder.int8.onnx",tts_json=d+"tts.json",unicode_indexer=d+"unicode_indexer.bin",voice_style=d+"voice.bin")
t=s.OfflineTts(s.OfflineTtsConfig(model=s.OfflineTtsModelConfig(supertonic=m,num_threads=4)))
def say(x,sid,steps=24,speed=.92):
    g=s.GenerationConfig();g.sid=sid;g.num_steps=steps;g.speed=speed;g.extra={"lang":"tr"};return t.generate(x,g)
def f0(y,sr):
    r=[]
    for i in range(0,len(y)-2048,2048):
        w=y[i:i+2048]*np.hanning(2048)
        if (w**2).mean()<1e-4:continue
        a=np.correlate(w,w,'full')[2047:];lo,hi=int(sr/350),int(sr/65);k=lo+a[lo:hi].argmax()
        if a[k]>.35*a[0]:r.append(sr/k)
    return np.median(r) if r else 0
if __name__=="__main__":
    print("ses sayisi",t.num_speakers,"hz",t.sample_rate);M=[]
    for i in range(t.num_speakers):
        q=time.time();a=say("Hamd, âlemlerin Rabbi olan Allah'a aittir.",i);y=np.array(a.samples);p=f0(y,a.sample_rate);print(i,"perde",round(p),"sure",round(len(y)/a.sample_rate,1),"uretim",round(time.time()-q,1))
