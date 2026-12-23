using System;
using System.Windows.Forms;
using System.Text;
using System.Drawing;
using System.IO;
class Picker {
 [STAThread] static void Main(){
  Application.EnableVisualStyles();
  
  using(var dialog=new FolderBrowserDialog())
  using(var owner=new Form()){
   owner.ShowInTaskbar=false;owner.TopMost=true;owner.Opacity=0;owner.StartPosition=FormStartPosition.CenterScreen;owner.Size=new Size(1,1);
   dialog.Description="Select the GitUni root containing apps, services, packages and fixtures.";
   dialog.ShowNewFolderButton=false;
   var start=Environment.GetEnvironmentVariable("GITUNI_PICKER_START");
   if(!String.IsNullOrEmpty(start)&&Directory.Exists(start))dialog.SelectedPath=start;
   owner.Show();
   if(dialog.ShowDialog(owner)==DialogResult.OK){var bytes=Encoding.UTF8.GetBytes(dialog.SelectedPath);using(var stream=Console.OpenStandardOutput()){stream.Write(bytes,0,bytes.Length);}}
  }
 }
}

