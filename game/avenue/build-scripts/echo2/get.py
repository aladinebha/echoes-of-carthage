import json,sys,urllib.request,time,re
L=json.load(open('/home/user/photos-tunis-1/list.json')) if len(sys.argv)<2 else {}
