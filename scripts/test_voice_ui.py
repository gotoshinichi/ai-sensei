"""Browser regression check. Run with Playwright installed and Web on port 3100.
All API responses are synthetic; no OpenAI requests or personal audio are used.
"""
import io
import json
from pathlib import Path
import struct
from urllib.parse import urlparse, parse_qs
import wave
from playwright.sync_api import sync_playwright, expect


def audio_bytes():
    out=io.BytesIO()
    with wave.open(out,'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(24000)
        f.writeframes(struct.pack('<h',1000)*24000)
    return out.getvalue()

with sync_playwright() as p:
    browser=p.chromium.launch(headless=True,args=['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream'])
    context=browser.new_context(permissions=['microphone'])
    page=context.new_page()
    calls=[]
    errors=[]
    delayed=[]
    hold_transcript=False
    page.on('pageerror',lambda error: errors.append(str(error)))
    def api(route):
        request=route.request
        path=urlparse(request.url).path
        calls.append((path,request.post_data_buffer))
        data={}
        if path.endswith('/auth/me'): data={'enabled':False,'authenticated':False,'email':None}
        elif path.endswith('/health'): data={'mode':'openai','chat_ready':True,'audio_ready':True}
        elif path.endswith('/chat/open'): data={'conversation_id':'00000000-0000-4000-8000-000000000001'}
        elif path.endswith('/audio/transcribe'):
            assert request.post_data_buffer[:4]==b'RIFF'
            params=parse_qs(urlparse(request.url).query)
            assert params['grade_id']==['grade6'] and params['subject_id']==['math']
            with wave.open(io.BytesIO(request.post_data_buffer),'rb') as f:
                assert f.getframerate()==24000 and f.getnframes()>0
            if hold_transcript:
                delayed.append(route); return
            data={'text':'3分の2について教えて'}
        elif path.endswith('/audio/speech'):
            body=request.post_data_json
            assert body['response_id']=='00000000-0000-4000-8000-000000000002'
            assert 'text' not in body
            route.fulfill(status=200,content_type='audio/wav',body=audio_bytes()); return
        elif path.endswith('/chat'): data={'answer':'分数は全体のいくつ分かを表します。','conversation_id':'00000000-0000-4000-8000-000000000001','response_id':'00000000-0000-4000-8000-000000000002'}
        elif path.endswith('/chat/reset'):
            assert request.post_data_json['context']['subject_id']=='math'
            data={'status':'reset'}
        else: data={}
        route.fulfill(status=200,content_type='application/json',body=json.dumps(data))
    page.route('**/api/**',api)
    page.goto('http://127.0.0.1:3100/grade6')
    page.get_by_role('button',name='算数の単元を選ぶ',exact=False).click()
    page.get_by_role('button',name='先生に聞く',exact=False).click()
    mic=page.get_by_role('button',name='マイクで質問',exact=True)
    expect(mic).to_be_enabled()
    mic.click()
    stop=page.get_by_role('button',name='録音を終えて文字にする')
    try:
        expect(stop).to_be_visible()
    except Exception:
        print('API paths:',[path for path,_ in calls])
        print('Errors:',errors)
        raise
    # Deliberately capture a measurable interval from Chromium's fake microphone.
    page.wait_for_timeout(800)
    stop.click()
    question=page.get_by_role('textbox',name='先生への質問（音声の認識結果も確認できます）')
    expect(question).to_have_value('3分の2について教えて')
    assert not any(path=='/api/chat' for path,_ in calls), 'transcript auto-submitted'
    question.fill('3分の2を図で説明して')
    page.get_by_role('button',name='質問を送る',exact=True).click()
    expect(page.get_by_text('分数は全体のいくつ分かを表します。',exact=True)).to_be_visible()
    assert json.loads(next(body for path,body in calls if path=='/api/chat'))['message']=='3分の2を図で説明して'
    page.get_by_role('button',name='最新の回答を読み上げる').click()
    expect(page.get_by_role('button',name='読み上げを止める')).to_be_visible()
    page.get_by_role('button',name='読み上げを止める').click()
    mic.click(); expect(stop).to_be_visible()
    count=sum(path=='/api/audio/transcribe' for path,_ in calls)
    page.get_by_role('button',name='チャットを閉じる').click()
    page.get_by_role('button',name='先生に聞く',exact=False).click()
    expect(page.get_by_text('録音中',exact=True)).to_have_count(0)
    assert sum(path=='/api/audio/transcribe' for path,_ in calls)==count
    page.get_by_role('button',name='会話を新しくする',exact=False).click()
    expect(page.get_by_text('分数は全体のいくつ分かを表します。',exact=True)).to_have_count(0)
    # An in-flight transcription must not fill the input after closing/reopening.
    hold_transcript=True
    mic.click(); expect(stop).to_be_visible(); page.wait_for_timeout(500); stop.click()
    expect(page.get_by_role('status')).to_have_text('文字にしています')
    page.wait_for_timeout(300)
    page.get_by_role('button',name='チャットを閉じる').click()
    page.get_by_role('button',name='先生に聞く',exact=False).click()
    for route in delayed:
        route.fulfill(status=200,content_type='application/json',body=json.dumps({'text':'古い録音です'}))
    expect(question).to_have_value('')
    hold_transcript=False
    page.set_viewport_size({'width':390,'height':844})
    expect(mic).to_be_visible()
    rect=page.locator('.chat-panel').bounding_box()
    assert rect['x']>=0 and rect['y']>=0 and rect['x']+rect['width']<=391 and rect['y']+rect['height']<=845, rect
    Path('.local').mkdir(exist_ok=True)
    page.screenshot(path='.local/voice-mobile.png')
    page.evaluate("window.dispatchEvent(new Event('sensei-auth-ended'))")
    expect(mic).to_be_disabled()
    assert not errors, errors
    browser.close()
print('Voice UI: recording, confirmation, edited submission, playback, cancellation, reset, mobile layout, auth invalidation passed.')
