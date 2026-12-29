import urllib.request
import urllib.error

url = 'http://localhost:8080/api/auth/login'
data = '{"username":"ajay","password":"password"}'.encode('utf-8')
req = urllib.request.Request(url, data=data, headers={'Content-Type': 'application/json'})
try:
    with urllib.request.urlopen(req) as resp:
        print('SUCCESS:', resp.status, resp.read().decode())
except urllib.error.HTTPError as e:
    print('HTTP ERROR:', e.code, e.headers, e.read().decode())
except Exception as e:
    print('EXCEPTION:', e)
