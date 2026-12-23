using System;
using System.IO;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Windows.Forms;
using System.Net;
using System.Web.Script.Serialization;
using System.Linq;
using System.Threading.Tasks;
class Item { public string status,id,title,module,actual,expected; public double ms; }
class RunData { public Item[] items; public string[] log; public string folder,time; public bool finished; }
class PanelWindow:Form {
 readonly Color bg=C("101B2B"),rail=C("0B1422"),rule=C("25374B"),ink=C("EEF5FF"),dim=C("A3B7CF"),accent=C("8DCAFF"),green=C("56E1B1"),red=C("FF8794"),yellow=C("FFCA70");
 static Color C(string s){return ColorTranslator.FromHtml("#"+s);}
 static Font F(string face,float px,bool bold=false){return new Font(face,px,bold?FontStyle.Bold:FontStyle.Regular,GraphicsUnit.Pixel);}
 readonly Font ui=F("Segoe UI",13),bold=F("Segoe UI",13,true),small=F("Segoe UI",12),mono=F("Consolas",13),headline=F("Segoe UI",16,true);
 readonly Timer timer=new Timer{Interval=400};
 RunData run; Item[] rows=new Item[0]; bool mini,issues,drag,loading,offline;int scroll;Point origin,mouse;string last="",choice="";
 const int first=174,step=35,capacity=8;
 int expandedHeight {get{return 208+step*Math.Min(capacity,Math.Max(1,run==null?1:run.items.Length));}}
 int maxScroll {get{return Math.Max(0,rows.Length-capacity);}}
 public PanelWindow(){
  Text="GitUni • Test runner";TopMost=true;FormBorderStyle=FormBorderStyle.None;StartPosition=FormStartPosition.Manual;DoubleBuffered=true;BackColor=bg;KeyPreview=true;
  var a=Screen.PrimaryScreen.WorkingArea;Bounds=new Rectangle(a.Right-410,a.Top+48,392,488);
  timer.Tick+=async(s,e)=>await RefreshRun();
  Shown+=async(s,e)=>{await RefreshRun();if(Environment.GetCommandLineArgs().Contains("--check")){
   Snapshot("full");Toggle();Snapshot("compact");Toggle();Close();
  }else timer.Start();};
  FormClosed+=(s,e)=>timer.Dispose();
 }
 void Snapshot(string name){using(var img=new Bitmap(Width,Height)){DrawToBitmap(img,ClientRectangle);img.Save(Path.Combine(Environment.CurrentDirectory,"overlay-"+name+".png"),System.Drawing.Imaging.ImageFormat.Png);}}
 void Toggle(){
  int right=Right;mini=!mini;Size=mini?new Size(332,106):new Size(392,expandedHeight);
  Left=right-Width;Clamp();Invalidate();
 }
 void Clamp(){var a=Screen.FromControl(this).WorkingArea;Left=Math.Max(a.Left,Math.Min(a.Right-Width,Left));Top=Math.Max(a.Top,Math.Min(a.Bottom-Height,Top));}
 void Rebuild(){
  if(run==null){rows=new Item[0];return;}
  var ids=run.log.Reverse().Select(x=>x.Split(' ')[0]).Distinct().ToList();
  rows=run.items.Where(x=>x.status!="Queued"&&(!issues||Problem(x))).OrderBy(x=>x.status=="Running"?0:1).ThenBy(x=>ids.IndexOf(x.id)<0?9999:ids.IndexOf(x.id)).ToArray();
  scroll=Math.Min(maxScroll,scroll);
 }
 bool Problem(Item x){return x.status=="Failed"||x.status=="Blocked"||x.status=="Skipped";}
 async Task RefreshRun(){
  if(loading)return;loading=true;
  try{
   string raw;using(var client=new WebClient()){client.Proxy=null;client.Encoding=System.Text.Encoding.UTF8;raw=await client.DownloadStringTaskAsync("http://127.0.0.1:41779/status");}
   if(raw==last&&!offline)return;
   var data=new JavaScriptSerializer().Deserialize<RunData>(raw);
   if(run==null||data==null||data.folder!=run.folder){scroll=0;issues=false;choice="";}
   run=data;last=raw;offline=false;Rebuild();if(!mini && Height!=expandedHeight){Height=expandedHeight;Clamp();}Invalidate();
  }catch{offline=true;Invalidate();}finally{loading=false;}
 }
 Color Tone(string status){return status=="Passed"?green:status=="Failed"?red:status=="Running"?accent:yellow;}
 void TextAt(Graphics g,string text,int x,int y,int width,Font font,Color color,bool right=false){
  TextRenderer.DrawText(g,text??"",font,new Rectangle(x,y,width,22),color,TextFormatFlags.VerticalCenter|TextFormatFlags.SingleLine|TextFormatFlags.NoPrefix|TextFormatFlags.NoPadding|TextFormatFlags.EndEllipsis|(right?TextFormatFlags.Right:TextFormatFlags.Left));
 }
 void Box(Graphics g,int x,int y,int w,int h,Color c){using(var brush=new SolidBrush(c))g.FillRectangle(brush,x,y,w,h);}
 void Symbol(Graphics g,int x,int y,string status){
  using(var p=new Pen(Tone(status),1.6f)){
   g.DrawEllipse(p,x,y,13,13);
   if(status=="Passed")g.DrawLines(p,new[]{new Point(x+3,y+7),new Point(x+6,y+10),new Point(x+11,y+4)});
   else if(status=="Failed"){g.DrawLine(p,x+4,y+4,x+9,y+9);g.DrawLine(p,x+4,y+9,x+9,y+4);}
   else{g.DrawLine(p,x+6,y+3,x+6,y+7);g.DrawLine(p,x+6,y+7,x+10,y+8);}
  }
 }
 protected override void OnPaint(PaintEventArgs e){
  Graphics g=e.Graphics;g.SmoothingMode=SmoothingMode.AntiAlias;int w=Width;
  Box(g,0,0,w,38,rail);Box(g,14,9,20,20,accent);
  using(var p=new Pen(rail,1.5f)){g.DrawEllipse(p,18,21,4,4);g.DrawEllipse(p,26,13,4,4);g.DrawLine(p,20,12,20,21);g.DrawBezier(p,20,21,20,17,28,21,28,17);}
  TextAt(g,"GitUni",42,8,52,bold,ink);TextAt(g,"/   Test runner",94,8,126,ui,dim);
  using(var p=new Pen(dim,1.6f)){g.DrawLine(p,w-64,19,w-52,19);if(mini)g.DrawLine(p,w-58,13,w-58,25);g.DrawLine(p,w-26,14,w-16,24);g.DrawLine(p,w-26,24,w-16,14);}
  var all=run==null?new Item[0]:run.items;
  int ok=all.Count(x=>x.status=="Passed"),bad=all.Count(x=>x.status=="Failed"),blocked=all.Count(x=>x.status=="Blocked"),skip=all.Count(x=>x.status=="Skipped"),done=ok+bad+blocked+skip,n=all.Length;
  var running=all.Where(x=>x.status=="Running").ToArray();
  string state=offline?"Connection lost":run==null?"Waiting for a run":run.finished?(bad>0?"Run failed":blocked+skip>0?"Run incomplete":"Run passed"):running.Length==0?"Preparing tests":running.Length>1?running.Length+" running   "+String.Join(", ",running.Take(3).Select(x=>x.id))+(running.Length>3?" …":""):running[0].id+"   "+running[0].title;
  Color c=offline||run==null?dim:!run.finished?accent:bad>0?red:skip+blocked>0?yellow:green;
  TextAt(g,state,15,mini?41:49,w-119,mini?bold:headline,c);TextAt(g,done+" / "+n,w-106,mini?41:49,90,mono,ink,true);
  int bar=mini?68:82,offset=0;Box(g,16,bar,w-32,4,rule);
  foreach(var part in new[]{new{v=ok,col=green},new{v=bad,col=red},new{v=blocked+skip,col=yellow}}){
   int start=offset*(w-32)/Math.Max(n,1);offset+=part.v;int end=offset*(w-32)/Math.Max(n,1);Box(g,16+start,bar,end-start,4,part.col);
  }
  int y=mini?76:94;
  TextAt(g,ok+" passed",16,y,86,small,green);TextAt(g,bad+" failed",mini?93:110,y,76,small,bad>0?red:dim);TextAt(g,blocked+" blocked",mini?160:196,y,88,small,dim);TextAt(g,skip+" skipped",w-103,y,87,small,dim,true);
  if(!mini){
   Box(g,0,125,w,48,rail);
   int problem=bad+blocked+skip;
   TextAt(g,"Activity",16,137,75,bold,issues?dim:ink);TextAt(g,"Issues  "+problem,101,137,110,bold,issues?ink:dim);
   TextAt(g,"Newest first",w-133,137,117,small,dim,true);Box(g,issues?100:16,170,issues?66:51,2,accent);
   if(rows.Length==0)TextAt(g,issues?"No failed, blocked or skipped cases":"Waiting for test events…",16,192,w-32,ui,dim);
   for(int i=0;i<capacity&&scroll+i<rows.Length;i++){
    var r=rows[i+scroll];int top=first+i*step;
    if(choice==r.id)Box(g,1,top,w-2,step,C("183A60"));
    else if(r.status=="Failed")Box(g,1,top,w-2,step,C("402130"));
    Symbol(g,16,top+10,r.status);TextAt(g,r.id,40,top+6,48,mono,dim);TextAt(g,r.title,89,top+6,w-177,ui,ink);
    TextAt(g,r.status,w-86,top+6,69,small,Tone(r.status),true);Box(g,15,top+step-1,w-30,1,rule);
   }
   if(maxScroll>0){int h=step*capacity;int thumb=Math.Max(12,h*capacity/rows.Length);Box(g,w-5,first+scroll*(h-thumb)/maxScroll,3,thumb,dim);}
   Box(g,0,Height-33,w,33,rail);
   var item=rows.FirstOrDefault(x=>x.id==choice);
   if(item!=null)TextAt(g,item.id+"   "+(item.ms>0?item.ms+" ms   ":"")+item.actual,15,Height-28,w-30,small,ink);
   else{
    TextAt(g,rows.Length==0?"No events":(scroll+1)+"–"+Math.Min(scroll+capacity,rows.Length)+" of "+rows.Length+" tests",15,Height-28,125,small,dim);
    TextAt(g,run==null?"Local console":run.folder,151,Height-28,w-168,mono,dim,true);
   }
  }
  using(var p=new Pen(C("395676")))g.DrawRectangle(p,0,0,w-1,Height-1);
 }
 protected override void OnMouseDown(MouseEventArgs e){
  if(e.Button!=MouseButtons.Left)return;
  if(e.Y<38){
   if(e.X>Width-39){Close();return;}
   if(e.X>Width-79){Toggle();return;}
   drag=true;Capture=true;origin=Location;mouse=Cursor.Position;return;
  }
  if(mini)return;
  if(e.Y>=125&&e.Y<173&&e.X<195){issues=e.X>90;scroll=0;choice="";Rebuild();}
  if(e.Y>=first&&e.Y<Height-33){int i=scroll+(e.Y-first)/step;if(i<rows.Length)choice=choice==rows[i].id?"":rows[i].id;}
  Invalidate();
 }
 protected override void OnMouseMove(MouseEventArgs e){
  if(drag){var now=Cursor.Position;Location=new Point(origin.X+now.X-mouse.X,origin.Y+now.Y-mouse.Y);return;}
  Cursor=e.Y<38?(e.X>Width-79?Cursors.Hand:Cursors.SizeAll):(!mini&&e.Y>125&&e.Y<Height-33?Cursors.Hand:Cursors.Default);
 }
 protected override void OnMouseUp(MouseEventArgs e){if(drag){drag=false;Capture=false;Clamp();}}
 protected override void OnMouseWheel(MouseEventArgs e){scroll=Math.Min(maxScroll,Math.Max(0,scroll-Math.Sign(e.Delta)*2));Invalidate();}
 protected override void OnKeyDown(KeyEventArgs e){if(e.KeyCode==Keys.Escape)Close();if(e.KeyCode==Keys.Space)Toggle();}
 [STAThread] static void Main(){Application.EnableVisualStyles();Application.Run(new PanelWindow());}
}



