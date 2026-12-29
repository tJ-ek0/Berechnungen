# Startet alle Tests parallel und zeigt nur Fehler und Endstände
import glob, os, subprocess
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), *['..'] * 4))
fehler = 0
wurzel = subprocess.run(['npm', 'root', '-g'], capture_output=True, text=True).stdout.strip()
env = {**os.environ, 'NODE_PATH': os.pathsep.join(x for x in [wurzel, os.environ.get('NODE_PATH')] if x)}
seiten = sorted(f[:-5] for f in glob.glob('*.html'))
tools = [s for s in seiten if 'data-tool-id' in open(s + '.html', encoding='utf-8').read()]
teil = lambda l, n: [l[len(l) * i // n:len(l) * (i + 1) // n] for i in range(n)]
def lauf(jobs):
    global fehler
    ps = [(j, subprocess.Popen(['node', 'tests/' + j[0] + '.js', *j[1]], env=env, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)) for j in jobs]
    for j, p in ps:
        z = p.communicate()[0].strip().split('\n')
        fehler |= p.returncode != 0
        for x in [x for x in z if 'FEHLER' in x or 'FAIL ' in x][:8]: print('  !', x[:220])
        print(j[0], '->', z[-1][:160], '| Exit', p.returncode)
lauf([('tools_test', t) for t in teil(seiten, 4)] + [('funktionen_test', t) for t in teil(tools, 2)])
lauf([(x, []) for x in ['syntax_check', 'shared_test', 'ablauf_test', 'csv_test', 'kurven_test', 'tank_test', 'prinzip_test', 'eh_test', 'qr_test', 'statistik_test', 'update_test']])
raise SystemExit(int(fehler))
