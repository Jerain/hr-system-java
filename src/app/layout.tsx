import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "人力资源管理系统",
  description: "HR Management System",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="min-h-screen bg-gray-50">
        <nav className="bg-white shadow-sm border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between h-16">
              <div className="flex items-center">
                <h1 className="text-xl font-bold text-gray-800">人力资源管理系统</h1>
              </div>
              <div className="flex items-center space-x-4">
                <a href="/" className="text-gray-600 hover:text-gray-900">首页</a>
                <a href="/employees" className="text-gray-600 hover:text-gray-900">员工管理</a>
                <a href="/attendance" className="text-gray-600 hover:text-gray-900">考勤管理</a>
                <a href="/salary" className="text-gray-600 hover:text-gray-900">薪酬管理</a>
                <a href="/recruitment" className="text-gray-600 hover:text-gray-900">招聘管理</a>
                <a href="/training" className="text-gray-600 hover:text-gray-900">培训管理</a>
              </div>
            </div>
          </div>
        </nav>
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </body>
    </html>
  );
}
