using System;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Windows.Forms;

namespace StudyQuizLauncher
{
    static class Program
    {
        static string FindPythonW(string exeDir)
        {
            // 0. Check bundled portable Python runtime first
            string[] bundled = new[]
            {
                Path.Combine(exeDir, "runtime", "pythonw.exe"),
                Path.Combine(exeDir, "python", "pythonw.exe")
            };
            foreach (string cand in bundled)
            {
                if (File.Exists(cand)) return cand;
            }

            // 1. Check PATH
            string pathEnv = Environment.GetEnvironmentVariable("PATH") ?? "";
            foreach (string dir in pathEnv.Split(';'))
            {
                if (string.IsNullOrWhiteSpace(dir)) continue;
                try
                {
                    string cand = Path.Combine(dir.Trim(), "pythonw.exe");
                    if (File.Exists(cand)) return cand;
                }
                catch { }
            }

            // 2. Check standard Python install roots (newest version first)
            string localApp = Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData);
            string[] roots = new[]
            {
                Path.Combine(localApp, "Programs", "Python"),
                @"C:\",
                @"C:\Program Files"
            };
            foreach (string root in roots)
            {
                if (!Directory.Exists(root)) continue;
                try
                {
                    var dirs = Directory.GetDirectories(root, "Python3*")
                        .OrderByDescending(d => d, StringComparer.OrdinalIgnoreCase);
                    foreach (string d in dirs)
                    {
                        string cand = Path.Combine(d, "pythonw.exe");
                        if (File.Exists(cand)) return cand;
                    }
                }
                catch { }
            }
            return null;
        }

        [STAThread]
        static void Main()
        {
            string exeDir = AppDomain.CurrentDomain.BaseDirectory;
            string script = Path.Combine(exeDir, "desktop_app.pyw");
            if (!File.Exists(script))
            {
                MessageBox.Show(
                    "找不到桌面启动脚本：\n" + script,
                    "刷题复习工坊",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return;
            }

            string pythonw = FindPythonW(exeDir);
            if (string.IsNullOrEmpty(pythonw))
            {
                MessageBox.Show(
                    "未找到 Python 运行环境（runtime\\pythonw.exe 或系统 Python 3）。\n请下载完整绿色免安装版，或先安装 Python 3。",
                    "刷题复习工坊",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
                return;
            }

            var psi = new ProcessStartInfo
            {
                FileName = pythonw,
                Arguments = "\"" + script + "\"",
                WorkingDirectory = exeDir,
                UseShellExecute = false,
                CreateNoWindow = true
            };
            try
            {
                Process.Start(psi);
            }
            catch (Exception ex)
            {
                MessageBox.Show(
                    "启动失败：" + ex.Message,
                    "刷题复习工坊",
                    MessageBoxButtons.OK,
                    MessageBoxIcon.Error
                );
            }
        }
    }
}
