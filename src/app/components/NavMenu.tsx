"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

export function NavMenu() {
  const pathname = usePathname();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    fetch("/api/auth/me")
      .then(res => res.ok ? res.json() : null)
      .then(data => data && setUser(data))
      .catch(() => {});
  }, []);

  const handleLogout = () => {
    document.cookie = 'auth_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    window.location.href = '/auth/login';
  };

  const isActive = (path: string) => pathname === path;

  return (
    <>
      <div className="flex items-center space-x-4">
        <Link 
          href="/" 
          className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          首页
        </Link>
        <Link 
          href="/employees" 
          className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/employees') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          员工管理
        </Link>
        <Link 
          href="/attendance" 
          className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/attendance') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          考勤管理
        </Link>
        <Link 
          href="/salary" 
          className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/salary') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          薪酬管理
        </Link>
        <Link 
          href="/recruitment" 
          className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/recruitment') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          招聘管理
        </Link>
        <Link 
          href="/training" 
          className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/training') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          培训管理
        </Link>
        <Link 
          href="/statistics" 
          className={`px-3 py-2 rounded-md text-sm font-medium ${isActive('/statistics') ? 'bg-blue-100 text-blue-700' : 'text-gray-600 hover:bg-gray-100'}`}
        >
          数据统计
        </Link>
      </div>
      <div className="flex items-center space-x-4 ml-4">
        {user ? (
          <>
            <span className="text-sm text-gray-600">
              {user.user?.username || user.employee?.name || '用户'}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              退出
            </button>
          </>
        ) : (
          <Link
            href="/auth/login"
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            登录
          </Link>
        )}
      </div>
    </>
  );
}
