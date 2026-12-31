from st import *
import sherpa_onnx as s
d="sherpa-onnx-whisper-small/";R=s.OfflineRecognizer.from_whisper(encoder=d+"small-encoder.int8.onnx",decoder=d+"small-decoder.int8.onnx",tokens=d+"small-tokens.txt",language="tr",task="transcribe",num_threads=4)
def duy(y,sr):
    sf.write("/tmp/a.wav",y,sr);subprocess.run(["ffmpeg","-y","-loglevel","error","-i","/tmp/a.wav","-ar","16000","/tmp/b.wav"]);z,q=sf.read("/tmp/b.wav",dtype="float32")
    t=R.create_stream();t.accept_waveform(q,z);R.decode_stream(t);return t.result.text.strip()
if __name__=="__main__":
    for x in ["Rahmân, Rahîm Allah'ın ismiyle.","Rahman, Rahim Allah'ın ismiyle.","Rahmaan, Rahiim Allah'ın ismiyle.","Rahmaan, Rahim, Allah'ın ismiyle."]:
        for k in range(2):
            a=say(x,6,32,.88);print(x,"→",duy(np.array(a.samples),a.sample_rate),flush=True)
