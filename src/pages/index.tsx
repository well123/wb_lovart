import { useEffect } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';

export default function Home() {
  const router = useRouter();
  
  useEffect(() => {
    // 自动跳转到编辑器页面
    router.push('/editor');
  }, [router]);
  
  return (
    <>
      <Head>
        <title>AI图像编辑器</title>
        <meta name="description" content="专业的在线AI图像编辑器" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto mb-4"></div>
          <p className="text-gray-600">正在加载编辑器...</p>
        </div>
      </div>
    </>
  );
}

