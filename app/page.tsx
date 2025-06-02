export default function HomePage() {
  return (
    <div className="flex flex-col items-center w-full h-[calc(100vh-64px)]">
      <iframe 
        src="https://alchm.xyz/test" 
        className="w-full h-full border-none"
        title="alchm.xyz test website"
        sandbox="allow-scripts allow-same-origin allow-forms"
        loading="eager"
      />
    </div>
  )
} 