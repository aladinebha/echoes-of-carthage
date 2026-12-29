"""Voices that belong to nobody: each one is made from a description. English first, then the same description in Arabic"""
import time; from speak import *
WHO={
 'youssef':("A young man in his early twenties, light baritone, dry humour, tired but quick, speaks casually and close to the microphone, natural film acting",
   "Ten minutes, that's what you said. I had two coffees, I read the whole menu, and I still don't know why we are here. But fine. Show me."),
 'rania':("A woman in her early thirties, warm mezzo voice, calm and clever, slightly hoarse, speaks quickly when she is excited, natural film acting",
   "Look at the sign above the door. Somebody carved that by hand, and nobody has read it for two thousand years. Come closer, you can touch it."),
 'keeper':("A very old woman, thin fragile voice, slow, gentle and sad, almost a whisper, natural film acting",
   "I have kept the lamp for all of them. Sit down, child. It is a long way back, and the water is patient."),
 'herald':("A huge deep man, very low bass voice, slow, heavy, threatening but dignified, breathing between the words, film villain",
   "You came back. We have waited behind the stone, all of us, and nobody opened. Now you will stand where we stood."),
 'radio':("A middle aged male radio newsreader, clear, calm, professional and neutral",
   "Good evening. After three days of rain the lower streets of the city are closed. Please avoid the avenue tonight."),
 'passenger':("A frightened woman in her forties, out of breath, calls for help, natural film acting",
   "Please, somebody, the door is stuck! There are people in here, there is water on the floor! Can you hear me?"),
}
AR={'youssef':"قلت عشر دقائق. شربت قهوتين وقرأت القائمة كلها، وما زلت لا أعرف لماذا نحن هنا. حسنا، أريني.",
 'rania':"انظر إلى العلامة فوق الباب. نقشها أحدهم بيده، ولم يقرأها أحد منذ ألفي سنة. اقترب، يمكنك أن تلمسها.",
 'keeper':"حفظت لهم القنديل كلهم. اجلس يا بني. طريق العودة طويل، والماء صبور.",
 'herald':"لقد عدت. انتظرنا خلف الحجر جميعا، ولم يفتح أحد. الآن تقف حيث وقفنا.",
 'radio':"مساء الخير. بعد ثلاثة أيام من المطر أغلقت شوارع المدينة السفلى. نرجو تجنب الشارع الليلة.",
 'passenger':"من فضلكم، الباب لا يفتح! هنا ناس، والماء على الأرض! هل تسمعونني؟"}
m=load('/tmp/vox/base')
for n,(d,e) in WHO.items():
    for l,x in (('en',e),('ar',AR[n])):
        f=f'/tmp/vox/cast/{n}-{l}.wav'
        if os.path.exists(f): continue
        t=time.time(); a=say(m,f'({d}){x}',seed=11); sf.write(f,a,48000); print(n,l,round(len(a)/48000,1),round(time.time()-t),flush=True)
