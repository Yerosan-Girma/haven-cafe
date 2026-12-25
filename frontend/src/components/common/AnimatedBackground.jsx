import React from 'react'

const AnimatedBackground = () => {
  return (
    <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" aria-hidden="true">
      <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-r from-amber-200/25 to-orange-300/25 rounded-full blur-3xl" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-r from-rose-200/20 to-pink-300/20 rounded-full blur-3xl" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-gradient-to-r from-yellow-200/15 to-amber-300/15 rounded-full blur-3xl" />
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: `radial-gradient(circle at 25% 25%, #d4852e 1px, transparent 1px),
                           radial-gradient(circle at 75% 75%, #d4852e 1px, transparent 1px)`,
            backgroundSize: '100px 100px',
          }}
        />
      </div>
    </div>
  )
}

export default AnimatedBackground
