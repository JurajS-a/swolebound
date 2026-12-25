"""python3 make.py <id> ...   draws bosses for good (about a minute each), adds their floor shadows and lists them in bosses.json
IDS says which script draws which boss; its folder and its id in the game data are the same word."""
import sys,os,json,subprocess
IDS={'dumbbell-ogre':'bell_ogre','sir-skipsalot':'skipsalot','deadlifter':'deadlifter','count-repula':'repula','dragon-flye':'flye','skull-crusher':'crusher','bearbell':'bear','abracadabs':'abracadabs','treeceps':'treeceps','calf-raiser':'calfraiser','hamstringer':'hamstringer','wyrm-up':'wyrmup','kraken-a-sweat':'kraken','captain-peg-day':'pegday','hammerhead-curl':'hammerhead','crabs-of-steel':'crabs','rest-day-siren':'siren','moby-thicc':'moby'}
if __name__=='__main__':
    here=os.path.dirname(os.path.abspath(__file__)); up=os.path.dirname(here)
    for i in sys.argv[1:]:
        subprocess.run([sys.executable,f'{here}/{IDS[i]}.py',f'{up}/{i}'],check=True); c=json.load(open(f'{up}/{i}/boss.json'))['cls']
        subprocess.run([sys.executable,f'{here}/scene.py','shades',c,f'{up}/scenes',f'{up}/{i}'],check=True)
        done=[json.load(open(f'{up}/{k}/boss.json')) for k in IDS if os.path.exists(f'{up}/{k}/boss.json')]
        json.dump([dict(id=b['id'],name=b['name'],cls=b['cls']) for b in done],open(f'{up}/bosses.json','w'),indent=1); print('made',i,flush=True)
