# voice 2 (hm_omega via bolna2) with a tighter rhythm: short stops between thoughts, long ones only at marked reveals
# usage: KOKORO_DIR=~/tts python3 voice_tight.py script.txt -o voice.wav --voice omega   (needs ~/reelkit/voice from the skill)
import os, sys
VD = os.path.expanduser('~/reelkit/voice'); sys.path.insert(0, VD)
import bolna, bolna2
bolna.GAP.update({"flow": 0.05, "beat": 0.24, "q": 0.30, "drama": 0.62, "scene": 0.28})
bolna.BASE = 1.15
sys.argv = ['bolna2.py'] + sys.argv[1:]
src = open(os.path.join(VD, 'bolna2.py')).read().split('if __name__ == "__main__":')[1]
exec('if True:' + src, bolna2.__dict__)
