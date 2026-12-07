# WSJ 기사별 음성(mp3) 만들기: python3 scripts/press-audio.py 2026-12-03
# 새 날짜를 만들면 이전 날짜의 음성 폴더는 모두 지운다(지침). 이미 만든 파일은 건너뛰어 중간부터 이어 만든다.
import json, os, re, shutil, subprocess, sys, urllib.request, time

VOICE = 'L4az9Gb378GIycFl2nAB'  # 확정 목소리 1 (속도는 파일에 굽지 않고 플레이어에서 조절)
MARK = ' ▶ 첨언: '
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')

def sino(n):  # 2020 -> 이천이십
    d = '영일이삼사오육칠팔구'; out = ''
    for v, u in ((1000, '천'), (100, '백'), (10, '십')):
        q, n = divmod(n, v)
        if q: out += ('' if q == 1 else d[q]) + u
    return out + (d[n] if n else '')

def prep(t):  # '2020~2022년식'은 '이천이십 년식부터 이천이십이 년식까지'로 읽게 한다
    t = re.sub(r'\s*\([一-鿿]+\)', '', t).translate(str.maketrans('美中日韓北李', '미중일한북이'))  # 한자는 중국어로 읽힌다
    t = re.sub(r'(\d{4})~(\d{4})년식', lambda m: f'{sino(int(m[1]))} 년식부터 {sino(int(m[2]))} 년식까지', t)
    return re.sub(r'(\d{4})년식', lambda m: f'{sino(int(m[1]))} 년식', t)

def article_text(a):
    body = a['body'].replace(MARK, '\n\n첨언. ')
    body = re.sub(r'\[현황\]\s*', '현황. ', body)       # 국내 뉴스 브리핑 본문: [현황] … [시사점] …
    body = re.sub(r'\s*\[시사점\]\s*', '\n\n시사점. ', body)
    return prep(re.sub(r'[\[\]]', '', '\n\n'.join(x for x in (a['headline'] + '.', a.get('sub', ''), body) if x)))

def synth_say(text, out):  # --say: 맥 내장 음성(무료). 일레븐랩스 한도가 없을 때 쓴다
    raw = out + '.aiff'
    subprocess.run(['say', '-v', 'Yuna', '-o', raw], input=text.encode(), check=True)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', raw, '-b:a', '48k', '-ac', '1', out], check=True)
    os.remove(raw)

def synth(text, out):
    env = dict(l.strip().split('=', 1) for l in open(os.path.expanduser('~/.config/elevenlabs/env')) if '=' in l)
    req = urllib.request.Request(f'https://api.elevenlabs.io/v1/text-to-speech/{VOICE}?output_format=mp3_44100_64',
        data=json.dumps({'text': text, 'model_id': 'eleven_multilingual_v2'}).encode(),
        headers={'xi-api-key': env['ELEVENLABS_API_KEY'].strip().strip('"\''), 'content-type': 'application/json'})
    raw = out + '.raw'
    open(raw, 'wb').write(urllib.request.urlopen(req, timeout=180).read())
    # 문장 사이 긴 멈춤을 0.15초로 줄인다(일레븐랩스는 문장·문단마다 0.4~1.1초씩 쉼)
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-f', 'mp3', '-i', raw, '-af',
        'silenceremove=start_periods=1:start_silence=0.05:start_threshold=-40dB:stop_periods=-1:stop_duration=0.3:stop_silence=0.15:stop_threshold=-40dB',
        '-b:a', '48k', '-ac', '1', out], check=True)
    os.remove(raw)

if __name__ == '__main__':
    # 사용: press-audio.py <날짜> [--private --content <content.json>] [--say]
    #  --private: 운영자 전용 호. 음성을 공개 폴더가 아닌 private-audio/<날짜>/ 에 만들고(press-upload.mjs 가 비공개 저장소로 올린다),
    #             공개 사이트에는 본문이 없으므로 기사 글은 --content 로 준 content.json 에서 읽는다.
    args = sys.argv[1:]
    day = args[0]
    private = '--private' in args
    content = args[args.index('--content') + 1] if '--content' in args else None
    if private and not content: sys.exit('--private 에는 --content <content.json> 이 필요해요')
    base = os.path.join(ROOT, 'private-audio' if private else 'public/press/audio')
    os.makedirs(base, exist_ok=True)
    for d in [] if '_' in day else os.listdir(base):  # 이전 날짜 음성 삭제. 종합뉴스(날짜_news) 등은 WSJ 음성을 지우지 않는다
        if d != day and os.path.isdir(os.path.join(base, d)):
            shutil.rmtree(os.path.join(base, d)); print('삭제', d)
    os.makedirs(os.path.join(base, day), exist_ok=True)
    arts = json.load(open(content or os.path.join(ROOT, f'src/data/press/{day}.json')))['articles']
    chars = 0
    for i, a in enumerate(arts):
        out = os.path.join(base, day, f'{i:02d}.mp3')
        if os.path.exists(out): continue
        t = article_text(a); chars += len(t)
        for k in range(3):
            try: (synth_say if '--say' in args else synth)(t, out); break
            except Exception as e:
                print(i, '실패', k + 1, e); time.sleep(5 * (k + 1))
        else: sys.exit(f'{i}번 기사 실패로 중단 (이어서 다시 실행하면 이어 만듦)')
        print(f'{i + 1}/{len(arts)} ok ({len(t)}자)', flush=True)
    print('완료, 이번에 쓴 글자', chars)
